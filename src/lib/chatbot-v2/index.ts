/**
 * 챗봇 V2 메인 엔트리 포인트
 * 모든 챗봇 V2 기능을 하나의 인터페이스로 제공
 */

// 타입 정의
export * from './types';

// 로더들
export * from './loaders/file-prompt-loader';
export * from './loaders/db-example-loader';
export * from './loaders/prompt-assembler';

// 제공자들
export * from './providers/base-provider';
export * from './providers/gemini-provider';
export * from './providers/openai-provider';
export * from './providers/provider-manager';

// 메인 챗봇 클래스
import { assembleFullPrompt } from './loaders/prompt-assembler';
import { generateAIResponse, getProviderManager } from './providers/provider-manager';
import { chatbotV2Storage as _chatbotV2Storage } from './storage';
import type { ChatbotRequest, ChatbotResponse, ChatMessage } from './types';

/**
 * 챗봇 V2 메인 클래스
 */
export class ChatbotV2 {
  private static instance: ChatbotV2;
  
  private constructor() {
    // 싱글톤 패턴
  }
  
  /**
   * 싱글톤 인스턴스 가져오기
   */
  static getInstance(): ChatbotV2 {
    if (!ChatbotV2.instance) {
      ChatbotV2.instance = new ChatbotV2();
    }
    return ChatbotV2.instance;
  }
  
  /**
   * 챗봇 응답 생성 (메인 메서드)
   */
  async generateResponse(request: ChatbotRequest): Promise<ChatbotResponse> {
    const startTime = Date.now();
    
    try {
      console.log(`💬 챗봇 V2 요청 처리 시작: ${request.user_id}`);
      console.log(`📝 요청 메시지: "${request.message.substring(0, 100)}${request.message.length > 100 ? '...' : ''}"`);
      
      // 시스템 설정 확인
      if (request.systemConfig) {
        console.log('📋 전달받은 시스템 설정:', {
          system_prompt_length: request.systemConfig.system_prompt?.length || 0,
          has_medical_criteria: !!request.systemConfig.medical_criteria
        });
      }
      
      // Provider Manager 초기화 상태 확인
      console.log('🔧 Provider Manager 상태 확인...');
      const _manager = getProviderManager();
      console.log('✅ Provider Manager 인스턴스 획득 완료');
      
      // 1. 프롬프트 조합 (파일 + DB + 전달받은 설정 + 전달받은 예시 + 병원 정보)
      const fullPrompt = await assembleFullPrompt(
        request.user_id, 
        request.systemConfig, 
        request.user_examples,
        request.hospitalProfile
      );
      
      // 2. 대화 히스토리 변환
      const conversationHistory = this.convertConversationHistory(request.conversation_history || []);
      
      // 2.5. 사용자 제공자 설정 가져오기
      let userProviderConfig: { primary_provider?: 'gemini' | 'openai'; fallback_enabled?: boolean } | undefined = undefined;
      
      // provider_settings가 있으면 사용
      if (request.provider_settings) {
        userProviderConfig = request.provider_settings;
        console.log('📋 요청에 포함된 제공자 설정:', userProviderConfig);
      } 
      // provider_preference가 있으면 사용 (하위 호환성)
      else if (request.provider_preference) {
        userProviderConfig = {
          primary_provider: request.provider_preference as 'gemini' | 'openai',
          fallback_enabled: true // 기본값으로 활성화
        };
        console.log('📋 요청에 포함된 제공자 우선순위:', userProviderConfig);
      }
      
      // 3. AI 응답 생성 (자동 전환)
      const aiResponse = await generateAIResponse(
        fullPrompt,
        request.message,
        conversationHistory,
        userProviderConfig
      );
      
      // 4. 응답 메시지 생성
      const responseMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: aiResponse.content,
        timestamp: new Date(),
        metadata: {
          provider: aiResponse.provider,
          tokens: aiResponse.usage.total_tokens,
          processing_time: Date.now() - startTime
        }
      };
      
      // 5. 최종 응답 구성
      const response: ChatbotResponse = {
        message: responseMessage,
        provider_used: aiResponse.provider,
        usage: {
          prompt_tokens: aiResponse.usage.prompt_tokens,
          completion_tokens: aiResponse.usage.completion_tokens,
          total_tokens: aiResponse.usage.total_tokens,
          processing_time: Date.now() - startTime
        }
      };
      
      console.log(`✅ 챗봇 V2 응답 완료: ${response.provider_used}, ${response.usage.processing_time}ms`);
      return response;
      
    } catch (error: any) {
      console.error('❌ 챗봇 V2 응답 생성 실패:', error);
      
      // 에러 응답 생성
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        timestamp: new Date(),
        metadata: {
          provider: 'error',
          tokens: 0,
          processing_time: Date.now() - startTime
        }
      };
      
