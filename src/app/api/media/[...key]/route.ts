import { NextResponse } from 'next/server';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { r2Client } from '@/lib/r2';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/');

  // Only uploaded assets are public
  if (!key.startsWith('uploads/') || key.includes('..')) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const object = await r2Client.send(
      new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME || 'portfolio-assets', Key: key })
    );
    const bytes = await object.Body!.transformToByteArray();

    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': object.ContentType || 'application/octet-stream',
        // Every upload gets a unique key, so it can be cached for a long time
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        // Stops scripts inside an uploaded SVG from running on this origin
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (err: any) {
    if (err?.name === 'NoSuchKey') {
      return new NextResponse('Not found', { status: 404 });
    }
    console.error(`Failed to read R2 asset: ${key}`, err);
    return new NextResponse('Storage unavailable', { status: 502 });
  }
}
