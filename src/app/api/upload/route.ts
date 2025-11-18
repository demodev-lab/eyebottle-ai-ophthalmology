import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import crypto from 'crypto';
import { fileTypeFromBuffer } from 'file-type';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: '파일 크기는 10MB를 초과할 수 없습니다.' },
        { status: 400 },
      );
    }

    // 파일 내용 읽기
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 실제 파일 타입 검증 (Magic number 기반)
    const detectedFileType = await fileTypeFromBuffer(buffer);
    const allowedMimeTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
    ];

    if (!detectedFileType || !allowedMimeTypes.includes(detectedFileType.mime)) {
      return NextResponse.json(
        {
          error:
            '허용되지 않은 파일 형식입니다. PDF 또는 이미지 파일(PNG, JPEG, WebP)만 업로드할 수 있습니다.',
        },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();

    // 검증된 파일 타입에서 확장자 추출
    const fileExt = detectedFileType.ext;
    const randomHash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `admin/${timestamp}-${randomHash}.${fileExt}`;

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
      mimeType: detectedFileType.mime,
      storagePath,
      type: detectedFileType.mime === 'application/pdf' ? 'pdf' : 'image',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 },
    );
  }
}
