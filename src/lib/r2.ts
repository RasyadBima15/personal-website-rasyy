import { S3Client, PutObjectCommand, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB, MEDIA_PREFIX } from './media';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || '';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || '';
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || '';
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'portfolio-assets';

// Initialize S3 client configured for Cloudflare R2 endpoint
export const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

const ALLOWED_MIME_TYPES = [
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/svg+xml',
];

/** A unique key, so a new upload never overwrites an existing file. */
function newUploadKey(filename: string): string {
  const cleanFilename = filename.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  const uploadId = Math.random().toString(36).substring(2, 10);
  return `uploads/staging/${Date.now()}-${uploadId}-${cleanFilename}`;
}

/** Uploads a checked image from the server side and returns its site-relative address. */
export async function uploadImage(filename: string, mimeType: string, bytes: Buffer): Promise<string> {
  const key = newUploadKey(filename);
  await r2Client.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, ContentType: mimeType, Body: bytes }));
  return `${MEDIA_PREFIX}${key}`;
}

export async function generatePresignedUploadUrl(filename: string, mimeType: string, fileSize: number) {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`Disallowed file type: ${mimeType}. Allowed formats: WEBP, PNG, JPG, SVG.`);
  }
  if (!Number.isInteger(fileSize) || fileSize <= 0 || fileSize > MAX_UPLOAD_BYTES) {
    throw new Error(`Images can be at most ${MAX_UPLOAD_MB} MB.`);
  }

  const stagingKey = newUploadKey(filename);

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: stagingKey,
    ContentType: mimeType,
    // Signed into the URL, so R2 rejects a file of any other size
    ContentLength: fileSize,
  });

  // URL valid for 5 minutes
  const signedUrl = await getSignedUrl(r2Client, command, { expiresIn: 300 });

  return {
    signedUrl,
    stagingKey,
    publicUrl: `${MEDIA_PREFIX}${stagingKey}`,
  };
}

export async function promoteStagingAsset(stagingKey: string, entityType: string, entityId: string) {
  const filename = stagingKey.split('/').pop();
  const permanentKey = `uploads/permanent/${entityType}/${entityId}-${filename}`;

  // Copy from staging to permanent
  await r2Client.send(
    new CopyObjectCommand({
      Bucket: R2_BUCKET_NAME,
      CopySource: `${R2_BUCKET_NAME}/${stagingKey}`,
      Key: permanentKey,
    })
  );

  // Delete from staging
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: stagingKey,
    })
  );

  return `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${permanentKey}`;
}

export async function deleteR2Asset(fileUrlOrKey?: string | null): Promise<boolean> {
  if (!fileUrlOrKey) return false;
  try {
    let key = fileUrlOrKey;

    if (fileUrlOrKey.startsWith(MEDIA_PREFIX)) {
      key = fileUrlOrKey.slice(MEDIA_PREFIX.length);
    } else if (fileUrlOrKey.startsWith('http://') || fileUrlOrKey.startsWith('https://')) {
      const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '';
      const isR2Url =
        (publicUrl && fileUrlOrKey.includes(publicUrl)) ||
        fileUrlOrKey.includes('.r2.dev') ||
        fileUrlOrKey.includes('r2.cloudflarestorage.com');

      if (!isR2Url) {
        // Skip external URLs (e.g. Unsplash, GitHub avatars, external hosting)
        return false;
      }

      const urlObj = new URL(fileUrlOrKey);
      key = decodeURIComponent(urlObj.pathname.replace(/^\/+/, ''));
    }

    if (!key) return false;

    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      })
    );

    return true;
  } catch (err) {
    console.warn(`Failed to delete R2 asset: ${fileUrlOrKey}`, err);
    return false;
  }
}
