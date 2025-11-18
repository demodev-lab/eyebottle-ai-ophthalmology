/**
 * AI 제공자 관리자
 * 여러 AI 제공자 간 자동 전환 및 로드 밸런싱
 */

import { BaseAIProvider, ProviderUtils } from './base-provider';
import { GeminiProvider } from './gemini-provider';
import { OpenAIProvider } from './openai-provider';
import { getServerProviderConfigs } from '../config/server-config';
import type { ChatbotProvider, ProviderResponse, ProviderError } from '../types';

export class ProviderManager {
  private providers: Map<string, BaseAIProvider> = new Map();
  private providerConfigs: ChatbotProvider[] = [];
  private lastUsedProvider: string | null = null;
  
  constructor() {
    // 초기화는 별도 메서드에서 수행
  }
  
  /**
   * 제공자 초기화
   * @param userProviderConfig - 사용자가 설정한 제공자 설정
   */
  async initialize(userProviderConfig?: { 
    primary_provider?: 'gemini' | 'openai', 
    fallback_enabled?: boolean 
  }): Promise<void> {
    try {
      console.log('🔧 AI 제공자 초기화 시작...');
      
      // 사용자 설정이 있으면 로그
      if (userProviderConfig) {
        console.log('📋 사용자 제공자 설정:', userProviderConfig);
      }
      
      // 서버 환경변수에서 제공자 설정 가져오기 (사용자 설정 전달)
      this.providerConfigs = getServerProviderConfigs(userProviderConfig);
      
      if (this.providerConfigs.length === 0) {
        console.error('❌ 활성 AI 제공자가 설정되지 않았습니다');
        console.error('환경변수를 확인해주세요: GEMINI_API_KEY, OPENAI_API_KEY');
        return;
      }
      
      // 각 제공자 인스턴스 생성
      for (const config of this.providerConfigs) {
        try {
          console.log(`🔧 ${config.provider_name} 제공자 생성 시도...`);
          console.log(`📋 설정 정보:`, {
            provider: config.provider_name,
            model: config.model,
            enabled: config.enabled,
            apiKeySet: config.api_key ? '✅ 설정됨' : '❌ 없음'
          });
          
          const provider = this.createProvider(config);
          if (provider) {
            this.providers.set(config.provider_name, provider);
            console.log(`✅ ${config.provider_name} 제공자 초기화 완료`);
          } else {
            console.warn(`⚠️ ${config.provider_name} 제공자 생성 실패: provider 객체가 null`);
          }
        } catch (error) {
          console.error(`❌ ${config.provider_name} 제공자 초기화 실패:`, error);
          console.error(`📝 상세 오류:`, {
            message: error?.message,
            stack: error?.stack?.split('\n')[0],
            config: config.provider_name
          });
        }
      }
      
      if (this.providers.size === 0) {
        console.warn('⚠️ 사용 가능한 AI 제공자가 없습니다. 시스템이 제한된 기능으로 작동합니다.');
        // 초기화 실패 시에도 계속 진행하여 다른 부분이 작동할 수 있도록 함
      } else {
        console.log(`✅ AI 제공자 초기화 완료: ${this.providers.size}개 제공자`);
      }
    } catch (error) {
      console.error('❌ AI 제공자 초기화 실패:', error);
      throw error;
    }
  }
  
  /**
   * 제공자별 인스턴스 생성
   */
  private createProvider(config: ChatbotProvider): BaseAIProvider | null {
    try {
      // API 키는 이미 config에 포함되어 있음 (서버 설정에서 가져옴)
      const apiKey = config.api_key;
      
      if (!apiKey) {
        console.error(`❌ ${config.provider_name} API 키가 설정되지 않았습니다`);
        console.error(`환경변수를 확인해주세요: ${config.api_key_env}`);
        return null;
      }
      
      const providerConfig = {
        apiKey,
        model: config.model_name,
        maxTokens: config.max_tokens,
        temperature: config.temperature,
        timeout: config.timeout_ms
      };
      
      switch (config.provider_name) {
        case 'gemini':
          return new GeminiProvider(providerConfig);
        case 'openai':
          return new OpenAIProvider(providerConfig);
        default:
          console.error(`❌ 지원하지 않는 제공자: ${config.provider_name}`);
          return null;
      }
    } catch (error) {
      console.error(`❌ ${config.provider_name} 제공자 생성 실패:`, error);
      return null;
    }
  }
  
