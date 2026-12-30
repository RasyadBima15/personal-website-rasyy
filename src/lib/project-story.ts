import { z } from 'zod';

// Uploaded images are stored as site-relative /api/media/ paths
export const imageUrlSchema = z.union([z.string().url(), z.string().startsWith('/api/media/')]);

const MAX_FEATURE_IMAGES = 3;
const MAX_MOBILE_FEATURE_IMAGES = 8;

/** Mobile apps show their images in a row that scrolls, so there is room for more. */
export const maxFeatureImages = (story: { isMobileApp?: boolean }) => (story.isMobileApp ? MAX_MOBILE_FEATURE_IMAGES : MAX_FEATURE_IMAGES);

const storyImageSchema = z.object({
  url: imageUrlSchema,
  caption: z.string().trim().max(160).default(''),
  // Measured during upload, so the page can place landscape and portrait images without shifting. Missing for some SVGs.
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  // The point, in percent from the top left, that stays visible when the image is cropped to a thumbnail
  focus: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
});

const points = z.array(z.string().trim().min(1).max(300)).max(8).default([]);

/** The part of a project page written for every reader. An empty field is left out of the page. */
export const projectStorySchema = z.object({
  role: z.string().trim().max(100).default(''),
  team: z.string().trim().max(100).default(''),
  year: z.string().trim().max(20).default(''),
  privateReason: z.string().trim().max(160).default(''),
  problem: z.string().trim().max(1500).default(''),
  solution: z.string().trim().max(1500).default(''),
  impact: points,
  learned: points,
  // For projects that are also research. A filled title lists the project under Research on the home page.
  researchTitle: z.string().trim().max(300).default(''),
  researchContext: z.string().trim().max(150).default(''),
  researchQuestion: z.string().trim().max(300).default(''),
  researchScope: z.string().trim().max(400).default(''),
  researchMethod: z.string().trim().max(400).default(''),
  researchFinding: z.string().trim().max(400).default(''),
  // Shows the images in one row below the text, like an app store page, instead of beside it
  isMobileApp: z.boolean().default(false),
  mainScreen: z.array(storyImageSchema).max(1).default([]),
  // The lower limit for other projects is checked in entityProblems, so a saved story can always be read
  features: z.array(storyImageSchema).max(MAX_MOBILE_FEATURE_IMAGES).default([]),
  result: z.array(storyImageSchema).max(1).default([]),
  architecture: z.array(storyImageSchema).max(1).default([]),
});

export type StoryImage = z.infer<typeof storyImageSchema>;

// The top of a screenshot matters most, so that is what stays visible until a focus is chosen
export const DEFAULT_FOCUS = { x: 50, y: 0 };

/** The CSS object-position for a cropped image. */
export function cropPosition({ focus }: StoryImage): string {
  const { x, y } = focus ?? DEFAULT_FOCUS;
  return `${x}% ${y}%`;
}

/** One point per line. Empty lines are skipped. */
export function toPoints(text: string): string[] {
  return text.split('\n').map((line) => line.trim()).filter(Boolean);
}

export type ProjectStory = z.infer<typeof projectStorySchema>;

/** Fills in missing fields. Projects saved before this feature have an empty story. */
export function readStory(value: unknown): ProjectStory {
  const parsed = projectStorySchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : projectStorySchema.parse({});
}

/** Every uploaded file of a project: the cover and the story images. */
export function projectImageUrls(project: { architectureImageUrl?: string | null; story?: unknown }): string[] {
  const { mainScreen, features, result, architecture } = readStory(project.story);
  return [
    ...(project.architectureImageUrl ? [project.architectureImageUrl] : []),
    ...[...mainScreen, ...features, ...result, ...architecture].map((image) => image.url),
  ];
}
