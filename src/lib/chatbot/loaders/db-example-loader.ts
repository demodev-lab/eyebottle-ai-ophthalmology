/**
 * 데이터베이스 예시 로더
 * Supabase에서 사용자별 Few-shot 예시와 시스템 설정을 로드
 */

import { createClient } from '@/utils/supabase/server';
import type {
  ChatbotSystemConfig,
  ChatbotUserExample,
  ChatbotProvider,
} from '../types';

/**
 * 활성 시스템 설정 가져오기
 */
export async function getActiveSystemConfig(): Promise<ChatbotSystemConfig | null> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_system_config')
      .select('*')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('❌ 시스템 설정 조회 실패:', error);
      // DB 에러 시 기본 설정 반환
      return getDefaultSystemConfig();
    }

    if (!data) {
      console.log('⚠️ 활성 시스템 설정이 없습니다. 기본 설정 사용');
      // 활성 설정이 없으면 기본 설정 반환
      return getDefaultSystemConfig();
    }

    console.log(`✅ 시스템 설정 로드: ${data.name}`);
    return data as ChatbotSystemConfig;
  } catch (error) {
    console.error('❌ 시스템 설정 조회 중 오류:', error);
    // 예외 발생 시 기본 설정 반환
    return getDefaultSystemConfig();
  }
}

/**
 * 사용자별 Few-shot 예시 가져오기
 */
export async function getUserExamples(
  userId: string,
): Promise<ChatbotUserExample[]> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_user_examples')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('order_index', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ 사용자 예시 조회 실패:', error);
      return [];
    }

    console.log(`✅ 사용자 예시 로드: ${data?.length || 0}개 (${userId})`);
    return (data || []) as ChatbotUserExample[];
  } catch (error) {
    console.error('❌ 사용자 예시 조회 중 오류:', error);
    return [];
  }
}

/**
 * 카테고리별 사용자 예시 가져오기
 */
export async function getUserExamplesByCategory(
  userId: string,
  category: string,
): Promise<ChatbotUserExample[]> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_user_examples')
      .select('*')
      .eq('user_id', userId)
      .eq('category', category)
      .eq('is_active', true)
      .order('order_index', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ 카테고리별 사용자 예시 조회 실패:', error);
      return [];
    }

    return (data || []) as ChatbotUserExample[];
  } catch (error) {
    console.error('❌ 카테고리별 사용자 예시 조회 중 오류:', error);
    return [];
  }
}

/**
 * 활성 AI 제공자 목록 가져오기 (우선순위 순)
 */
export async function getActiveProviders(): Promise<ChatbotProvider[]> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_providers')
      .select('*')
      .eq('is_active', true)
      .order('priority', { ascending: true });

    if (error) {
      console.error('❌ 제공자 목록 조회 실패:', error);
      // DB 에러 시 기본 제공자 반환
      return getDefaultProviders();
    }

    if (!data || data.length === 0) {
      console.log('⚠️ 활성 AI 제공자가 없습니다. 기본 제공자 사용');
      // 활성 제공자가 없으면 기본 제공자 반환
      return getDefaultProviders();
    }

    console.log(`✅ 활성 제공자 로드: ${data?.length || 0}개`);
    return (data || []) as ChatbotProvider[];
  } catch (error) {
    console.error('❌ 제공자 목록 조회 중 오류:', error);
    // 예외 발생 시 기본 제공자 반환
    return getDefaultProviders();
  }
}

/**
 * 기본 시스템 설정
 */
