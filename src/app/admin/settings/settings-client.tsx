'use client';

import { useState } from 'react';
import { saveFeatureSettingsAction } from '@/actions/features';
import { contactSchema, type Contact } from '@/lib/contact';

const LINK_FIELDS = [
  { key: 'resumeUrl', label: 'CV link (PDF)', hint: 'Used by the CV buttons. Leave empty to hide them.', placeholder: 'https://drive.google.com/file/d/...' },
  { key: 'githubUrl', label: 'GitHub link', hint: 'Shown in the hero and footer. Leave empty to hide it.', placeholder: 'https://github.com/...' },
  { key: 'linkedinUrl', label: 'LinkedIn link', hint: 'Shown in the hero and footer. Leave empty to hide it.', placeholder: 'https://www.linkedin.com/in/...' },
] as const;

const CONTACT_FIELDS = [
  { key: 'email', label: 'Email', hint: 'Used by the Contact and Email buttons. Leave empty to hide them.', type: 'email', max: 200 },
  { key: 'seoTitle', label: 'Site title', hint: 'Browser tab, Google result, and link previews. Around 60 characters is ideal.', type: 'text', max: 100 },
  { key: 'seoDescription', label: 'Site description', hint: 'Shown under the title in Google and link previews. Around 155 characters is ideal.', type: 'textarea', max: 300 },
] as const;

export function SettingsClient({
  initialAiMatcherEnabled,
  initialLinks,
  initialContact,
}: {
  initialAiMatcherEnabled: boolean;
  initialLinks: { resumeUrl: string; githubUrl: string; linkedinUrl: string };
  initialContact: Contact;
}) {
  const [links, setLinks] = useState(initialLinks);
  const [contact, setContact] = useState(initialContact);
  const [enabled, setEnabled] = useState(initialAiMatcherEnabled);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    // Checked here because production builds hide the message of server errors
    const checked = contactSchema.safeParse(contact);
    if (!checked.success) {
      const issue = checked.error.issues[0];
      const nested = 'unionErrors' in issue ? issue.unionErrors.at(-1)?.issues[0] : undefined;
      setMessage((nested ?? issue).message);
      return;
    }

    setIsSaving(true);
    setMessage('');
    try {
      await saveFeatureSettingsAction({
        aiMatcherEnabled: enabled,
        resumeUrl: links.resumeUrl.trim(),
        githubUrl: links.githubUrl.trim(),
        linkedinUrl: links.linkedinUrl.trim(),
        contact: checked.data,
      });
      setMessage('Saved.');
    } catch (err) {
      console.error('Failed to save settings:', err);
      setMessage('Failed to save settings. Links must start with https://');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-border cursor-pointer">
        <span>
          <span className="block text-sm font-bold text-brand-dark">AI Matcher</span>
          <span className="block text-xs text-brand-muted mt-1">
            Shows the AI Matcher section and its menu link on the public site.
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-5 h-5 shrink-0 accent-orange-600"
        />
      </label>

      {LINK_FIELDS.map(({ key, label, hint, placeholder }) => (
        <label key={key} className="block p-5 rounded-2xl bg-white border border-border">
          <span className="block text-sm font-bold text-brand-dark">{label}</span>
          <span className="block text-xs text-brand-muted mt-1 mb-3">{hint}</span>
          <input
            type="url"
            value={links[key]}
            onChange={(e) => setLinks({ ...links, [key]: e.target.value })}
            placeholder={placeholder}
            className="w-full px-3 py-2 rounded-xl border border-border text-xs text-brand-dark"
          />
        </label>
      ))}

      {CONTACT_FIELDS.map(({ key, label, hint, type, max }) => {
        const inputProps = {
          value: contact[key],
          maxLength: max,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setContact({ ...contact, [key]: e.target.value }),
          className: 'w-full px-3 py-2 rounded-xl border border-border text-xs text-brand-dark',
        };
        return (
          <label key={key} className="block p-5 rounded-2xl bg-white border border-border">
            <span className="block text-sm font-bold text-brand-dark">{label}</span>
            <span className="block text-xs text-brand-muted mt-1 mb-3">{hint}</span>
            {type === 'textarea' ? <textarea rows={3} {...inputProps} /> : <input type={type} {...inputProps} />}
          </label>
        );
      })}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-neutral-800 transition disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <span role="status" className="text-xs text-brand-muted">{message}</span>
      </div>
    </div>
  );
}
