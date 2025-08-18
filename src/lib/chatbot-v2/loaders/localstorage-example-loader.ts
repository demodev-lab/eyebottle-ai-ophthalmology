/**
 * localStorage 기반 예시 로더
 * DB 대신 localStorage에서 시스템 설정과 사용자 예시를 가져옴
 */

import { chatbotV2Storage } from '../storage';
import type { ChatbotUserExample, SystemConfig, ChatbotProvider } from '../types';

/**
 * 활성 시스템 설정 가져오기 (localStorage 기반)
 */
export async function getActiveSystemConfig(): Promise<SystemConfig | null> {
  try {
    console.log('🔧 localStorage에서 시스템 설정 로드 중...');
    
    // 단순하게 기본 설정 반환 (localStorage 복잡성 제거)
    const defaultConfig = createDefaultSystemConfig();
    
    console.log('✅ 시스템 설정 로드 완료:', defaultConfig.name);
    return defaultConfig;
    
  } catch (error) {
    console.error('❌ 시스템 설정 로드 실패:', error);
    return null;
  }
}

/**
 * 사용자 예시 가져오기 (localStorage 기반)
 */
export async function getUserExamples(userId: string): Promise<ChatbotUserExample[]> {
  try {
    console.log(`🔧 localStorage에서 사용자 예시 로드 중: ${userId}`);
    
    // 활성화된 예시만 가져오도록 변경
    const examples = chatbotV2Storage.examples.getActiveExamples(userId);
    if (!examples || examples.length === 0) {
      console.log('📝 활성화된 사용자 예시 없음');
      return [];
    }
    
    // ChatbotV2UserExample을 ChatbotUserExample로 변환
    const convertedExamples: ChatbotUserExample[] = examples.map(example => ({
      id: example.id,
      user_id: example.user_id,
      category: example.category,
      input_example: example.input_example,
      output_example: example.output_example,
      is_active: example.is_active,
      order_index: example.order_index,
      created_at: example.created_at,
      updated_at: example.updated_at
    }));
    
    console.log(`✅ 활성화된 사용자 예시 로드 완료: ${convertedExamples.length}개`);
    return convertedExamples;
    
  } catch (error) {
    console.error('❌ 사용자 예시 로드 실패:', error);
    return [];
  }
}

/**
 * 카테고리별 사용자 예시 가져오기 (localStorage 기반)
 */
export async function getUserExamplesByCategory(
  userId: string, 
  category: string
): Promise<ChatbotUserExample[]> {
  try {
    console.log(`🔧 localStorage에서 카테고리별 예시 로드 중: ${userId}, ${category}`);
    
    const allExamples = await getUserExamples(userId);
    const categoryExamples = allExamples.filter(example => 
      example.category === category || (category === 'general' && !example.category)
    );
    
    console.log(`✅ 카테고리별 예시 로드 완료: ${categoryExamples.length}개 (${category})`);
    return categoryExamples;
    
  } catch (error) {
    console.error(`❌ 카테고리별 예시 로드 실패 (${category}):`, error);
    return [];
  }
}

/**
 * 기본 시스템 설정 생성 (없을 때)
 */
export function createDefaultSystemConfig(): SystemConfig {
  return {
    id: 'default-config',
    name: '기본 설정',
    description: '기본 시스템 설정',
    system_prompt_path: 'default-system-prompt.md',
    medical_criteria_paths: ['medical-safety.md'],
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  };
}

/**
 * 활성 AI 제공자 설정 가져오기 (localStorage 기반)
 */
export async function getActiveProviders(): Promise<ChatbotProvider[]> {
  try {
    console.log('🔧 localStorage에서 AI 제공자 설정 로드 중...');
    
    // Next.js 권장 방식: process.env를 통한 환경변수 접근
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const openaiPrimaryModel = process.env.OPENAI_PRIMARY_MODEL || 'gpt-5-nano';
    const openaiFallbackModel = process.env.OPENAI_FALLBACK_MODEL || 'gpt-4o-mini';
    
    console.log('🔍 환경변수 검증:');
    console.log('  - GEMINI_API_KEY:', geminiApiKey ? `✅ 설정됨 (${geminiApiKey.length}자)` : '❌ 없음');
    console.log('  - OPENAI_API_KEY:', openaiApiKey ? `✅ 설정됨 (${openaiApiKey.length}자)` : '❌ 없음');
    console.log('  - OPENAI_PRIMARY_MODEL:', openaiPrimaryModel);
    console.log('  - OPENAI_FALLBACK_MODEL:', openaiFallbackModel);
    
    // 기본 제공자 설정들
    const providers: ChatbotProvider[] = [
      {
        id: 'gemini-provider-1',
        provider_name: 'gemini',
        model_name: 'gemini-2.0-flash',
        api_key_env: 'GEMINI_API_KEY',
        api_key: geminiApiKey || '', // 환경변수에서 가져옴
        max_tokens: 8192,
        temperature: 0.7,
        timeout_ms: 30000,
        max_retries: 2,
        priority: 1, // Gemini가 Primary Provider (우선순위 1)
        is_active: !!geminiApiKey, // API 키가 있을 때만 활성화
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'openai-provider-1',
        provider_name: 'openai',
        model_name: openaiPrimaryModel, // 환경변수에서 가져옴 (기본값: gpt-5-nano)
        api_key_env: 'OPENAI_API_KEY',
        api_key: openaiApiKey || '', // 환경변수에서 가져옴
        max_tokens: 8192,
        temperature: 0.7,
        timeout_ms: 30000,
        max_retries: 2,
        priority: 2, // OpenAI가 Fallback Provider (우선순위 2)
        is_active: !!openaiApiKey && openaiApiKey.length > 10, // API 키가 있고 충분한 길이일 때만 활성화
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    
    // 활성화된 제공자만 반환
    const activeProviders = providers.filter(provider => provider.is_active);
    
    console.log(`📊 제공자 활성화 상태:`);
    providers.forEach(provider => {
      console.log(`  - ${provider.provider_name}: ${provider.is_active ? '✅ 활성' : '❌ 비활성'} (우선순위: ${provider.priority})`);
    });
    
    console.log(`✅ AI 제공자 설정 로드 완료: ${activeProviders.length}개 활성`);
    
    if (activeProviders.length === 0) {
      console.warn('⚠️ 활성화된 AI 제공자가 없습니다! 환경변수를 확인해주세요.');
    }
    
    return activeProviders;
    
  } catch (error) {
    console.error('❌ AI 제공자 설정 로드 실패:', error);
    return [];
  }
}

/**
 * 비상용 시스템 설정 확인 및 생성
 */
export async function ensureSystemConfig(): Promise<SystemConfig> {
  try {
    let config = await getActiveSystemConfig();
    
    if (!config) {
      console.log('🆕 기본 시스템 설정 생성 중...');
      config = createDefaultSystemConfig();
      // localStorage에 저장하지 않고 메모리에서만 사용
      console.log('✅ 기본 시스템 설정 생성 완료');
    }
    
    return config;
    
  } catch (error) {
    console.error('❌ 시스템 설정 확인/생성 실패:', error);
    // 에러가 발생해도 기본 설정 반환
    return createDefaultSystemConfig();
  }
}