/**
 * 서버사이드 전용 Chatbot 설정
 * 환경변수 기반으로 작동
 */

import type { ChatbotProvider } from '../types';

/**
 * 환경변수에서 AI Provider 설정 가져오기
 * @param providerConfig - 선택적 제공자 설정 (primary_provider, fallback_enabled)
 */
export function getServerProviderConfigs(providerConfig?: {
  primary_provider?: 'gemini' | 'openai';
  fallback_enabled?: boolean;
}): ChatbotProvider[] {
  const configs: ChatbotProvider[] = [];

  // 기본값: Gemini가 주 제공자
  let geminiPriority = 1;
  let openaiPriority = 2;

  // providerConfig가 제공되면 우선순위 조정
  if (providerConfig?.primary_provider === 'openai') {
    console.log('🔄 OpenAI를 주 제공자로 설정');
    geminiPriority = 2;
    openaiPriority = 1;
  } else if (providerConfig?.primary_provider === 'gemini') {
    console.log('🔄 Gemini를 주 제공자로 설정');
    // 기본값 유지
  }

  // Gemini Provider 설정
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    configs.push({
      id: 'gemini-provider',
      provider_name: 'gemini',
      model_name: 'gemini-2.5-flash-lite',
      api_key: geminiKey,
      api_key_env: 'GEMINI_API_KEY',
      enabled: true,
      priority: geminiPriority,
      max_tokens: 2000,
      temperature: 0.7,
      timeout_ms: 30000,
      model: 'gemini-2.5-flash-lite',
    });
    console.log(`✅ Gemini provider 설정 로드됨 (우선순위: ${geminiPriority})`);
  } else {
    console.warn('⚠️ GEMINI_API_KEY 환경변수가 설정되지 않음');
  }

  // OpenAI Provider 설정
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const primaryModel = process.env.OPENAI_PRIMARY_MODEL || 'gpt-5-nano';
    const fallbackModel = process.env.OPENAI_FALLBACK_MODEL || 'gpt-4o-mini';

    configs.push({
      id: 'openai-provider',
      provider_name: 'openai',
      model_name: primaryModel,
      api_key: openaiKey,
      api_key_env: 'OPENAI_API_KEY',
      enabled: true,
      priority: openaiPriority,
      max_tokens: 2000,
      temperature: 0.7,
      timeout_ms: 30000,
      model: primaryModel,
      fallbackModel: fallbackModel,
    });
    console.log(
      `✅ OpenAI provider 설정 로드됨 (우선순위: ${openaiPriority}, Primary: ${primaryModel}, Fallback: ${fallbackModel})`,
    );
  } else {
    console.warn('⚠️ OPENAI_API_KEY 환경변수가 설정되지 않음');
  }

  // Note: 폴백은 항상 활성화되어 있으므로 이 로직은 실행되지 않음
  // 타입 호환성을 위해 코드는 유지
  if (providerConfig?.fallback_enabled === false) {
    console.log('⚠️ 폴백 비활성화 - 주 제공자만 사용');
    const primaryProviderName = providerConfig.primary_provider || 'gemini';
    const filteredConfigs = configs.filter(
      (c) => c.provider_name === primaryProviderName,
    );
    return filteredConfigs;
  }

  if (configs.length === 0) {
    console.error(
      '❌ 사용 가능한 AI Provider가 없습니다. 환경변수를 확인해주세요.',
    );
  }

  return configs;
}

/**
 * 시스템 프롬프트 기본값
 */
export function getDefaultSystemPrompt(): string {
  return `당신은 대한민국의 안과 전문의를 보조하는 AI입니다.
의료 문서 작성, 진단 보조, 의료 정보 제공을 전문으로 합니다.
항상 한국어로 답변하며, 의학적 정확성을 최우선으로 합니다.

중요 지침:
1. 모든 의료 정보는 참고용이며, 실제 진료는 전문의와 상담해야 한다고 명시
2. 환자 개인정보 보호 준수
3. 의학 용어는 한국어와 영어를 병기
4. 명확하고 이해하기 쉬운 설명 제공`;
}

/**
 * 의료 기준 정보 기본값
 */
export function getDefaultMedicalCriteria(): string {
  return `## 시력 장애 기준

### 장애진단 기준
- 6급: 좋은 눈 시력 0.3 이하
- 5급: 좋은 눈 시력 0.2 이하
- 4급: 좋은 눈 시력 0.1 이하
- 3급: 좋은 눈 시력 0.06 이하
- 2급: 좋은 눈 시력 0.04 이하
- 1급: 좋은 눈 시력 0.02 이하

### 병역판정 기준
- 4급: 교정시력 한 눈 0.6 이하
- 5급: 교정시력 양안 0.1 이하
- 6급: 실명 또는 이에 준하는 경우

### 운전면허 기준
- 1종: 양안 0.8 이상, 각 눈 0.5 이상
- 2종: 양안 0.8 이상 (한쪽 실명 시 다른 눈 0.6 이상)`;
}
