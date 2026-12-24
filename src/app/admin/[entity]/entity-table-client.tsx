'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, Search, X, Loader2, Check } from 'lucide-react';
import { EntityConfig } from '@/config/entities';
import { FileUploader } from '@/components/admin/file-uploader';
import { ImagesField } from '@/components/admin/images-field';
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
  reorderCertificationsAction,
  saveEducationAction,
  deleteEducationAction,
  saveAwardAction,
  deleteAwardAction,
  saveLanguageAction,
  deleteLanguageAction,
  saveOrganizationAction,
  deleteOrganizationAction,
} from '@/actions/entities';

export function EntityTableClient({
  entitySlug,
  config,
  initialItems,
  allSkills,
}: {
  entitySlug: string;
  config: EntityConfig;
  initialItems: any[];
  allSkills: { id: string; label: string; sublabel?: string }[];
}) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const filteredItems = items.filter((item) => {
    const val = item.title || item.name || item.company || item.institution || item.language || item.organization || '';
    return val.toLowerCase().includes(search.toLowerCase());
  });

  const [isReordering, setIsReordering] = useState(false);
  const canReorder = entitySlug === 'certifications';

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
    try {
      await reorderCertificationsAction(next.map((item) => item.id));
    } catch (err: any) {
      setItems(previous);
      alert(`Reorder failed: ${err.message}`);
    } finally {
      setIsReordering(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingItem({
      title: '',
      name: '',
      slug: '',
      company: '',
      role: '',
      employmentType: 'Full-time',
      location: 'Makassar, Indonesia',
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isCurrent: false,
      tagline: '',
      deepDiveMarkdown: '### Project Overview\n\nDetail the architecture and production metrics here.',
      category: 'Backend & APIs',
      proficiencyLevel: 'Proficient',
      language: '',
      proficiency: 'Native',
      organization: '',
      description: '',
      highlights: [],
      skillIds: [],
      displayOrder: items.length + 1,
      isPublished: true,
      architectureImageUrl: null,
      certificateImageUrl: null,
      imageUrls: [],
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entity?')) return;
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
      setStatusMessage('Entity deleted successfully.');
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      let res: any;
      if (entitySlug === 'projects') res = await saveProjectAction(editingItem);
      else if (entitySlug === 'experiences') res = await saveExperienceAction(editingItem);
      else if (entitySlug === 'skills') res = await saveSkillAction(editingItem);
      else if (entitySlug === 'certifications') res = await saveCertificationAction(editingItem);
      else if (entitySlug === 'education') res = await saveEducationAction(editingItem);
      else if (entitySlug === 'awards') res = await saveAwardAction(editingItem);
      else if (entitySlug === 'languages') res = await saveLanguageAction(editingItem);
      else if (entitySlug === 'organizations') res = await saveOrganizationAction(editingItem);

      if (res?.success) {
        setIsModalOpen(false);
        setStatusMessage('Entity saved and edge cache purged successfully!');
        window.location.reload();
      }
    } catch (err: any) {
      alert(`Failed to save: ${err.message}`);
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

      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0 text-emerald-600" /> {statusMessage}
        </div>
      )}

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
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.isPublished !== false ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        {canReorder &&
                          ([-1, 1] as const).map((step) => {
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
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-lg hover:bg-surface-elevated text-brand-muted hover:text-brand-dark transition"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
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
                onClick={() => setIsModalOpen(false)}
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
                        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        setEditingItem({ ...editingItem, title, slug: editingItem.slug || slug });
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
                      <label className="block text-brand-dark font-semibold mb-1">Repo URL</label>
                      <input
                        type="url"
                        value={editingItem.repoUrl || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, repoUrl: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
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

                  <FileUploader
                    currentUrl={editingItem.architectureImageUrl}
                    onUploadSuccess={(url) => setEditingItem({ ...editingItem, architectureImageUrl: url })}
                  />

                  <RelationalCombobox
                    title="Attached Technical Skills"
                    options={allSkills}
                    selectedIds={editingItem.skillIds || []}
                    onChange={(ids) => setEditingItem({ ...editingItem, skillIds: ids })}
                  />

                  <div>
                    <label className="block text-brand-dark font-semibold mb-1">Deep-Dive Markdown Case Study</label>
                    <textarea
                      rows={6}
                      value={editingItem.deepDiveMarkdown}
                      onChange={(e) => setEditingItem({ ...editingItem, deepDiveMarkdown: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition font-mono"
                    />
                  </div>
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
                        onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value || null })}
                        className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
                      />
                    </div>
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
                        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        setEditingItem({ ...editingItem, name, slug });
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

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
                  {isSaving ? 'Committing...' : 'Save & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
