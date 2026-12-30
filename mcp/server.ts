import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';

// Lets Claude Desktop read and edit the website content. It runs on this computer and is started by Claude Desktop.
// Nothing may be written to stdout except the protocol, so use console.error for messages.

async function main() {
  // Before the imports below, because the database connection reads DATABASE_URL when it loads
  process.loadEnvFile(path.resolve(__dirname, '../.env'));
  const { db } = await import('../src/db');
  const { nicheSkills } = await import('../src/db/schema');
  const { ENTITY_SCHEMAS, entityProblems, newEntityItem } = await import('../src/lib/entity-form');
  const store = await import('../src/lib/entity-store');
  const site = await import('../src/lib/site-store');
  const { readStory } = await import('../src/lib/project-story');
  const { deleteR2Asset, uploadImage } = await import('../src/lib/r2');
  const { applyChanges, describeChanges, editableFields, hasSkills } = await import('./changes');
  const { IMAGE_SLOTS, listImageFiles, makePreview, placeImage, readImage, resolveImageFile } = await import('./images');

  const imageFolder = path.resolve(__dirname, '../images-to-upload');

  type EntityType = (typeof store.ENTITY_TYPES)[number];
  type SettingType = (typeof site.SETTING_TYPES)[number];
  const isEntity = (type: string): type is EntityType => (store.ENTITY_TYPES as string[]).includes(type);

  const typeSchema = z.enum([...store.ENTITY_TYPES, ...site.SETTING_TYPES]);
  const reply = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] });
  const nameOf = (row: any) => row.title ?? row.name ?? (row.role ? `${row.role}, ${row.company ?? row.organization}` : row.institution ?? row.language);
  const allSkills = () => db.select({ id: nicheSkills.id, name: nicheSkills.name }).from(nicheSkills);

  /** The entry with only the fields its schema knows, plus relations and updatedAt. */
  async function loadEntry(type: EntityType, id: string) {
    const table = store.entityTable(type);
    const [row] = await db.select().from(table).where(eq(table.id, id)).limit(1);
    if (!row) throw new Error(`No ${type} entry has the id ${id}. Use list_entries to find it.`);
    return {
      ...pickFields(type, row),
      id,
      ...(hasSkills(type) && { skillIds: await store.readSkillIds(type, id) }),
      ...(type === 'projects' && { story: readStory(row.story), experienceId: await store.readProjectExperienceId(id) }),
      updatedAt: row.updatedAt.toISOString(),
    } as any;
  }

  function pickFields(type: EntityType, source: any) {
    const keys = Object.keys((ENTITY_SCHEMAS[type] as any).shape);
    return Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));
  }

  async function newEntry(type: EntityType) {
    const table = store.entityTable(type);
    const rows = await db.select({ displayOrder: table.displayOrder }).from(table);
    const order = Math.max(0, ...rows.map((row) => row.displayOrder)) + 1;
    return { ...pickFields(type, newEntityItem(order)), isPublished: false } as any;
  }

  /** Refreshes the cached pages of a deployed site. Without the two variables there is nothing to refresh. */
  async function refreshSite(): Promise<string> {
    const { SITE_URL, REVALIDATE_SECRET } = process.env;
    if (!SITE_URL || !REVALIDATE_SECRET) return 'Saved. A deployed site shows it within 1 hour.';
    try {
      const res = await fetch(new URL('/api/revalidate', SITE_URL), {
        method: 'POST',
        headers: { Authorization: `Bearer ${REVALIDATE_SECRET}` },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return 'Saved, and the site was refreshed.';
    } catch (err: any) {
      console.error('Could not refresh the site:', err);
      return `Saved, but the site could not be refreshed (${err.message}). It shows the change within 1 hour.`;
    }
  }

  const conflict = 'This was changed somewhere else after the preview. Nothing was saved. Make a new preview and show it to the user.';

  const server = new McpServer({ name: 'portfolio-admin', version: '1.0.0' });

  server.registerTool(
    'list_entries',
    {
      title: 'List website content',
      description:
        'Lists the content of the portfolio website: id, name, order and whether it is published or a draft. ' +
        `Content types: ${store.ENTITY_TYPES.join(', ')}. Site settings, read with get_entry and no id: ${site.SETTING_TYPES.join(', ')}.`,
      inputSchema: { type: z.enum(store.ENTITY_TYPES).optional().describe('Leave out to list every content type') },
      annotations: { readOnlyHint: true },
    },
    async ({ type }) => {
      const result: Record<string, unknown> = {};
      for (const entity of type ? [type] : store.ENTITY_TYPES) {
        const table = store.entityTable(entity);
        const rows = await db.select().from(table).orderBy(asc(table.displayOrder));
        result[entity] = rows.map((row) => ({
          id: row.id,
          name: nameOf(row),
          order: row.displayOrder,
          status: row.isPublished ? 'published' : 'draft',
        }));
      }
      return reply(result);
    }
  );

  server.registerTool(
    'get_entry',
    {
      title: 'Read website content',
      description:
        'Reads one entry or site setting in full, with the fields that can be changed. ' +
        'For a content type without an id, returns the starting values for a new entry.',
      inputSchema: { type: typeSchema, id: z.string().uuid().optional() },
      annotations: { readOnlyHint: true },
    },
    async ({ type, id }) => {
      if (!isEntity(type)) return reply({ type, ...(await site.readSetting(type as SettingType)) });
      const { skillIds, ...entry } = id ? await loadEntry(type, id) : await newEntry(type);
      const skills = skillIds ? await allSkills() : [];
      return reply({
        type,
        entry: { ...entry, ...(skillIds && { skills: skillIds.map((s: string) => skills.find((skill) => skill.id === s)?.name ?? s) }) },
        editableFields: editableFields(type),
      });
    }
  );

  server.registerTool(
    'save_entry',
    {
      title: 'Save website content',
      description:
        'Changes an entry or site setting, or creates an entry when there is no id. Only the fields in `changes` change. ' +
        'ALWAYS call it first without `confirm`: that saves nothing and returns the old and new text. Show both to the user in the chat, ' +
        'and call it again with `confirm: true` and the returned `updatedAt` only after the user agrees. ' +
        'New entries are drafts; set isPublished to true only when the user asks to publish. ' +
        'Story fields use names such as "story.problem"; impact and learned are lists of short points, and story.solution, story.researchScope and story.researchMethod are text with one point per line. ' +
        'story.isMobileApp (true or false) shows the images of a mobile app in one row below the text. ' +
        'Images are added with add_image. Entries can only be deleted in the admin panel.',
      inputSchema: {
        type: typeSchema,
        id: z.string().uuid().optional().describe('Leave out to create a new entry, and for site settings'),
        changes: z.record(z.string(), z.any()).default({}).describe('Field names and new values'),
        captions: z.record(z.string(), z.string()).default({}).describe('Projects only: image address and its new caption'),
        updatedAt: z.string().nullable().optional().describe('The updatedAt from the preview, needed with confirm'),
        confirm: z.boolean().default(false).describe('True only after the user approved the preview'),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
    },
    async ({ type, id, changes, captions, updatedAt, confirm }) => {
      if (!isEntity(type)) {
        const setting = type as SettingType;
        const current = await site.readSetting(setting);
        const known = Object.keys((site.SETTING_SCHEMAS[setting] as any).shape).filter((key) => key !== 'profileImageUrl');
        const unknown = Object.keys(changes).filter((key) => !known.includes(key));
        if (unknown.length) throw new Error(`Cannot change ${unknown.join(', ')}. Fields for ${type}: ${known.join(', ')}.`);

        const next = { ...current.value, ...changes };
        const diff = describeChanges(current.value, next, []);
        const checked = site.SETTING_SCHEMAS[setting].safeParse(next);
        const problems = checked.success ? [] : checked.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
        const version = current.updatedAt?.toISOString() ?? null;
        if (!confirm || problems.length || !diff.length) return reply({ saved: false, changes: diff, problems, updatedAt: version });
        if ((updatedAt ?? null) !== version) throw new Error(conflict);
        await site.saveSetting(setting, checked.data);
        return reply({ saved: true, message: await refreshSite(), changes: diff });
      }

      const skills = hasSkills(type) ? await allSkills() : [];
      const current = id ? await loadEntry(type, id) : await newEntry(type);
      const next = applyChanges(type, current, changes, captions, skills);
      const diff = describeChanges(id ? current : {}, next, skills);

      const table = store.entityTable(type);
      const others = 'slug' in next ? await db.select({ id: table.id, slug: table.slug }).from(table) : [];
      const problems = entityProblems(type, next, others);
      const version = current.updatedAt ?? null;
      if (!confirm || problems.length || !diff.length) {
        return reply({ saved: false, isNew: !id, changes: diff, problems, updatedAt: version });
      }
      if (id && updatedAt !== version) throw new Error(conflict);

      const savedId = await store.saveEntity(type, ENTITY_SCHEMAS[type].parse(next));
      return reply({ saved: true, id: savedId, status: next.isPublished ? 'published' : 'draft', message: await refreshSite(), changes: diff });
    }
  );

  server.registerTool(
    'list_images',
    {
      title: 'List images ready to upload',
      description: `Lists the PNG, JPG and WEBP files in ${imageFolder}, the only folder add_image can upload from.`,
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const files = listImageFiles(imageFolder);
      return reply({ folder: imageFolder, files, ...(!files.length && { message: 'No images found. Ask the user to put them in this folder.' }) });
    }
  );

  server.registerTool(
    'add_image',
    {
      title: 'Add an image to the website',
      description:
        'Uploads one image from the folder of list_images and puts it in an existing entry. ' +
        'Places for projects: cover (the card on the home page; without it the main screen is used), mainScreen, features (up to 3, or 8 when story.isMobileApp is true), result, architecture. ' +
        'For certifications: certificate. For experiences, awards and organizations: images (up to 5). ' +
        'ALWAYS call it first without `confirm`: that uploads nothing and returns the image to look at, with what would change. ' +
        'Check that it fits the place and shows no passwords, addresses or private data, tell the user what you see and which image it replaces, ' +
        'and call it again with `confirm: true` and the returned `updatedAt` only after the user agrees. ' +
        'Replaced images are deleted from storage. Add images to the same entry one after another, not at the same time.',
      inputSchema: {
        type: z.enum(['projects', 'certifications', 'experiences', 'awards', 'organizations']),
        id: z.string().uuid(),
        file: z.string().describe('File name as shown by list_images'),
        place: z.enum(IMAGE_SLOTS),
        caption: z.string().max(160).default('').describe('Projects only, not for the cover: one short sentence on what the image shows'),
        focus: z
          .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
          .optional()
          .describe('Projects only, not for the cover: the point, in percent from the top left, that stays visible when cropped. Default: top centre'),
        replaceUrl: z.string().optional().describe('For features and images: address of the image to replace. Leave out to add one'),
        updatedAt: z.string().optional().describe('The updatedAt from the preview, needed with confirm'),
        confirm: z.boolean().default(false).describe('True only after the user approved the preview'),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
    },
    async ({ type, id, file, place, caption, focus, replaceUrl, updatedAt, confirm }) => {
      const current = await loadEntry(type, id);
      const { bytes, mimeType, width, height } = await readImage(resolveImageFile(imageFolder, file));
      const withImage = (url: string) => placeImage(type, current, place, { url, caption, width, height, ...(focus && { focus }) }, replaceUrl);

      // Checked with a stand-in address first, so a refused entry leaves no file behind
      const draft = withImage('/api/media/new-image');
      const table = store.entityTable(type);
      const others = 'slug' in draft ? await db.select({ id: table.id, slug: table.slug }).from(table) : [];
      const problems = entityProblems(type, draft, others);
      if (!confirm || problems.length) {
        const info = { saved: false, entry: nameOf(current), file, width, height, sizeKB: Math.round(bytes.length / 1024), changes: describeChanges(current, draft, []), problems, updatedAt: current.updatedAt };
        return { content: [...reply(info).content, { type: 'image' as const, data: await makePreview(bytes), mimeType: 'image/jpeg' }] };
      }
      if (updatedAt !== current.updatedAt) throw new Error(conflict);

      const url = await uploadImage(path.basename(file), mimeType, bytes);
      try {
        await store.saveEntity(type, ENTITY_SCHEMAS[type].parse(withImage(url)));
      } catch (err) {
        await deleteR2Asset(url);
        throw err;
      }
      return reply({ saved: true, entry: nameOf(current), place, url, message: await refreshSite(), next: 'Make a new preview before adding another image to this entry.' });
    }
  );

  await server.connect(new StdioServerTransport());
}

main().catch((err) => {
  console.error('Portfolio MCP server could not start:', err);
  process.exit(1);
});
