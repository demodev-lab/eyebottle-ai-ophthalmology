import { createClient } from '@/utils/supabase/client';
import { createClient as _createServerClient } from '@/utils/supabase/server';
import type { Tables, TablesInsert, TablesUpdate } from '@/types/supabase';

type EyeCartoon = Tables<'eye_cartoons'>;
type EyeCartoonInsert = TablesInsert<'eye_cartoons'>;
type EyeCartoonUpdate = TablesUpdate<'eye_cartoons'>;
type Comment = Tables<'comments'>;
type CommentInsert = TablesInsert<'comments'>;

export interface CartoonFilter {
  isPublic?: boolean;
  subSpecialty?: string[];
  symptom?: string[];
  searchQuery?: string;
  limit?: number;
  offset?: number;
}

export type CartoonSortOption = 'latest' | 'popular' | 'view_count';

// 만화 조회 (공개된 만화만)
export async function getPublicCartoons(filter?: CartoonFilter): Promise<EyeCartoon[]> {
  console.log('📚 공개 만화 목록 조회 시작:', filter);
  
  try {
    const supabase = createClient();
    let query = supabase
      .from('eye_cartoons')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    // 전문분야 필터
    if (filter?.subSpecialty && filter.subSpecialty.length > 0) {
      query = query.overlaps('sub_specialty', filter.subSpecialty);
    }

    // 증상 필터  
    if (filter?.symptom && filter.symptom.length > 0) {
      query = query.overlaps('symptom', filter.symptom);
    }

    // 검색어 필터 (title 또는 description에서 검색)
    if (filter?.searchQuery) {
      query = query.or(`title.ilike.%${filter.searchQuery}%,description.ilike.%${filter.searchQuery}%`);
    }

    // 페이지네이션
    if (filter?.limit) {
      query = query.limit(filter.limit);
      if (filter.offset) {
        query = query.range(filter.offset, filter.offset + filter.limit - 1);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('❌ 공개 만화 조회 실패:', error);
      throw error;
    }

    console.log('✅ 공개 만화 조회 성공:', data?.length || 0, '개');
    return data || [];
  } catch (error) {
    console.error('❌ 공개 만화 조회 중 오류:', error);
    throw error;
  }
}

// 전체 만화 조회 (관리자용)
export async function getAllCartoons(): Promise<EyeCartoon[]> {
  console.log('📚 전체 만화 목록 조회 시작 (관리자)');
  
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('eye_cartoons')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ 전체 만화 조회 실패:', error);
      throw error;
    }

    console.log('✅ 전체 만화 조회 성공:', data?.length || 0, '개');
    return data || [];
  } catch (error) {
    console.error('❌ 전체 만화 조회 중 오류:', error);
    throw error;
  }
}

// 만화 단일 조회
export async function getCartoonById(id: string): Promise<EyeCartoon | null> {
  console.log('📖 만화 단일 조회:', id);
  
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('eye_cartoons')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('ℹ️ 만화를 찾을 수 없음:', id);
        return null;
      }
      console.error('❌ 만화 단일 조회 실패:', error);
      throw error;
    }

    console.log('✅ 만화 단일 조회 성공:', data.title);
    return data;
  } catch (error) {
    console.error('❌ 만화 단일 조회 중 오류:', error);
    throw error;
  }
}

// 만화 생성
export async function createCartoon(cartoonData: EyeCartoonInsert): Promise<EyeCartoon> {
  console.log('📝 만화 생성 시작:', cartoonData.title);
  
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('eye_cartoons')
      .insert(cartoonData)
      .select()
      .single();

    if (error) {
      console.error('❌ 만화 생성 실패:', error);
      throw error;
    }

    console.log('✅ 만화 생성 성공:', data.title);
    return data;
  } catch (error) {
    console.error('❌ 만화 생성 중 오류:', error);
    throw error;
  }
}

// 만화 수정
export async function updateCartoon(id: string, updates: EyeCartoonUpdate): Promise<EyeCartoon> {
  console.log('✏️ 만화 수정 시작:', id);
  
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('eye_cartoons')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('❌ 만화 수정 실패:', error);
      throw error;
    }

    console.log('✅ 만화 수정 성공:', data.title);
    return data;
  } catch (error) {
    console.error('❌ 만화 수정 중 오류:', error);
    throw error;
  }
}

// 만화 삭제
export async function deleteCartoon(id: string): Promise<void> {
  console.log('🗑️ 만화 삭제 시작:', id);
  
  try {
    const supabase = createClient();
    
    // 관련 댓글 먼저 삭제
    await supabase
      .from('comments')
      .delete()
      .eq('cartoon_id', id);

    // 만화 삭제
    const { error } = await supabase
      .from('eye_cartoons')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('❌ 만화 삭제 실패:', error);
      throw error;
    }

    console.log('✅ 만화 삭제 성공:', id);
  } catch (error) {
    console.error('❌ 만화 삭제 중 오류:', error);
    throw error;
  }
}

// 조회수 증가
export async function incrementViewCount(id: string): Promise<void> {
  console.log('👁️ 조회수 증가:', id);
  
  try {
    const supabase = createClient();
    const { error } = await supabase.rpc('increment_cartoon_view_count', {
      cartoon_id: id
    });

    if (error) {
      console.error('❌ 조회수 증가 실패:', error);
      // 조회수 증가 실패는 치명적이지 않으므로 에러를 던지지 않음
      return;
    }

    console.log('✅ 조회수 증가 성공:', id);
  } catch (error) {
    console.error('❌ 조회수 증가 중 오류:', error);
    // 조회수 증가 실패는 치명적이지 않으므로 에러를 던지지 않음
  }
}

