import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type (PDF or image)
    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) {
      return NextResponse.json(
        {
          error:
            '허용되지 않은 파일 형식입니다. PDF 또는 이미지 파일만 업로드할 수 있습니다.',
        },
        { status: 400 },
      );
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();

    const fileExt =
      file.name.split('.').pop()?.toLowerCase() || (isPdf ? 'pdf' : 'png');
    const randomHash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `admin/${timestamp}-${randomHash}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('patient-guides')
      .upload(storagePath, buffer, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return NextResponse.json(
        { error: '파일 업로드에 실패했습니다.' },
        { status: 500 },
      );
    }

    const { data: urlData } = supabase.storage
      .from('patient-guides')
      .getPublicUrl(storagePath);

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      size: file.size,
      name: file.name,
      mimeType: file.type,
      storagePath,
      type: isPdf ? 'pdf' : 'image',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 },
    );
  }
}