      return {
        message: errorMessage,
        provider_used: 'error',
        usage: {
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0,
          processing_time: Date.now() - startTime
        },
        error: error.message
      };
    }
  }
  
  /**
   * 특정 제공자로 응답 생성
   */
  async generateResponseWithProvider(
    request: ChatbotRequest & { provider: string }
  ): Promise<ChatbotResponse> {
    const startTime = Date.now();
    
    try {
      console.log(`💬 챗봇 V2 요청 처리 (${request.provider}): ${request.user_id}`);
      
      // 1. 프롬프트 조합 (전달받은 예시 + 병원 정보 포함)
      const fullPrompt = await assembleFullPrompt(
        request.user_id, 
        request.systemConfig, 
        request.user_examples,
        request.hospitalProfile
      );
      
      // 2. 대화 히스토리 변환
      const conversationHistory = this.convertConversationHistory(request.conversation_history || []);
      
      // 3. 특정 제공자로 AI 응답 생성
      const manager = getProviderManager();
      const aiResponse = await manager.generateWithProvider(
        request.provider,
        fullPrompt,
        request.message,
        conversationHistory
      );
      
      // 4. 응답 처리 (동일)
      const responseMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: aiResponse.content,
        timestamp: new Date(),
        metadata: {
          provider: aiResponse.provider,
          tokens: aiResponse.usage.total_tokens,
          processing_time: Date.now() - startTime
        }
      };
      
      return {
        message: responseMessage,
        provider_used: aiResponse.provider,
        usage: {
          prompt_tokens: aiResponse.usage.prompt_tokens,
          completion_tokens: aiResponse.usage.completion_tokens,
          total_tokens: aiResponse.usage.total_tokens,
          processing_time: Date.now() - startTime
        }
      };
      
    } catch (error: any) {
      console.error(`❌ 챗봇 V2 응답 생성 실패 (${request.provider}):`, error);
      throw error;
    }
  }
  
  /**
   * 시스템 상태 확인
   */
  async getSystemStatus(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    providers: Record<string, boolean>;
    message: string;
  }> {
    try {
      const manager = getProviderManager();
      const providerHealth = await manager.healthCheck();
      const _stats = manager.getProviderStats();
      
      const healthyProviders = Object.values(providerHealth).filter(Boolean).length;
      const totalProviders = Object.keys(providerHealth).length;
      
      let status: 'healthy' | 'degraded' | 'unhealthy';
      let message: string;
      
      if (healthyProviders === totalProviders) {
        status = 'healthy';
        message = '모든 AI 제공자가 정상 작동 중입니다';
      } else if (healthyProviders > 0) {
        status = 'degraded';
        message = `${healthyProviders}/${totalProviders} 제공자가 사용 가능합니다`;
      } else {
        status = 'unhealthy';
        message = '사용 가능한 AI 제공자가 없습니다';
      }
      
      return {
        status,
        providers: providerHealth,
        message
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        providers: {},
        message: `시스템 상태 확인 실패: ${error}`
      };
    }
  }
  
  /**
   * 제공자 통계
   */
  getProviderStats() {
    const manager = getProviderManager();
    return manager.getProviderStats();
  }
  
  /**
   * 대화 히스토리 형식 변환
   */
  private convertConversationHistory(
    history: ChatMessage[]
  ): Array<{ role: 'user' | 'assistant'; content: string }> {
    return history
      .filter(msg => msg.role === 'user' || msg.role === 'assistant')
      .map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));
  }
}

/**
 * 편의 함수들
 */

/**
 * 챗봇 V2 인스턴스 가져오기
 */
export function getChatbotV2(): ChatbotV2 {
  return ChatbotV2.getInstance();
}

/**
 * 간단한 챗봇 응답 생성
 */
export async function generateChatbotResponse(
  userId: string,
  message: string,
  conversationHistory?: ChatMessage[]
): Promise<ChatbotResponse> {
  const chatbot = getChatbotV2();
  return chatbot.generateResponse({
    user_id: userId,
    message,
    conversation_history: conversationHistory
  });
}

/**
 * 챗봇 V2 초기화
 */
export async function initializeChatbotV2(): Promise<void> {
  try {
    console.log('🚀 챗봇 V2 초기화 시작...');
    
    const manager = getProviderManager();
    await manager.initialize();
    
    console.log('✅ 챗봇 V2 초기화 완료');
  } catch (error) {
    console.error('❌ 챗봇 V2 초기화 실패:', error);
    throw error;
  }
}