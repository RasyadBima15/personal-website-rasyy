import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { generatePresignedUploadUrl } from '@/lib/r2';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminId = process.env.ADMIN_GITHUB_ID;

    const isAuthorized =
      (adminEmail && session?.user?.email?.toLowerCase() === adminEmail.toLowerCase()) ||
      (adminId && session?.user?.id === adminId);

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { filename, mimeType, fileSize } = await req.json();
    if (!filename || !mimeType) {
      return NextResponse.json({ error: 'Filename and mimeType are required' }, { status: 400 });
    }

    const signedData = await generatePresignedUploadUrl(filename, mimeType, fileSize);
    return NextResponse.json(signedData);
  } catch (error: any) {
    console.error('Error generating presigned upload URL:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
