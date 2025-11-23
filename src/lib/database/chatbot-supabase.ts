/**
 * 챗봇 전용 Supabase 클라이언트 유틸리티
 * chatbot_config, user_chatbot_config 테이블 전용 CRUD 함수들
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// 타입 정의
export interface ChatbotConfig {
  id: string;
  name: string;
  system_prompt: string;
  medical_standards: Array<{
    title: string;
    description: string;
    reference_url?: string;
  }>;
  primary_provider: 'openai' | 'gemini';
  provider_order: string[];
  created_at: string;
  updated_at: string;
  // Note: fallback_enabled는 DB에 없음. 코드 레벨에서 항상 true로 처리
}

export interface UserFewShot {
  id: string;
  user_id: string;
  input: string;
  output: string;
  category: string | null;
  title: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface UserChatbotConfig {
  id: string;
  user_id: string;
  daily_usage_count: number;
  daily_limit: number;
  last_reset_at: string;
  created_at: string;
  updated_at: string;
}

export interface UsageIncrementResult {
  allowed: boolean;
  usage_count: number;
  daily_limit: number;
}

export interface DeleteFewShotParams {
  clerkUserId: string;
  fewShotId: string;
}

/**
 * 시스템 설정 조회 (기본값 'default')
 */
export async function getChatbotConfig(
  name: string = 'default',
): Promise<ChatbotConfig | null> {
  try {
    const { data, error } = await supabase
      .from('chatbot_config')
      .select('*')
      .eq('name', name)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // 데이터가 없으면 null 반환
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error('❌ 챗봇 설정 조회 실패:', error);
    throw error;
  }
}

/**
 * 시스템 설정 생성/업데이트
 */
export async function upsertChatbotConfig(
  config: Partial<ChatbotConfig> & { name: string },
): Promise<ChatbotConfig> {
  try {
    const { data, error } = await supabase
      .from('chatbot_config')
      .upsert(config, {
        onConflict: 'name',
        ignoreDuplicates: false,
      })
      .select()
      .single();

    if (error) throw error;

    console.log('✅ 챗봇 설정 업데이트 완료');
    return data;
  } catch (error) {
    console.error('❌ 챗봇 설정 업데이트 실패:', error);
    throw error;
  }
}

/**
 * 사용자별 챗봇 설정 조회 (Clerk User ID 사용)
 */
export async function getUserChatbotConfig(
  clerkUserId: string,
): Promise<{ config: UserChatbotConfig; few_shots: UserFewShot[] } | null> {
  try {
    const { data, error } = await supabase.rpc(
      'get_user_chatbot_config_by_clerk_id',
      { p_clerk_user_id: clerkUserId },
    );

    if (error) throw error;

    // RPC 함수가 배열로 반환하므로 첫 번째 결과 추출
    const result = Array.isArray(data) ? data[0] : data;

    if (!result) {
      return null;
    }

    const { data: fewShotsData, error: fewShotsError } = await supabase.rpc(
      'get_user_few_shots_by_clerk_id',
      { p_clerk_user_id: clerkUserId },
    );

    if (fewShotsError) throw fewShotsError;

    const fewShots = (Array.isArray(fewShotsData) ? fewShotsData : []).map(
      (shot) => ({
        id: shot.id,
        user_id: shot.user_id,
        input: shot.input,
        output: shot.output,
        category: shot.category,
        title: shot.title,
        tags: shot.tags,
        created_at: shot.created_at,
        updated_at: shot.updated_at,
      }),
    );

    return {
      config: {
        id: result.id,
        user_id: result.user_id,
        daily_usage_count: result.daily_usage_count || 0,
        daily_limit: result.daily_limit || 50,
        last_reset_at: result.last_reset_at,
        created_at: result.created_at,
        updated_at: result.updated_at,
      },
      few_shots: fewShots,
    };
  } catch (error) {
    console.error('❌ 사용자 챗봇 설정 조회 실패:', error);
    throw error;
  }
}

/**
 * 사용자별 챗봇 설정 생성/업데이트 (Clerk User ID 사용)
 */
export async function upsertUserChatbotConfig(
  clerkUserId: string,
  config: Partial<
    Omit<UserChatbotConfig, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  >,
): Promise<UserChatbotConfig> {
  try {
    const { data, error } = await supabase.rpc(
      'upsert_user_chatbot_config_by_clerk_id',
      {
        p_clerk_user_id: clerkUserId,
        p_daily_usage_count: config.daily_usage_count || null,
        p_daily_limit: config.daily_limit || null,
      },
    );

    if (error) throw error;

    // RPC 함수가 배열로 반환하므로 첫 번째 결과 추출
    const result = Array.isArray(data) ? data[0] : data;

    if (!result) {
      throw new Error('설정 업데이트에 실패했습니다');
    }

    console.log('✅ 사용자 챗봇 설정 업데이트 완료');
    return {
      id: result.id,
      user_id: result.user_id,
      daily_usage_count: result.daily_usage_count || 0,
      daily_limit: result.daily_limit || 50,
      last_reset_at: result.last_reset_at,
      created_at: result.created_at,
      updated_at: result.updated_at,
    };
  } catch (error) {
    console.error('❌ 사용자 챗봇 설정 업데이트 실패:', error);
    throw error;
  }
}

/**
 * 사용량 증가 (Clerk User ID 사용)
 */
