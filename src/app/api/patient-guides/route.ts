import { createAdminClient } from '@/utils/supabase/admin';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request: Request) {
  try {
    console.log('[API] GET /api/patient-guides - Start');

    // 인증 확인
    const { userId } = await auth();
    if (!userId) {
      console.log('[API] Unauthorized access attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
    console.log('[API] Supabase client created');

    const { searchParams } = new URL(request.url);

    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const isPublished = searchParams.get('isPublished');

    console.log('[API] Query params:', { category, tag, search, isPublished });

    let query = supabase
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
      .order('order_number', { ascending: true })
      .order('created_at', { ascending: false });

    // 카테고리 필터
    if (category) {
      query = query.eq('category', category);
    }

    // 태그 필터
    if (tag) {
      query = query.contains('tags', [tag]);
    }

    // 검색어 필터 (SQL Injection 방어)
    if (search) {
      // 특수문자 이스케이프 처리
      const sanitizedSearch = search.replace(/[%_\\]/g, '\\$&');
      query = query.or(`title.ilike.%${sanitizedSearch}%,description.ilike.%${sanitizedSearch}%`);
    }

    // 공개 상태 필터 (관리자가 아닌 경우 공개된 것만)
    if (isPublished !== null && isPublished !== undefined) {
      query = query.eq('is_published', isPublished === 'true');
    }

    console.log('[API] Executing query...');
    const { data, error } = await query;

    if (error) {
      console.error('[API] Error fetching patient guides:', error);
      return NextResponse.json(
        { error: error.message, details: error },
        { status: 500 },
      );
    }

    console.log('[API] Query successful, returning', data?.length, 'items');
    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    console.error('[API] Unexpected error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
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

    // 필수 필드 검증
    if (!title || !category) {
      return NextResponse.json(
        { error: 'Title and category are required' },
        { status: 400 },
      );
    }

    // patient_guides 레코드 생성
    const { data: guide, error: guideError } = await supabase
      .from('patient_guides')
      .insert({
        title,
        description: description || '',
        category,
        tags: tags || [],
        youtube_url: youtube_url || null,
        is_published: is_published ?? true,
        order_number: order_number || 0,
      })
      .select()
      .single();

    if (guideError) {
      console.error('Error creating patient guide:', guideError);
      return NextResponse.json({ error: guideError.message }, { status: 500 });
    }

    // 파일이 있는 경우 파일 레코드 생성
    if (files && Array.isArray(files) && files.length > 0) {
      const fileRecords = files.map((file, index) => ({
        guide_id: guide.id,
        file_name: file.name,
        file_url: file.url,
        storage_path: file.storagePath || null,
        file_size: file.size || 0,
        file_type: file.type || 'pdf',
        mime_type: file.mimeType || null,
        thumbnail_url: file.thumbnailUrl || null,
        is_primary: index === 0, // 첫 번째 파일을 primary로 설정
      }));

      const { error: filesError } = await supabase
        .from('patient_guide_files')
        .insert(fileRecords);

      if (filesError) {
        console.error('Error creating patient guide files:', filesError);
        // 파일 삽입 실패 시 가이드도 롤백
        await supabase.from('patient_guides').delete().eq('id', guide.id);
        return NextResponse.json(
          { error: filesError.message },
          { status: 500 },
        );
      }
    }

    // 생성된 가이드 및 파일 정보 반환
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
      .eq('id', guide.id)
      .single();

    if (fetchError) {
      console.error('Error fetching created guide:', fetchError);
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    return NextResponse.json({ data: fullGuide }, { status: 201 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