  /**
   * 우선순위에 따른 자동 전환으로 응답 생성
   * @param userProviderConfig - 사용자가 설정한 제공자 설정
   */
  async generateWithFallback(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    userProviderConfig?: { 
      primary_provider?: 'gemini' | 'openai', 
      fallback_enabled?: boolean 
    }
  ): Promise<ProviderResponse> {
    console.log('🚀 generateWithFallback 시작');
    console.log(`📝 요청 메시지: "${userMessage.substring(0, 50)}..."`);
    
    // 제공자가 초기화되지 않았거나 설정이 변경되었으면 재초기화
    if (this.providers.size === 0 || userProviderConfig) {
      console.log('🔧 제공자 초기화/재초기화 시작...');
      await this.initialize(userProviderConfig);
    }
    
    // 여전히 제공자가 없으면 에러 응답
    if (this.providers.size === 0) {
      console.error('❌ 초기화 후에도 제공자가 없음');
      console.error('📋 환경변수 상태:');
      console.error('  - GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ 설정됨' : '❌ 없음');
      console.error('  - OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ 설정됨' : '❌ 없음');
      throw new Error('AI 제공자가 설정되지 않았습니다. 환경변수를 확인해주세요.');
    }
    
    console.log(`📊 사용 가능한 제공자: ${Array.from(this.providers.keys()).join(', ')}`);
    console.log(`📋 설정된 제공자 수: ${this.providerConfigs.length}개`);
    this.providerConfigs.forEach(config => {
      console.log(`  - ${config.provider_name}: 우선순위 ${config.priority}, 활성 ${config.enabled ? '✅' : '❌'}`);
    });
    
    // 우선순위순으로 제공자 정렬
    const sortedConfigs = [...this.providerConfigs].sort((a, b) => a.priority - b.priority);
    
    console.log(`🎯 폴백 시스템 시작: ${sortedConfigs.length}개 제공자 확인`);
    console.log(`📊 제공자 순서:`, sortedConfigs.map(c => `${c.provider_name}(우선순위:${c.priority})`));
    
    let lastError: ProviderError | null = null;
    
    for (const config of sortedConfigs) {
      const provider = this.providers.get(config.provider_name);
      if (!provider) {
        console.log(`⏭️ ${config.provider_name} 제공자를 찾을 수 없어 다음 제공자로 이동`);
        continue;
      }
      
      try {
        console.log(`🎯 ${config.provider_name} 제공자로 요청 시도 (우선순위: ${config.priority})`);
        
        // 재시도 로직과 함께 요청
        const response = await ProviderUtils.withRetry(
          () => {
            console.log(`🔄 ${config.provider_name} generateResponse 호출 중...`);
            return provider.generateResponse(systemPrompt, userMessage, conversationHistory);
          },
          config.max_retries || 1,
          1000
        );
        
        this.lastUsedProvider = config.provider_name;
        console.log(`✅ ${config.provider_name} 제공자로 응답 생성 성공`);
        
        return response;
        
      } catch (error: any) {
        lastError = error;
        console.error(`❌ ${config.provider_name} 제공자 실패:`, error?.message || error);
        
        // 재시도 불가능한 에러면 다음 제공자로 즉시 이동
        if (error && typeof error === 'object' && error.retryable === false) {
          console.log(`⏭️ ${config.provider_name} 재시도 불가능한 오류로 다음 제공자로 이동`);
          continue;
        }
        
        // 마지막 제공자가 아니면 다음 제공자 시도
        if (config !== sortedConfigs[sortedConfigs.length - 1]) {
          console.log(`⏭️ ${config.provider_name} 실패, 다음 제공자로 이동`);
          continue;
        }
      }
    }
    
    // 모든 제공자 실패 - Mock 응답 제공
    console.warn('🔥 모든 제공자 실패, Mock 응답 생성');
    return this.createMockResponse(userMessage, lastError);
  }
  
