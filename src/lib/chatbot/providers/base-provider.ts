/**
 * AI 제공자 기본 인터페이스
 * 모든 AI 제공자가 구현해야 하는 공통 인터페이스
 */

import type { ChatbotProvider, ProviderResponse, ProviderError } from '../types';

export interface AIProviderConfig {
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
  timeout: number;
}

export abstract class BaseAIProvider {
  protected config: AIProviderConfig;
  protected providerName: string;
  
  constructor(config: AIProviderConfig, providerName: string) {
    this.config = config;
    this.providerName = providerName;
  }
  
  /**
   * AI 응답 생성 (각 제공자가 구현)
   */
  abstract generateResponse(
    systemPrompt: string,
    userMessage: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<ProviderResponse>;
  
  /**
   * 제공자별 메시지 포맷 변환
   */
  protected abstract formatMessages(
    systemPrompt: string,
    userMessage: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): any;
  
  /**
   * 응답 후처리
   */
  protected formatResponse(
    content: string,
    usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number },
    model: string
  ): ProviderResponse {
    return {
      content: content.trim(),
      usage,
      model,
      provider: this.providerName
    };
  }
  
  /**
   * 에러 처리
   */
  protected createProviderError(
    message: string,
    originalError?: any,
    retryable: boolean = true
  ): ProviderError {
    const error = new Error(message) as ProviderError;
    error.provider = this.providerName;
    error.retryable = retryable;
    
    if (originalError) {
      error.stack = originalError.stack;
      error.cause = originalError;
    }
    
    return error;
  }
  
  /**
   * 제공자 상태 확인 (가벼운 버전)
   */
  async healthCheck(): Promise<boolean> {
    // 서브클래스에서 구현하도록 위임
    // 기본적으로는 API 키 존재 여부만 확인
    return this.config.apiKey && this.config.apiKey.length > 10;
  }
  
  /**
   * 제공자 상태 확인 (상세 버전)
   */
  async deepHealthCheck(): Promise<boolean> {
    try {
      // 간단한 테스트 요청 (토큰 최소화, 타임아웃 설정)
      const originalTimeout = this.config.timeout;
      const originalMaxTokens = this.config.maxTokens;
      
      // 임시로 설정 변경
      this.config.timeout = 5000; // 5초 타임아웃
      this.config.maxTokens = 10; // 최소 토큰
      
      try {
        await this.generateResponse(
          'Test',
          'Hi',
          []
        );
        return true;
      } finally {
        // 원래 설정 복원
        this.config.timeout = originalTimeout;
        this.config.maxTokens = originalMaxTokens;
      }
    } catch (error) {
      console.error(`❌ ${this.providerName} 상태 확인 실패:`, error);
      return false;
    }
  }
  
  /**
   * 토큰 수 추정
   */
  protected estimateTokens(text: string): number {
    // 간단한 토큰 수 추정 (실제로는 제공자별 토크나이저 사용 권장)
    return Math.ceil(text.length / 4);
  }
  
  /**
   * 요청 타임아웃 설정
   */
  protected createTimeoutPromise(timeoutMs: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(this.createProviderError(
          `요청 타임아웃 (${timeoutMs}ms)`,
          undefined,
          true
        ));
      }, timeoutMs);
    });
  }
}

/**
 * 제공자 팩토리 인터페이스
 */
export interface ProviderFactory {
  createProvider(config: ChatbotProvider): BaseAIProvider;
  validateConfig(config: ChatbotProvider): boolean;
}

/**
 * 공통 유틸리티 함수들
 */
export class ProviderUtils {
  /**
   * API 키 유효성 검사
   */
  static validateApiKey(apiKey: string, provider: string): boolean {
    console.log(`🔍 API 키 유효성 검사: ${provider}`);
    
    if (!apiKey || apiKey.trim().length === 0) {
      console.error(`❌ ${provider} API 키가 없거나 빈 문자열`);
      return false;
    }
    
    // 제공자별 API 키 형식 검증
    let isValid = false;
    switch (provider) {
      case 'openai':
        isValid = apiKey.startsWith('sk-');
        break;
      case 'anthropic':
        isValid = apiKey.startsWith('sk-ant-');
        break;
      case 'gemini':
        // Gemini API 키는 AIza로 시작하고 최소 20자 이상
        isValid = apiKey.startsWith('AIza') && apiKey.length >= 20;
        break;
      default:
        isValid = true;
        break;
    }
    
    console.log(`🔍 ${provider} API 키 검증 결과: ${isValid ? '✅ 유효' : `❌ 유효하지 않음 (길이: ${apiKey.length}, 시작: ${apiKey.substring(0, 10)}...)`}`);
    return isValid;
  }
  
  /**
   * 환경변수에서 API 키 가져오기
   */
  static getApiKeyFromEnv(envVarName: string): string | null {
    const apiKey = process.env[envVarName];
    if (!apiKey) {
      console.error(`❌ 환경변수 ${envVarName}이 설정되지 않았습니다`);
      return null;
    }
    return apiKey;
  }
  
  /**
   * 요청 재시도 로직
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number,
    delay: number = 1000
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;
        
        // 재시도 불가능한 에러거나 마지막 시도인 경우
        if (!error.retryable || attempt > maxRetries) {
          throw error;
        }
        
        // 지수 백오프로 대기
        const waitTime = delay * Math.pow(2, attempt - 1);
        console.log(`⏳ ${attempt}번째 재시도 (${waitTime}ms 대기)...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    
    throw lastError;
  }
  
  /**
   * 메시지 길이 제한
   */
  static truncateMessage(message: string, maxLength: number): string {
    if (message.length <= maxLength) {
      return message;
    }
    
    return message.substring(0, maxLength - 3) + '...';
  }
  
  /**
   * 대화 히스토리 압축
   */
  static compressHistory(
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    maxMessages: number = 10
  ): Array<{ role: 'user' | 'assistant'; content: string }> {
    if (history.length <= maxMessages) {
      return history;
    }
    
    // 최근 메시지들만 유지
    return history.slice(-maxMessages);
  }
}