'use client';

import { useState } from 'react';
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from '@/lib/media';
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

type ImageSize = { width: number; height: number };

// Undefined when the browser cannot tell, as with an SVG without dimensions
async function measureImage(file: File): Promise<ImageSize | undefined> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = objectUrl;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    return width && height ? { width, height } : undefined;
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function FileUploader({
  onUploadSuccess,
  currentUrl,
}: {
  onUploadSuccess: (url: string, size?: ImageSize) => void;
  currentUrl?: string | null;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Stored names look like <timestamp>-<id>-<original name>; show only the original name
  const fileName = currentUrl?.split('/').pop()?.replace(/^\d+-[a-z0-9]+-/i, '');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`This file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The maximum is ${MAX_UPLOAD_MB} MB.`);
      e.target.value = '';
      return;
    }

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

      onUploadSuccess(publicUrl, await measureImage(file));
    } catch (err: any) {
      console.error('File upload failed:', err);
      setError(err.message || 'Upload error');
    } finally {
      setIsUploading(false);
      e.target.value = ''; // lets the same file be picked again
    }
  };

  return (
    <div className="space-y-2 text-xs font-sans">
      <label
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-white hover:border-brand-dark font-semibold text-brand-dark transition ${
          isUploading ? 'opacity-60' : 'cursor-pointer'
        }`}
      >
        {isUploading ? (
          <Loader2 className="w-4 h-4 animate-spin text-warm-orange" />
        ) : (
          <UploadCloud className="w-4 h-4 text-warm-orange" />
        )}
        <span>{isUploading ? 'Uploading...' : currentUrl ? 'Replace image' : 'Upload image'}</span>
        <input
          type="file"
          onChange={handleFileChange}
          disabled={isUploading}
          className="hidden"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
        />
      </label>

      <p className="text-[11px] text-brand-muted">PNG, JPG, WEBP, or SVG, up to {MAX_UPLOAD_MB} MB</p>

      {currentUrl && (
        <p className="flex items-center gap-1.5 min-w-0 text-brand-muted">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          <span className="truncate" title={fileName}>{fileName}</span>
        </p>
      )}

      {error && (
        <p className="flex items-center gap-1.5 text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