  /**
   * 특정 제공자로 응답 생성
   */
  async generateWithProvider(
    providerName: string,
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): Promise<ProviderResponse> {
    // 제공자가 초기화되지 않았으면 초기화
    if (this.providers.size === 0) {
      await this.initialize();
    }
    
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`제공자를 찾을 수 없습니다: ${providerName}`);
    }
    
    // Provider 상태 확인
    console.log(`📋 Provider 상태 확인:`, {
      providerName,
      providerType: typeof provider,
      hasGenerateResponse: typeof provider.generateResponse === 'function',
      providerConstructor: provider.constructor.name
    });
    
    const config = this.providerConfigs.find(c => c.provider_name === providerName);
    if (!config) {
      throw new Error(`제공자 설정을 찾을 수 없습니다: ${providerName}`);
    }
    
    try {
      console.log(`🎯 ${providerName} 제공자로 직접 요청`);
      console.log(`📝 요청 파라미터:`, {
        systemPromptLength: systemPrompt?.length || 0,
        userMessageLength: userMessage?.length || 0,
        historyLength: conversationHistory?.length || 0
      });
      
      // generateResponse가 함수인지 확인
      if (typeof provider.generateResponse !== 'function') {
        throw new Error(`Provider ${providerName}에 generateResponse 메서드가 없습니다`);
      }
      
      // 재시도 로직과 함께 요청
      const maxRetries = config.max_retries || 1;
      console.log(`📝 재시도 설정: max_retries=${maxRetries}`);
      
      const response = await ProviderUtils.withRetry(
        async () => {
          console.log(`🔄 ${providerName} generateResponse 호출 시작`);
          const result = await provider.generateResponse(systemPrompt, userMessage, conversationHistory);
          console.log(`✅ ${providerName} generateResponse 호출 완료`);
          return result;
        },
        maxRetries,
        1000
      );
      
      this.lastUsedProvider = providerName;
      console.log(`✅ ${providerName} 제공자로 응답 생성 성공`);
      
      return response;
      
    } catch (error: any) {
      console.error(`❌ ${providerName} 제공자 실패:`, error);
      console.error(`📝 에러 상세:`, {
        message: error?.message,
        stack: error?.stack?.split('\n').slice(0, 3),
        name: error?.name
      });
      throw error;
    }
  }
  
  /**
   * 모든 제공자 상태 확인
   */
  async healthCheck(): Promise<Record<string, boolean>> {
    // 초기화가 완료될 때까지 대기
    if (initializationPromise) {
      await initializationPromise;
    }

    const results: Record<string, boolean> = {};

    for (const [name, provider] of this.providers) {
      try {
        results[name] = await provider.healthCheck();
      } catch (err) {
        console.error(`❌ ${name} healthCheck 오류:`, err);
        results[name] = false;
      }
    }

    return results;
  }
  
  /**
   * 제공자 통계 정보
   */
  getProviderStats(): {
    total_providers: number;
    active_providers: string[];
    last_used_provider: string | null;
    configurations: Array<{
      name: string;
      priority: number;
      model: string;
      status: 'available' | 'unavailable';
    }>;
  } {
    return {
      total_providers: this.providerConfigs.length,
      active_providers: Array.from(this.providers.keys()),
      last_used_provider: this.lastUsedProvider,
      configurations: this.providerConfigs.map(config => ({
        name: config.provider_name,
        priority: config.priority,
        model: config.model_name,
        status: this.providers.has(config.provider_name) ? 'available' : 'unavailable'
      }))
    };
  }
  
  /**
   * 제공자 설정 새로고침
   */
  async refreshProviders(): Promise<void> {
    console.log('🔄 AI 제공자 설정 새로고침...');
    
    // 기존 제공자 정리
    this.providers.clear();
    this.providerConfigs = [];
    this.lastUsedProvider = null;
    
    // 다시 초기화
    await this.initialize();
  }
  
  /**
   * 최적 제공자 선택 (로드 밸런싱, 향후 구현)
   */
  private selectOptimalProvider(): string | null {
    // 현재는 우선순위 기반으로만 선택
    // 향후 응답 시간, 성공률 등을 고려한 로드 밸런싱 구현 가능
    const sortedConfigs = [...this.providerConfigs].sort((a, b) => a.priority - b.priority);
    return sortedConfigs[0]?.provider_name || null;
  }
  
  /**
   * 모든 제공자 실패 시 Mock 응답 생성
   */
  private createMockResponse(userMessage: string, _lastError?: any): ProviderResponse {
    console.log('🎭 Mock 응답 생성 중...');
    
    // Mock 응답 내용 생성
    const mockContent = `안녕하세요! 아이보틀 AI 의료 보조 시스템입니다.

현재 **시연 모드**로 작동 중입니다. 

📝 **귀하의 메시지**: "${userMessage}"

🔧 **시스템 상태**:
- API 제공자: 일시적으로 사용 불가
- 폴백 모드: 활성
- 기능: 제한된 시연 모드

💡 **안내**:
이는 실제 AI 응답이 아닌 시연용 Mock 응답입니다. 
실제 운영 환경에서는 Google Gemini 또는 OpenAI GPT 모델이 의료 전문 응답을 제공합니다.

🏥 **의료 문서 작성 기능**:
- 검진 결과서 작성
- 진료 차트 생성  
- 의료 진단서 작성
- 환자 안내문 생성

⚠️ **주의사항**: 
실제 의료 진료나 진단을 위해서는 반드시 전문의와 상담하시기 바랍니다.

---
🔧 **기술적 정보**: Mock 모드 - 실제 API 연결 없음`;

    // Mock 사용량 정보 생성
    const mockUsage = {
      prompt_tokens: Math.floor(userMessage.length / 4),
      completion_tokens: Math.floor(mockContent.length / 4),
      total_tokens: 0
    };
    mockUsage.total_tokens = mockUsage.prompt_tokens + mockUsage.completion_tokens;

    console.log(`🎭 Mock 응답 생성 완료: ${mockContent.length}자, ${mockUsage.total_tokens} 토큰`);
    
    return {
      content: mockContent,
      usage: mockUsage,
      model: 'mock-fallback-v1.0',
      provider: 'mock-fallback'
    };
  }
}

