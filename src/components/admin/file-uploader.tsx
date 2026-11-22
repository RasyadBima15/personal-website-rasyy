'use client';

import { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export function FileUploader({
  onUploadSuccess,
  currentUrl,
}: {
  onUploadSuccess: (url: string) => void;
  currentUrl?: string | null;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl || null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      // 1. Request presigned URL from server action endpoint
      const res = await fetch('/api/admin/assets/sign-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          fileSize: file.size,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to sign upload request.');
      }

      const { signedUrl, publicUrl } = await res.json();

      // 2. Direct upload from browser to Cloudflare R2
      const uploadRes = await fetch(signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to stream binary file to Cloudflare R2.');
      }

      setPreviewUrl(publicUrl);
      onUploadSuccess(publicUrl);
    } catch (err: any) {
      console.error('File upload failed:', err);
      setError(err.message || 'Upload error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono font-bold text-slate-300">
        Media Asset (Direct-to-R2 Upload)
      </label>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-slate-700 border border-border cursor-pointer text-xs font-mono text-slate-200 transition">
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin text-accent-cyan" />
          ) : (
            <UploadCloud className="w-4 h-4 text-accent-cyan" />
          )}
          <span>{isUploading ? 'Streaming to R2...' : 'Select File (PNG, JPG, WEBP, PDF)'}</span>
          <input
            type="file"
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
          />
        </label>

        {previewUrl && (
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5 truncate">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Asset Linked
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs font-mono text-red-400 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}

      {previewUrl && (
        <div className="text-[11px] font-mono text-slate-500 truncate pt-1">
          URL: <span className="text-slate-400">{previewUrl}</span>
        </div>
      )}
    </div>
  );
}
