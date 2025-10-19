// LocalStorage에서 Supabase로 환자 안내자료 마이그레이션

import { createClient } from '@/utils/supabase/client';
import { getGuides } from './patient-guide-storage';
import { PatientGuide } from '@/types/patient-guide';
import { Database } from '@/database.types';

type SupabasePatientGuide = Database['public']['Tables']['patient_guides']['Insert'];
type SupabasePatientGuideFile = Database['public']['Tables']['patient_guide_files']['Insert'];

export async function migratePatientGuidesToSupabase() {
  const supabase = createClient();
  const localGuides = getGuides();

  if (localGuides.length === 0) {
    console.log('No local guides to migrate');
    return { success: true, migratedCount: 0 };
  }

  let migratedCount = 0;
  const errors: string[] = [];

  for (const guide of localGuides) {
    try {
      // 1. 메인 안내자료 데이터 마이그레이션
      const guideData: SupabasePatientGuide = {
        id: guide.id,
        title: guide.title,
        description: guide.description || '',
        category: guide.category,
        tags: guide.tags || [],
        is_published: guide.isPublished ?? true,
        is_featured: guide.isFeatured ?? false,
        order_number: guide.order ?? 0,
        view_count: guide.viewCount ?? 0,
        download_count: guide.downloadCount ?? 0,
        youtube_url: guide.youtubeUrl || null,
        created_by: null, // LocalStorage에는 사용자 정보가 없음
        created_at: guide.createdAt || new Date().toISOString(),
        updated_at: guide.updatedAt || new Date().toISOString(),
      };

      const { data: insertedGuide, error: guideError } = await supabase
        .from('patient_guides')
        .upsert(guideData)
        .select()
        .single();

      if (guideError) {
        console.error(`Failed to migrate guide ${guide.id}:`, guideError);
        errors.push(`Guide ${guide.title}: ${guideError.message}`);
        continue;
      }

      // 2. 파일 데이터 마이그레이션
      if (guide.files && guide.files.length > 0) {
        const filePromises = guide.files.map(async (file, index) => {
          const fileData: SupabasePatientGuideFile = {
            id: file.id,
            guide_id: guide.id,
            file_name: file.name,
            file_url: file.url,
            file_size: file.size || 0,
            file_type: file.type as 'pdf' | 'image',
            mime_type: file.mimeType || null,
            thumbnail_url: file.thumbnailUrl || null,
            is_primary: index === 0, // 첫 번째 파일을 primary로 설정
            uploaded_at: file.uploadedAt || new Date().toISOString(),
            created_at: new Date().toISOString(),
          };

          const { error: fileError } = await supabase
            .from('patient_guide_files')
            .upsert(fileData);

          if (fileError) {
            console.error(`Failed to migrate file ${file.id}:`, fileError);
            errors.push(`File ${file.name}: ${fileError.message}`);
          }
        });

        await Promise.all(filePromises);
      }

      migratedCount++;
      console.log(`Migrated guide: ${guide.title}`);
    } catch (error) {
      console.error(`Unexpected error migrating guide ${guide.id}:`, error);
      errors.push(`Guide ${guide.title}: Unexpected error`);
    }
  }

  return {
    success: errors.length === 0,
    migratedCount,
    totalCount: localGuides.length,
    errors,
  };
}

// Supabase에서 안내자료 가져오기 (마이그레이션 후 사용)
export async function getGuidesFromSupabase(filter?: {
  category?: string;
  tags?: string[];
  isPublished?: boolean;
}) {
  const supabase = createClient();

  let query = supabase
    .from('patient_guides')
    .select(`
      *,
      patient_guide_files (*)
    `)
    .order('order_number', { ascending: true });

  if (filter?.category) {
    query = query.eq('category', filter.category);
  }

  if (filter?.tags && filter.tags.length > 0) {
    query = query.contains('tags', filter.tags);
  }

  if (filter?.isPublished !== undefined) {
    query = query.eq('is_published', filter.isPublished);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Failed to fetch guides from Supabase:', error);
    return [];
  }

  return data || [];
}

// 조회수 증가 (Supabase)
export async function incrementViewCountSupabase(guideId: string) {
  const supabase = createClient();

  // 조회 기록 추가
  await supabase
    .from('patient_guide_views')
    .insert({
      guide_id: guideId,
      viewed_at: new Date().toISOString(),
    });

  // 조회수 증가
  const { error } = await supabase.rpc('increment', {
    table_name: 'patient_guides',
    column_name: 'view_count',
    row_id: guideId,
  }).throwOnError();

  // RPC가 없으면 직접 업데이트
  if (error) {
    const { data: guide } = await supabase
      .from('patient_guides')
      .select('view_count')
      .eq('id', guideId)
      .single();

    if (guide) {
      await supabase
        .from('patient_guides')
        .update({ view_count: (guide.view_count || 0) + 1 })
        .eq('id', guideId);
    }
  }
}

// 다운로드 수 증가 (Supabase)
export async function incrementDownloadCountSupabase(guideId: string) {
  const supabase = createClient();

  const { data: guide } = await supabase
    .from('patient_guides')
    .select('download_count')
    .eq('id', guideId)
    .single();

  if (guide) {
    await supabase
      .from('patient_guides')
      .update({ download_count: (guide.download_count || 0) + 1 })
      .eq('id', guideId);
  }
}

// 마이그레이션 상태 확인
export async function checkMigrationStatus() {
  const supabase = createClient();

  // LocalStorage의 안내자료 수
  const localGuides = getGuides();
  const localCount = localGuides.length;

  // Supabase의 안내자료 수
  const { count: supabaseCount } = await supabase
    .from('patient_guides')
    .select('*', { count: 'exact', head: true });

  return {
    localCount,
    supabaseCount: supabaseCount || 0,
    isMigrated: supabaseCount !== null && supabaseCount >= localCount,
  };
}