export async function incrementUserChatbotUsage(
  clerkUserId: string,
): Promise<UsageIncrementResult> {
  try {
    const { data, error } = await supabase.rpc('increment_user_chatbot_usage', {
      p_clerk_user_id: clerkUserId,
    });

    if (error) throw error;

    // Postgres 함수가 반환하는 배열에서 첫 번째 결과 추출
    const result = Array.isArray(data) ? data[0] : data;

    return {
      allowed: result.allowed,
      usage_count: result.usage_count,
      daily_limit: result.daily_limit,
    };
  } catch (error) {
    console.error('❌ 사용량 증가 실패:', error);
    throw error;
  }
}

/**
 * 사용자 Few-Shot 예시 추가 (Clerk User ID 사용)
 */
export async function addUserFewShot(
  clerkUserId: string,
  fewShot: {
    input: string;
    output: string;
    category?: string;
    title?: string;
    tags?: string[];
  },
): Promise<UserFewShot> {
  try {
    const { data, error } = await supabase.rpc(
      'add_user_few_shot_by_clerk_id',
      {
        p_clerk_user_id: clerkUserId,
        p_input: fewShot.input,
        p_output: fewShot.output,
        p_category: fewShot.category || null,
        p_title: fewShot.title || null,
        p_tags: fewShot.tags || null,
      },
    );

    if (error) throw error;

    // RPC 함수가 배열로 반환하므로 첫 번째 결과 추출
    const result = Array.isArray(data) ? data[0] : data;

    if (!result) {
      throw new Error('Few-Shot 예시 추가에 실패했습니다');
    }

    console.log('✅ Few-Shot 예시 추가 완료');
    return {
      id: result.id,
      user_id: result.user_id,
      input: result.input,
      output: result.output,
      category: result.category,
      title: result.title,
      tags: result.tags,
      created_at: result.created_at,
      updated_at: result.updated_at,
    };
  } catch (error) {
    console.error('❌ Few-Shot 예시 추가 실패:', error);
    throw error;
  }
}

/**
 * 사용자 Few-Shot 예시 업데이트 (Clerk User ID 사용)
 */
export async function updateUserFewShots(
  clerkUserId: string,
  fewShots: Array<{
    id: string;
    input?: string;
    output?: string;
    category?: string | null;
    title?: string | null;
    tags?: string[] | null;
  }>,
): Promise<UserFewShot[]> {
  const updatedShots: UserFewShot[] = [];

  for (const shot of fewShots) {
    const { data, error } = await supabase.rpc('update_user_few_shot', {
      p_clerk_user_id: clerkUserId,
      p_few_shot_id: shot.id,
      p_input: shot.input ?? null,
      p_output: shot.output ?? null,
      p_category: shot.category ?? null,
      p_title: shot.title ?? null,
      p_tags: shot.tags ?? null,
    });

    if (error) throw error;

    const result = Array.isArray(data) ? data[0] : data;

    if (result) {
      updatedShots.push({
        id: result.id,
        user_id: result.user_id,
        input: result.input,
        output: result.output,
        category: result.category,
        title: result.title,
        tags: result.tags,
        created_at: result.created_at,
        updated_at: result.updated_at,
      });
    }
  }

  return updatedShots;
}

/**
 * 사용자 Few-Shot 예시 삭제 (Clerk User ID 사용)
 */
export async function deleteUserFewShot({
  clerkUserId,
  fewShotId,
}: DeleteFewShotParams): Promise<boolean> {
  const { data, error } = await supabase.rpc('delete_user_few_shot', {
    p_clerk_user_id: clerkUserId,
    p_few_shot_id: fewShotId,
  });

  if (error) throw error;

  return Array.isArray(data) ? Boolean(data[0]) : Boolean(data);
}

/**
 * 사용자 설정 초기화 (개발/테스트용) (Clerk User ID 사용)
 */
export async function resetUserChatbotConfig(
  clerkUserId: string,
): Promise<{ config: UserChatbotConfig; few_shots: UserFewShot[] }> {
  try {
    const userConfig = await upsertUserChatbotConfig(clerkUserId, {
      daily_usage_count: 0,
      daily_limit: 50,
    });

    const { data, error } = await supabase.rpc(
      'get_user_few_shots_by_clerk_id',
      {
        p_clerk_user_id: clerkUserId,
      },
    );
    if (error) throw error;
    const fewShotsData = Array.isArray(data) ? data : [];
    const mappedFewShots: UserFewShot[] = fewShotsData.map((shot) => ({
      id: shot.id,
      user_id: shot.user_id,
      input: shot.input,
      output: shot.output,
      category: shot.category,
      title: shot.title,
      tags: shot.tags,
      created_at: shot.created_at,
      updated_at: shot.updated_at,
    }));

    console.log('✅ 사용자 설정 초기화 완료');
    return { config: userConfig, few_shots: mappedFewShots };
  } catch (error) {
    console.error('❌ 사용자 설정 초기화 실패:', error);
    throw error;
  }
}

/**
 * 모든 사용자 사용량 초기화 (관리자용 - pg_cron 대신 수동 실행)
 */
export async function resetAllUserUsage(): Promise<number> {
  try {
    const { data, error } = await supabase.rpc('reset_user_chatbot_usage');

    if (error) throw error;

    console.log(`✅ 모든 사용자 사용량 초기화 완료: ${data}명`);
    return data || 0;
  } catch (error) {
    console.error('❌ 전체 사용량 초기화 실패:', error);
    throw error;
  }
}