// 댓글 조회
export async function getCommentsByCartoonId(cartoonId: string): Promise<Comment[]> {
  console.log('💬 댓글 목록 조회:', cartoonId);

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('cartoon_id', cartoonId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ 댓글 조회 실패:', error);
      // 댓글 조회 실패 시 빈 배열 반환 (사용자 경험을 위해)
      return [];
    }

    console.log('✅ 댓글 조회 성공:', data?.length || 0, '개');
    return data || [];
  } catch (error) {
    console.error('❌ 댓글 조회 중 오류:', error);
    // 댓글 조회 실패 시 빈 배열 반환 (사용자 경험을 위해)
    return [];
  }
}

// 댓글 생성
export async function createComment(commentData: CommentInsert): Promise<Comment> {
  console.log('💬 댓글 생성 시작:', commentData.cartoon_id);
  
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('comments')
      .insert(commentData)
      .select()
      .single();

    if (error) {
      console.error('❌ 댓글 생성 실패:', error);
      throw error;
    }

    console.log('✅ 댓글 생성 성공:', data.id);
    return data;
  } catch (error) {
    console.error('❌ 댓글 생성 중 오류:', error);
    throw error;
  }
}

// 댓글 삭제
export async function deleteComment(id: number): Promise<void> {
  console.log('🗑️ 댓글 삭제 시작:', id);
  
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('❌ 댓글 삭제 실패:', error);
      throw error;
    }

    console.log('✅ 댓글 삭제 성공:', id);
  } catch (error) {
    console.error('❌ 댓글 삭제 중 오류:', error);
    throw error;
  }
}

// 이미지 업로드 (cartoons 버킷)
export async function uploadCartoonImage(
  file: File,
  cartoonId: string,
  imageIndex: number
): Promise<string> {
  console.log('🖼️ 만화 이미지 업로드 시작:', file.name);
  
  try {
    // 입력 파라미터 검증
    console.log('🔍 업로드 파라미터 검증:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      cartoonId,
      imageIndex
    });

    if (!file || file.size === 0) {
      throw new Error('빈 파일이거나 유효하지 않은 파일입니다.');
    }

    if (!cartoonId || cartoonId.trim() === '') {
      throw new Error('cartoonId가 유효하지 않습니다.');
    }

    if (typeof imageIndex !== 'number' || imageIndex < 0) {
      throw new Error('imageIndex가 유효하지 않습니다.');
    }

    const supabase = createClient();
    console.log('🔗 Supabase 클라이언트 생성 완료');
    
    // 파일명 생성 (충돌 방지를 위해 timestamp 추가)
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop() || 'unknown';
    const fileName = `${cartoonId}_${imageIndex}_${timestamp}.${fileExtension}`;
    const filePath = `cartoons/${fileName}`;

    console.log('📁 업로드 파일 경로:', filePath);

    // Storage에 업로드 시도
    console.log('⬆️ Storage 업로드 시작...');
    const { data, error } = await supabase.storage
      .from('cartoons')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('❌ Storage 업로드 에러:', {
        error,
        errorMessage: error.message,
        filePath,
        fileSize: file.size
      });
      throw new Error(`Storage 업로드 실패: ${error.message}`);
    }

    console.log('✅ Storage 업로드 성공:', data?.path);

    // 공개 URL 가져오기
    console.log('🔗 공개 URL 생성 중...');
    const { data: urlData } = supabase.storage
      .from('cartoons')
      .getPublicUrl(filePath);

    if (!urlData || !urlData.publicUrl) {
      throw new Error('공개 URL 생성에 실패했습니다.');
    }

    console.log('✅ 이미지 업로드 성공:', urlData.publicUrl);
    return urlData.publicUrl;
    
  } catch (error) {
    console.error('❌ 이미지 업로드 중 치명적 오류:', {
      error,
      fileName: file?.name,
      fileSize: file?.size,
      cartoonId,
      imageIndex
    });
    
    // 상세한 에러 정보 로깅
    if (error instanceof Error) {
      console.error('에러 세부 정보:', {
        name: error.name,
        message: error.message,
        stack: error.stack?.split('\n').slice(0, 5).join('\n') // 스택 트레이스의 첫 5줄만
      });
    }
    
    throw error;
  }
}

// 이미지 삭제 (cartoons 버킷)
export async function deleteCartoonImage(imageUrl: string): Promise<void> {
  console.log('🗑️ 만화 이미지 삭제 시작:', imageUrl);
  
  try {
    const supabase = createClient();
    
    // URL에서 파일 경로 추출
    const urlParts = imageUrl.split('/cartoons/');
    if (urlParts.length !== 2) {
      console.error('❌ 잘못된 이미지 URL:', imageUrl);
      return;
    }
    
    const filePath = `cartoons/${urlParts[1]}`;

    const { error } = await supabase.storage
      .from('cartoons')
      .remove([filePath]);

    if (error) {
      console.error('❌ 이미지 삭제 실패:', error);
      // 이미지 삭제 실패는 치명적이지 않으므로 에러를 던지지 않음
      return;
    }

    console.log('✅ 이미지 삭제 성공:', filePath);
  } catch (error) {
    console.error('❌ 이미지 삭제 중 오류:', error);
    // 이미지 삭제 실패는 치명적이지 않으므로 에러를 던지지 않음
  }
}