import { S3Client, PutObjectCommand, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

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
  'application/pdf',
];

export async function generatePresignedUploadUrl(filename: string, mimeType: string) {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`Disallowed file type: ${mimeType}. Allowed formats: WEBP, PNG, JPG, SVG, PDF.`);
  }

  const cleanFilename = filename.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  const uploadId = Math.random().toString(36).substring(2, 10);
  const stagingKey = `uploads/staging/${Date.now()}-${uploadId}-${cleanFilename}`;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: stagingKey,
    ContentType: mimeType,
  });

  // URL valid for 5 minutes
  const signedUrl = await getSignedUrl(r2Client, command, { expiresIn: 300 });

  return {
    signedUrl,
    stagingKey,
    publicUrl: `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${stagingKey}`,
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
