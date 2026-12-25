'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, Search, X, Loader2 } from 'lucide-react';
import { EntityConfig } from '@/config/entities';
import { useConfirm } from '@/components/admin/confirm-dialog';
import { ImagesField } from '@/components/admin/images-field';
import { MarkdownField } from '@/components/admin/markdown-field';
import { StatusBanner, type Status } from '@/components/admin/status-banner';
import { ProjectStoryFields } from '@/components/admin/project-story-fields';
import { StoryImagesField } from '@/components/admin/story-images-field';
import { RelationalCombobox } from '@/components/admin/relational-combobox';
import {
  saveProjectAction,
  deleteProjectAction,
  saveExperienceAction,
  deleteExperienceAction,
  saveSkillAction,
  deleteSkillAction,
  saveCertificationAction,
  deleteCertificationAction,
  reorderEntitiesAction,
  isEntityCurrentAction,
  saveEducationAction,
  deleteEducationAction,
  saveAwardAction,
  deleteAwardAction,
  saveLanguageAction,
  deleteLanguageAction,
  saveOrganizationAction,
  deleteOrganizationAction,
} from '@/actions/entities';
import type { ProjectStory } from '@/lib/project-story';
import { entityProblems, newEntityItem, slugify } from '@/lib/entity-form';

export function EntityTableClient({
  entitySlug,
  config,
  initialItems,
  allSkills,
  experiences,
}: {
  entitySlug: string;
  config: EntityConfig;
  initialItems: any[];
  allSkills: { id: string; label: string; sublabel?: string }[];
  experiences: { id: string; role: string; company: string }[];
}) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<Status | null>(null);
  const { confirm, dialog } = useConfirm();

  const filteredItems = items.filter((item) => {
    const val = item.title || item.name || item.company || item.institution || item.language || item.organization || '';
    return val.toLowerCase().includes(search.toLowerCase());
  });

  const [problems, setProblems] = useState<string[]>([]);
  // The form as it was when opened, to tell whether anything has changed
  const openedAs = useRef('');
  const isDirty = isModalOpen && JSON.stringify(editingItem) !== openedAs.current;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      // Saving resets openedAs right before it reloads the page
      if (openedAs.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const openForm = (item: any) => {
    openedAs.current = JSON.stringify(item);
    setEditingItem(item);
    setProblems([]);
    setIsModalOpen(true);
  };

  const updateStory = (changes: Partial<ProjectStory>) =>
    setEditingItem((item: any) => ({ ...item, story: { ...item.story, ...changes } }));

  const closeForm = async () => {
    if (
      isDirty &&
      !(await confirm({
        title: 'Discard changes?',
        description: 'You have unsaved changes. They will be lost if you close this form.',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep editing',
      }))
    ) {
      return;
    }
    setIsModalOpen(false);
  };

  const [isReordering, setIsReordering] = useState(false);

  // Items only swap within their group, because certificates with an image are always listed first
  const canMove = (index: number, step: -1 | 1) => {
    const target = items[index + step];
    return Boolean(target) && Boolean(target.certificateImageUrl) === Boolean(items[index].certificateImageUrl);
  };

  const handleMove = async (index: number, step: -1 | 1) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    const previous = items;
    setItems(next.map((item, i) => ({ ...item, displayOrder: i + 1 })));
    setIsReordering(true);
    setStatusMessage(null);
    try {
      await reorderEntitiesAction(entitySlug, next.map((item) => item.id));
    } catch (err: any) {
      setItems(previous);
      setStatusMessage({ text: `Could not change the order. ${err.message}`, isError: true });
    } finally {
      setIsReordering(false);
    }
  };

  const handleOpenCreate = () => {
    openForm(newEntityItem(Math.max(0, ...items.map((i) => i.displayOrder)) + 1));
  };

  const handleDelete = async (id: string, name: string) => {
    const isConfirmed = await confirm({
      title: `Delete this ${config.singular.toLowerCase()}?`,
      description: `"${name}" will be permanently deleted, including any images. This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!isConfirmed) return;
    setStatusMessage(null);
    try {
      if (entitySlug === 'projects') await deleteProjectAction(id);
      else if (entitySlug === 'experiences') await deleteExperienceAction(id);
      else if (entitySlug === 'skills') await deleteSkillAction(id);
      else if (entitySlug === 'certifications') await deleteCertificationAction(id);
      else if (entitySlug === 'education') await deleteEducationAction(id);
      else if (entitySlug === 'awards') await deleteAwardAction(id);
      else if (entitySlug === 'languages') await deleteLanguageAction(id);
      else if (entitySlug === 'organizations') await deleteOrganizationAction(id);

      setItems((prev) => prev.filter((i) => i.id !== id));
      setStatusMessage({ text: `"${name}" was deleted.` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ text: `Could not delete "${name}". ${err.message}`, isError: true });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const withoutBlanks = (lines: string[]) => lines.map((line) => line.trim()).filter(Boolean);
    const { highlights, story } = editingItem;
    const item = {
      ...editingItem,
      ...(highlights && { highlights: withoutBlanks(highlights) }),
      ...(story && { story: { ...story, impact: withoutBlanks(story.impact), learned: withoutBlanks(story.learned) } }),
    };
    const found = entityProblems(entitySlug, item, items);
    setProblems(found);
    if (found.length) return;

    setIsSaving(true);
    setStatusMessage(null);

    try {
      // An older copy of the form would silently undo changes made in another tab
      if (item.id && !(await isEntityCurrentAction(entitySlug, item.id, new Date(item.updatedAt).toISOString()))) {
        setProblems(['This entry was changed somewhere else. Reload the page to get the latest version. Nothing was saved.']);
        return;
      }

      let res: any;
      if (entitySlug === 'projects') res = await saveProjectAction(item);
      else if (entitySlug === 'experiences') res = await saveExperienceAction(item);
      else if (entitySlug === 'skills') res = await saveSkillAction(item);
      else if (entitySlug === 'certifications') res = await saveCertificationAction(item);
      else if (entitySlug === 'education') res = await saveEducationAction(item);
      else if (entitySlug === 'awards') res = await saveAwardAction(item);
      else if (entitySlug === 'languages') res = await saveLanguageAction(item);
      else if (entitySlug === 'organizations') res = await saveOrganizationAction(item);

      if (res?.success) {
        openedAs.current = '';
        setIsModalOpen(false);
        setStatusMessage({ text: 'Saved.' });
        window.location.reload();
      }
    } catch (err: any) {
      setProblems([`Could not save. ${err.message}`]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Filter ${config.plural.toLowerCase()}...`}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-full text-xs text-brand-dark placeholder-brand-muted focus:outline-none focus:border-brand-dark transition shadow-sm"
          />
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-white text-xs font-semibold transition shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add {config.singular}
        </button>
      </div>

      <StatusBanner status={statusMessage} />
      {dialog}

      {/* Table */}
      <div className="bg-white border border-border rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-border">
            <thead className="bg-[#FAF9F6] text-brand-muted uppercase tracking-wider text-[11px] font-mono font-semibold">
              <tr>
                <th className="p-4">Identifier</th>
                <th className="p-4">Key Attributes</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-brand-dark">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-brand-muted">
                    No entries found in this collection.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const mainName = item.title || item.name || item.company || item.institution || item.language || item.organization;
                  const subAttr = item.role || item.category || item.degree || item.issuer || item.proficiency || item.tagline || '';
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF9F6] transition">
                      <td className="p-4 font-bold text-brand-dark max-w-xs truncate">
                        {mainName}
                      </td>
                      <td className="p-4 text-brand-muted max-w-sm truncate">
                        {subAttr}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            item.isPublished !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-surface-elevated text-brand-muted border-border'
                          }`}
                        >
                          {item.isPublished !== false ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        {([-1, 1] as const).map((step) => {
                          const index = items.indexOf(item);
                          const Icon = step === -1 ? ArrowUp : ArrowDown;
                          return (
                            <button
                              key={step}
                              type="button"
                              onClick={() => handleMove(index, step)}
                              disabled={isReordering || Boolean(search) || !canMove(index, step)}
                              className="p-2 rounded-lg hover:bg-surface-elevated text-brand-muted hover:text-brand-dark transition disabled:opacity-30 disabled:pointer-events-none"
                              title={step === -1 ? 'Move up' : 'Move down'}
                              aria-label={`${step === -1 ? 'Move up' : 'Move down'}: ${mainName}`}
                            >
                              <Icon className="w-4 h-4" />
                            </button>
                          );
                        })}
                        <button
                          onClick={() => openForm({ ...item })}
                          className="p-2 rounded-lg hover:bg-surface-elevated text-brand-muted hover:text-brand-dark transition"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, mainName)}
                          className="p-2 rounded-lg hover:bg-red-50 text-brand-muted hover:text-red-600 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white border border-border rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-xl font-display font-extrabold text-brand-dark uppercase">
                {editingItem.id ? `Edit ${config.singular}` : `Create New ${config.singular}`}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="text-brand-muted hover:text-brand-dark p-1.5 rounded-full hover:bg-surface-elevated transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 font-mono text-xs">
              {/* Projects Form */}
              {entitySlug === 'projects' && (
                <>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Project Title</label>
                    <input
                      type="text"
                      required
                      value={editingItem.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        // The slug follows the title until it is edited by hand or the project exists
                        const follows = !editingItem.id && editingItem.slug === slugify(editingItem.title);
                        setEditingItem({ ...editingItem, title, slug: follows ? slugify(title) : editingItem.slug });
                      }}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">URL Slug</label>
                    <input
                      type="text"
                      required
                      value={editingItem.slug}
                      onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Tagline</label>
                    <input
                      type="text"
                      required
                      value={editingItem.tagline}
                      onChange={(e) => setEditingItem({ ...editingItem, tagline: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="repo-url" className="block text-brand-dark font-semibold mb-1">Repo URL</label>
                      {/* A project without a link (null) is shown as private on the site */}
                      <input
                        id="repo-url"
                        type="url"
                        required={editingItem.repoUrl != null}
                        disabled={editingItem.repoUrl == null}
                        value={editingItem.repoUrl ?? ''}
                        onChange={(e) => setEditingItem({ ...editingItem, repoUrl: e.target.value })}
                        placeholder={editingItem.repoUrl == null ? 'Private, no link' : 'https://github.com/...'}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition disabled:opacity-60"
                      />
                      <label className="mt-2 flex items-center gap-2 text-brand-dark">
                        <input
                          type="checkbox"
                          checked={editingItem.repoUrl == null}
                          onChange={(e) => setEditingItem({ ...editingItem, repoUrl: e.target.checked ? null : '' })}
                          className="w-4 h-4 accent-[#111]"
                        />
                        Private repository
                      </label>
                      {editingItem.repoUrl == null && (
                        <input
                          type="text"
                          maxLength={160}
                          aria-label="Reason the code is private"
                          placeholder="Reason (optional), e.g. Client NDA"
                          value={editingItem.story.privateReason}
                          onChange={(e) => updateStory({ privateReason: e.target.value })}
                          className="mt-2 w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Live Demo URL</label>
                      <input
                        type="url"
                        value={editingItem.demoUrl || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, demoUrl: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Completion Date</label>
                      <input
                        type="date"
                        value={editingItem.completionDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, completionDate: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Related Experience</label>
                      <select
                        value={editingItem.experienceId || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, experienceId: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      >
                        <option value="">None</option>
                        {experiences.map((exp) => (
                          <option key={exp.id} value={exp.id}>
                            {exp.role} at {exp.company}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-brand-dark font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(editingItem.isFeatured)}
                      onChange={(e) => setEditingItem({ ...editingItem, isFeatured: e.target.checked })}
                      className="w-4 h-4 accent-[#111]"
                    />
                    Featured project
                  </label>

                  <ImagesField
                    label="Cover (shown on the card, or the main screen when empty)"
                    max={1}
                    images={editingItem.architectureImageUrl ? [editingItem.architectureImageUrl] : []}
                    onChange={(urls) => setEditingItem((item: any) => ({ ...item, architectureImageUrl: urls[0] ?? null }))}
                  />

                  <RelationalCombobox
                    title="Attached Technical Skills"
                    options={allSkills}
                    selectedIds={editingItem.skillIds || []}
                    onChange={(ids) => setEditingItem({ ...editingItem, skillIds: ids })}
                  />

                  <ProjectStoryFields story={editingItem.story} onChange={updateStory} />

                  <p className="pt-4 border-t border-border text-sm font-display font-bold text-brand-dark">
                    How It Works
                    <span className="block text-xs font-sans font-normal text-brand-muted">
                      For technical readers. The skills above are listed here too.
                    </span>
                  </p>
                  <StoryImagesField
                    label="Architecture Diagram"
                    hint="How the parts connect. Any shape, shown whole."
                    max={1}
                    images={editingItem.story.architecture}
                    onChange={(architecture) => updateStory({ architecture })}
                  />
                  <MarkdownField
                    label="Technical Details (Markdown)"
                    value={editingItem.deepDiveMarkdown}
                    onChange={(deepDiveMarkdown) => setEditingItem({ ...editingItem, deepDiveMarkdown })}
                  />
                </>
              )}

              {/* Work Experience Form */}
              {entitySlug === 'experiences' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Company</label>
                      <input
                        type="text"
                        required
                        value={editingItem.company}
                        onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Role</label>
                      <input
                        type="text"
                        required
                        value={editingItem.role}
                        onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Employment Type</label>
                      <select
                        value={editingItem.employmentType}
                        onChange={(e) => setEditingItem({ ...editingItem, employmentType: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                        <option value="Part-time">Part-time</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={editingItem.startDate}
                        onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">End Date</label>
                      <input
                        type="date"
                        value={editingItem.endDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value || null, isCurrent: false })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-brand-dark font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(editingItem.isCurrent)}
                      onChange={(e) => setEditingItem({ ...editingItem, isCurrent: e.target.checked, endDate: e.target.checked ? null : editingItem.endDate })}
                      className="w-4 h-4 accent-[#111]"
                    />
                    I currently work here
                  </label>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Location</label>
                    <input
                      type="text"
                      required
                      value={editingItem.location}
                      onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Description</label>
                    <textarea
                      rows={3}
                      required
                      value={editingItem.description}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Highlights (one per line, the first 2 appear on the site)</label>
                    <textarea
                      rows={4}
                      value={(editingItem.highlights ?? []).join('\n')}
                      onChange={(e) => setEditingItem({ ...editingItem, highlights: e.target.value.split('\n') })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <ImagesField
                    label="Images"
                    max={5}
                    images={editingItem.imageUrls ?? []}
                    onChange={(urls) => setEditingItem((item: any) => ({ ...item, imageUrls: urls }))}
                  />

                  <RelationalCombobox
                    title="Skills Applied"
                    options={allSkills}
                    selectedIds={editingItem.skillIds || []}
                    onChange={(ids) => setEditingItem({ ...editingItem, skillIds: ids })}
                  />
                </>
              )}

              {/* Niche Skills Form */}
              {entitySlug === 'skills' && (
                <>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Skill Name</label>
                    <input
                      type="text"
                      required
                      value={editingItem.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setEditingItem({ ...editingItem, name, slug: slugify(name) });
                      }}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Category</label>
                      <select
                        value={editingItem.category}
                        onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      >
                        <option value="AI & Machine Learning">AI & Machine Learning</option>
                        <option value="Backend & APIs">Backend & APIs</option>
                        <option value="Data Engineering">Data Engineering</option>
                        <option value="DevOps & Cloud">DevOps & Cloud</option>
                        <option value="Languages">Languages</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Proficiency Level</label>
                      <select
                        value={editingItem.proficiencyLevel}
                        onChange={(e) => setEditingItem({ ...editingItem, proficiencyLevel: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      >
                        <option value="Expert">Expert</option>
                        <option value="Proficient">Proficient</option>
                        <option value="Familiar">Familiar</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Certifications Form */}
              {entitySlug === 'certifications' && (
                <>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Certification Name</label>
                    <input
                      type="text"
                      required
                      value={editingItem.name}
                      onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Issuer</label>
                      <input
                        type="text"
                        required
                        value={editingItem.issuer}
                        onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Issue Date</label>
                      <input
                        type="date"
                        required
                        value={editingItem.issueDate}
                        onChange={(e) => setEditingItem({ ...editingItem, issueDate: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Credential URL</label>
                    <input
                      type="url"
                      value={editingItem.credentialUrl || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, credentialUrl: e.target.value || null })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Credential ID</label>
                      <input
                        type="text"
                        value={editingItem.credentialId || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, credentialId: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Expiry Date</label>
                      <input
                        type="date"
                        value={editingItem.expiryDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, expiryDate: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>

                  <ImagesField
                    label="Certificate Image"
                    max={1}
                    images={editingItem.certificateImageUrl ? [editingItem.certificateImageUrl] : []}
                    onChange={(urls) => setEditingItem((item: any) => ({ ...item, certificateImageUrl: urls[0] ?? null }))}
                  />

                  <RelationalCombobox
                    title="Certified Skills"
                    options={allSkills}
                    selectedIds={editingItem.skillIds || []}
                    onChange={(ids) => setEditingItem({ ...editingItem, skillIds: ids })}
                  />
                </>
              )}

              {/* Education Form */}
              {entitySlug === 'education' && (
                <>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Institution</label>
                    <input
                      type="text"
                      required
                      value={editingItem.institution}
                      onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Degree</label>
                      <input
                        type="text"
                        required
                        value={editingItem.degree}
                        onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">GPA</label>
                      <input
                        type="text"
                        value={editingItem.gpa || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, gpa: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Field of Study</label>
                    <input
                      type="text"
                      required
                      value={editingItem.fieldOfStudy}
                      onChange={(e) => setEditingItem({ ...editingItem, fieldOfStudy: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={editingItem.startDate}
                        onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">End Date (empty = present)</label>
                      <input
                        type="date"
                        value={editingItem.endDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Specialization / Activities</label>
                    <textarea
                      rows={3}
                      value={editingItem.activities || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, activities: e.target.value || null })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                </>
              )}

              {/* Awards Form */}
              {entitySlug === 'awards' && (
                <>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Award Title</label>
                    <input
                      type="text"
                      required
                      value={editingItem.title}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Issuer</label>
                      <input
                        type="text"
                        required
                        value={editingItem.issuer}
                        onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Date Awarded</label>
                      <input
                        type="date"
                        required
                        value={editingItem.dateAwarded}
                        onChange={(e) => setEditingItem({ ...editingItem, dateAwarded: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={editingItem.description || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value || null })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <ImagesField
                    label="Images"
                    max={5}
                    images={editingItem.imageUrls ?? []}
                    onChange={(urls) => setEditingItem((item: any) => ({ ...item, imageUrls: urls }))}
                  />
                </>
              )}

              {/* Languages Form */}
              {entitySlug === 'languages' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Language</label>
                    <input
                      type="text"
                      required
                      value={editingItem.language}
                      onChange={(e) => setEditingItem({ ...editingItem, language: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Proficiency</label>
                    <input
                      type="text"
                      required
                      value={editingItem.proficiency}
                      onChange={(e) => setEditingItem({ ...editingItem, proficiency: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                </div>
              )}

              {/* Organizations Form */}
              {entitySlug === 'organizations' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Organization</label>
                      <input
                        type="text"
                        required
                        value={editingItem.organization}
                        onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Role</label>
                      <input
                        type="text"
                        required
                        value={editingItem.role}
                        onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={editingItem.startDate}
                        onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-dark font-semibold mb-1">End Date (empty = present)</label>
                      <input
                        type="date"
                        value={editingItem.endDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={editingItem.description || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value || null })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                    />
                  </div>
                  <ImagesField
                    label="Images"
                    max={5}
                    images={editingItem.imageUrls ?? []}
                    onChange={(urls) => setEditingItem((item: any) => ({ ...item, imageUrls: urls }))}
                  />
                </>
              )}

              <label className="flex items-center gap-2 text-brand-dark font-semibold">
                <input
                  type="checkbox"
                  checked={editingItem.isPublished !== false}
                  onChange={(e) => setEditingItem({ ...editingItem, isPublished: e.target.checked })}
                  className="w-4 h-4 accent-[#111]"
                />
                Published (untick to keep it as a draft, hidden from the site)
              </label>

              {problems.length > 0 && (
                <ul role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 space-y-1">
                  {problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-5 py-2.5 rounded-full bg-white border border-border hover:bg-surface-elevated text-brand-dark font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-white font-semibold transition shadow-sm disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isSaving ? 'Saving...' : editingItem.isPublished !== false ? 'Save & Publish' : 'Save Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