// 싱글톤 인스턴스
let providerManagerInstance: ProviderManager | null = null;
let initializationPromise: Promise<void> | null = null;

/**
 * 제공자 관리자 싱글톤 인스턴스 가져오기
 */
export function getProviderManager(): ProviderManager {
  if (!providerManagerInstance) {
    providerManagerInstance = new ProviderManager();
    // 즉시 초기화 시작 (비동기)
    if (!initializationPromise) {
      initializationPromise = providerManagerInstance.initialize().catch(err => {
        console.error('❌ ProviderManager 초기화 실패:', err);
      });
    }
  }
  return providerManagerInstance;
}

/**
 * 간단한 래퍼 함수들
 */
export async function generateAIResponse(
  systemPrompt: string,
  userMessage: string,
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>,
  userProviderConfig?: { 
    primary_provider?: 'gemini' | 'openai', 
    fallback_enabled?: boolean 
  }
): Promise<ProviderResponse> {
  const manager = getProviderManager();
  return manager.generateWithFallback(systemPrompt, userMessage, conversationHistory, userProviderConfig);
}

export async function generateWithSpecificProvider(
  providerName: string,
  systemPrompt: string,
  userMessage: string,
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<ProviderResponse> {
  const manager = getProviderManager();
  return manager.generateWithProvider(providerName, systemPrompt, userMessage, conversationHistory);
}