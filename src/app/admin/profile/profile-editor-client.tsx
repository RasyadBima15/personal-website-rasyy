'use client';

import { useState } from 'react';
import { toMediaUrl } from '@/lib/media';
import { FileUploader } from '@/components/admin/file-uploader';
import { saveSiteSettingsAction } from '@/actions/settings';
import { Check, Loader2, User, Sparkles } from 'lucide-react';
import Image from 'next/image';

interface ProfileData {
  profileImageUrl: string | null;
  fullName: string;
  headline: string;
  subheadline: string | null;
  availabilityStatus: string;
}

export function ProfileEditorClient({ initialData }: { initialData: ProfileData }) {
  const [profile, setProfile] = useState<ProfileData>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      await saveSiteSettingsAction(profile);
      setStatusMessage('Profile and photo updated successfully! Changes are live on the homepage.');
    } catch (err: any) {
      alert(`Error saving profile: ${err.message || 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      {statusMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0 text-emerald-600" /> {statusMessage}
        </div>
      )}

      {/* Portrait Photo Section */}
      <div className="bg-white rounded-3xl border border-border p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-display font-extrabold text-brand-dark uppercase">
            Hero Portrait Photo
          </h2>
          <p className="text-xs text-brand-muted mt-0.5">
            A portrait PNG with a transparent background works best. Click Save & Publish to apply changes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* Live Preview Box */}
          <div className="shrink-0 relative w-48 aspect-[4/5] rounded-3xl overflow-hidden border border-border bg-[#FAF9F6] flex items-center justify-center shadow-inner">
            {profile.profileImageUrl ? (
              <Image
                src={toMediaUrl(profile.profileImageUrl)}
                alt="Profile Preview"
                fill
                className="object-cover object-top"
              />
            ) : (
              <div className="text-center p-4 text-brand-muted">
                <User className="w-12 h-12 mx-auto stroke-1 text-border-strong mb-2" />
                <span className="text-xs font-mono">No Photo Uploaded</span>
              </div>
            )}
          </div>

          {/* Cloudflare R2 Direct Uploader */}
          <div className="flex-1 w-full min-w-0 space-y-3">
            <FileUploader
              currentUrl={profile.profileImageUrl}
              onUploadSuccess={(url) => setProfile({ ...profile, profileImageUrl: url })}
            />
            {profile.profileImageUrl && (
              <button
                type="button"
                onClick={() => setProfile({ ...profile, profileImageUrl: null })}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Profile Text Fields */}
      <div className="bg-white rounded-3xl border border-border p-8 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-display font-extrabold text-brand-dark uppercase">
            Headline & Availability Badge
          </h2>
          <p className="text-xs text-brand-muted mt-0.5">
            Configure the prominent headlines and status pill displayed in the hero section.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div>
            <label className="block text-brand-dark font-semibold mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
            />
          </div>

          <div>
            <label className="block text-brand-dark font-semibold mb-1.5">Availability Pill Status</label>
            <input
              type="text"
              required
              value={profile.availabilityStatus}
              onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
            />
          </div>
        </div>

        <div className="text-xs font-sans">
          <label className="block text-brand-dark font-semibold mb-1.5">Role Headline</label>
          <input
            type="text"
            required
            value={profile.headline}
            onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
            className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
          />
        </div>

        <div className="text-xs font-sans">
          <label className="block text-brand-dark font-semibold mb-1.5">Sub-Headline / Specialization Summary</label>
          <textarea
            rows={3}
            value={profile.subheadline || ''}
            onChange={(e) => setProfile({ ...profile, subheadline: e.target.value })}
            placeholder="Specialized in LLM Systems, FastAPI Microservices, RAG Pipelines & High-Performance Cloud Architecture."
            className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-brand-dark hover:bg-neutral-800 text-white text-xs font-semibold transition shadow-sm disabled:opacity-50"
        >
          {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSaving ? 'Updating Hero...' : 'Save & Publish Profile'}
        </button>
      </div>
    </form>
  );
}
