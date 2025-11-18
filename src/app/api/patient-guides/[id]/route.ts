import { createAdminClient } from '@/utils/supabase/admin';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // 인증 확인
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { id } = await params;

    const { data, error } = await supabase
      .from('patient_guides')
      .select(
        `
        *,
        patient_guide_files (
          id,
          file_name,
          file_url,
          storage_path,
          file_size,
          file_type,
          mime_type,
          thumbnail_url,
          is_primary
        )
      `,
      )
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching patient guide:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Patient guide not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { id } = await params;
    const body = await request.json();

    const {
      title,
      description,
      category,
      tags,
      youtube_url,
      is_published,
      order_number,
      files,
    } = body;

    // patient_guides 레코드 업데이트
    const { data: guide, error: guideError } = await supabase
      .from('patient_guides')
      .update({
        title,
        description,
        category,
        tags,
        youtube_url,
        is_published,
        order_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (guideError) {
      console.error('Error updating patient guide:', guideError);
      return NextResponse.json({ error: guideError.message }, { status: 500 });
    }

    if (!guide) {
      return NextResponse.json(
        { error: 'Patient guide not found' },
        { status: 404 },
      );
    }

    // 파일 정보 업데이트 (옵션)
    if (Array.isArray(files)) {
      // 기존 파일 삭제 후 다시 입력 (간단한 방법)
      const { error: deleteFilesError } = await supabase
        .from('patient_guide_files')
        .delete()
        .eq('guide_id', id);

      if (deleteFilesError) {
        console.error('Error deleting existing files:', deleteFilesError);
        return NextResponse.json(
          { error: deleteFilesError.message },
          { status: 500 },
        );
      }

      if (files.length > 0) {
        const fileRecords = files.map((file: any, index: number) => ({
          guide_id: id,
          file_name: file.name,
          file_url: file.url,
          storage_path: file.storagePath || null,
          file_size: file.size || 0,
          file_type: file.type || 'pdf',
          mime_type: file.mimeType || null,
          thumbnail_url: file.thumbnailUrl || null,
          is_primary: index === 0,
        }));

        const { error: insertFilesError } = await supabase
          .from('patient_guide_files')
          .insert(fileRecords);

        if (insertFilesError) {
          console.error('Error inserting files:', insertFilesError);
          return NextResponse.json(
            { error: insertFilesError.message },
            { status: 500 },
          );
        }
      }
    }

    // 업데이트된 가이드 및 파일 정보 반환
    const { data: fullGuide, error: fetchError } = await supabase
      .from('patient_guides')
      .select(
        `
        *,
        patient_guide_files (
          *,
          storage_path
        )
      `,
      )
      .eq('id', id)
      .single();

    if (fetchError) {
      console.error('Error fetching updated guide:', fetchError);
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    return NextResponse.json({ data: fullGuide }, { status: 200 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { id } = await params;

    // 관련 파일 먼저 삭제 (외래 키 제약 조건)
    const { error: filesError } = await supabase
      .from('patient_guide_files')
      .delete()
      .eq('guide_id', id);

    if (filesError) {
      console.error('Error deleting patient guide files:', filesError);
      return NextResponse.json({ error: filesError.message }, { status: 500 });
    }

    // patient_guides 레코드 삭제
    const { error: guideError } = await supabase
      .from('patient_guides')
      .delete()
      .eq('id', id);

    if (guideError) {
      console.error('Error deleting patient guide:', guideError);
      return NextResponse.json({ error: guideError.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: 'Patient guide deleted successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