export function getDefaultSystemConfig(): ChatbotSystemConfig {
  const defaultConfig: ChatbotSystemConfig = {
    id: 'default-system-config',
    name: '기본 시스템 설정',
    description: 'DB 테이블 없이 사용하는 기본 설정',
    system_prompt_path: 'docs/chatbot-prompts/system-prompts/main-prompt.md',
    medical_criteria_paths: [
      'disability.md',
      'driving-license.md',
      'injury-diagnosis.md',
      'military-service.md',
    ],
    is_active: true,
    created_by: 'system',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  console.log('📋 기본 시스템 설정 생성');
  return defaultConfig;
}

/**
 * 기본 AI 제공자 설정
 */
export function getDefaultProviders(): ChatbotProvider[] {
  const defaultProviders: ChatbotProvider[] = [];

  // Gemini API 키가 있으면 추가
  if (process.env.GEMINI_API_KEY) {
    defaultProviders.push({
      id: 'default-gemini',
      provider_name: 'gemini',
      model_name: 'gemini-2.5-flash-lite',
      api_key_env: 'GEMINI_API_KEY',
      api_key: process.env.GEMINI_API_KEY,
      priority: 1,
      is_active: true,
      max_tokens: 8192,
      temperature: 0.7,
      timeout_ms: 30000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  // OpenAI API 키가 있으면 추가
  if (process.env.OPENAI_API_KEY) {
    defaultProviders.push({
      id: 'default-openai',
      provider_name: 'openai',
      model_name: 'gpt-4o-mini',
      api_key_env: 'OPENAI_API_KEY',
      api_key: process.env.OPENAI_API_KEY,
      priority: 2,
      is_active: true,
      max_tokens: 4096,
      temperature: 0.7,
      timeout_ms: 30000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  console.log(`📋 기본 제공자 생성: ${defaultProviders.length}개`);
  return defaultProviders;
}

/**
 * 특정 제공자 설정 가져오기
 */
export async function getProviderConfig(
  providerName: string,
): Promise<ChatbotProvider | null> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_providers')
      .select('*')
      .eq('provider_name', providerName)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.error(`❌ ${providerName} 제공자 설정 조회 실패:`, error);
      return null;
    }

    return data as ChatbotProvider | null;
  } catch (error) {
    console.error(`❌ ${providerName} 제공자 설정 조회 중 오류:`, error);
    return null;
  }
}

/**
 * 사용자 예시 추가
 */
export async function addUserExample(
  userId: string,
  category: string,
  inputExample: string,
  outputExample: string,
  orderIndex?: number,
): Promise<ChatbotUserExample | null> {
  try {
    const supabase = (await createClient()) as any;

    // 순서 지정이 없으면 마지막 순서로 설정
    if (orderIndex === undefined) {
      const { data: lastExample } = await supabase
        .from('chatbot_user_examples')
        .select('order_index')
        .eq('user_id', userId)
        .eq('category', category)
        .order('order_index', { ascending: false })
        .limit(1)
        .maybeSingle();

      orderIndex = (lastExample?.order_index || 0) + 1;
    }

    const { data, error } = await supabase
      .from('chatbot_user_examples')
      .insert({
        user_id: userId,
        category,
        input_example: inputExample,
        output_example: outputExample,
        order_index: orderIndex,
      })
      .select()
      .single();

    if (error) {
      console.error('❌ 사용자 예시 추가 실패:', error);
      return null;
    }

    console.log(`✅ 사용자 예시 추가 성공: ${category}`);
    return data as ChatbotUserExample;
  } catch (error) {
    console.error('❌ 사용자 예시 추가 중 오류:', error);
    return null;
  }
}

/**
 * 사용자 예시 업데이트
 */
export async function updateUserExample(
  exampleId: string,
  updates: Partial<
    Pick<
      ChatbotUserExample,
      | 'input_example'
      | 'output_example'
      | 'category'
      | 'order_index'
      | 'is_active'
    >
  >,
): Promise<boolean> {
  try {
    const supabase = (await createClient()) as any;

    const { error } = await supabase
      .from('chatbot_user_examples')
      .update(updates)
      .eq('id', exampleId);

    if (error) {
      console.error('❌ 사용자 예시 업데이트 실패:', error);
      return false;
    }

    console.log(`✅ 사용자 예시 업데이트 성공: ${exampleId}`);
    return true;
  } catch (error) {
    console.error('❌ 사용자 예시 업데이트 중 오류:', error);
    return false;
  }
}

/**
 * 사용자 예시 삭제
 */
export async function deleteUserExample(exampleId: string): Promise<boolean> {
  try {
    const supabase = (await createClient()) as any;

    const { error } = await supabase
      .from('chatbot_user_examples')
      .delete()
      .eq('id', exampleId);

    if (error) {
      console.error('❌ 사용자 예시 삭제 실패:', error);
      return false;
    }

    console.log(`✅ 사용자 예시 삭제 성공: ${exampleId}`);
    return true;
  } catch (error) {
    console.error('❌ 사용자 예시 삭제 중 오류:', error);
    return false;
  }
}

/**
 * 사용자의 카테고리 목록 가져오기
 */
export async function getUserCategories(userId: string): Promise<string[]> {
  try {
    const supabase = (await createClient()) as any;

    const { data, error } = await supabase
      .from('chatbot_user_examples')
      .select('category')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (error) {
      console.error('❌ 사용자 카테고리 조회 실패:', error);
      return [];
    }

    // 중복 제거
    const categories = [...new Set((data || []).map((item: any) => item.category))] as string[];
    return categories;
  } catch (error) {
    console.error('❌ 사용자 카테고리 조회 중 오류:', error);
    return [];
  }
}
