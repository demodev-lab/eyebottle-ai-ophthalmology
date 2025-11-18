/**
 * Google Gemini AI 제공자
 * Gemini Flash 2.0을 사용한 의료 진료보조 AI
 */

// Google GenAI 패키지를 동적으로 import하여 빌드 에러 방지
let GoogleGenAI: any;
import {
  BaseAIProvider,
  AIProviderConfig,
  ProviderUtils,
} from './base-provider';
import type { ProviderResponse } from '../types';

export class GeminiProvider extends BaseAIProvider {
  private genAI: any;
  private model: any;

  constructor(config: AIProviderConfig) {
    super(config, 'gemini');

    console.log('🔧 Gemini 제공자 생성자 호출');
    console.log('📋 Gemini 설정:', {
      model: config.model || 'gemini-2.5-flash-lite',
      apiKeyLength: config.apiKey?.length || 0,
      apiKeySet: !!config.apiKey,
      timeout: config.timeout,
      maxTokens: config.maxTokens,
    });

    // API 키 유효성 검사
    if (!ProviderUtils.validateApiKey(config.apiKey, 'gemini')) {
      console.error('❌ Gemini API 키 유효성 검사 실패');
      throw this.createProviderError(
        '유효하지 않은 Gemini API 키',
        undefined,
        false,
      );
    }

    console.log('✅ Gemini API 키 유효성 검사 통과');
    // Gemini는 lazy initialization으로 처리 (generateResponse에서 초기화)
  }

  private async initializeGemini(config: AIProviderConfig) {
    try {
      console.log('🔧 Gemini 초기화 시작...');
      console.log('📋 API 키 정보:');
      console.log('  - API 키 길이:', config.apiKey?.length || 0);
      console.log('  - API 키 시작:', config.apiKey?.substring(0, 10) + '...');
      console.log(
        '  - API 키 끝:',
        '...' + config.apiKey?.substring(config.apiKey.length - 4),
      );

      if (!GoogleGenAI) {
        console.log('📦 @google/genai 패키지 동적 로드 시도...');
        const geminiModule = await import('@google/genai');
        GoogleGenAI = geminiModule.GoogleGenAI;
        console.log('✅ @google/genai 패키지 로드 성공');
      }

      console.log('🤖 GoogleGenAI 인스턴스 생성...');
      console.log(
        '📋 생성자에 전달되는 API 키:',
        config.apiKey?.substring(0, 10) + '...',
      );
      this.genAI = new GoogleGenAI(config.apiKey);

      const modelName = config.model || 'gemini-2.5-flash-lite';
      console.log(`🎯 Gemini 모델 설정: ${modelName}`);
      // 새 SDK에서는 모델을 generateContent 시점에 지정
      this.model = modelName;

      console.log('✅ Gemini 초기화 완료');
    } catch (error) {
      console.error('❌ Gemini 패키지 로드 실패:', error);
      console.error('📝 상세 오류:', {
        message: error?.message,
        stack: error?.stack?.split('\n')[0],
        name: error?.name,
      });
      throw this.createProviderError(
        'Gemini 패키지를 로드할 수 없습니다',
        error,
        false,
      );
    }
  }

  /**
   * Gemini AI 응답 생성
   */
  async generateResponse(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{
      role: 'user' | 'assistant';
      content: string;
    }> = [],
  ): Promise<ProviderResponse> {
    try {
      console.log(`🤖 Gemini 요청 시작: ${userMessage.substring(0, 50)}...`);

      // Gemini 초기화 확인
      if (!this.genAI) {
        console.log('🔧 Gemini 모델 초기화 중...');
        await this.initializeGemini(this.config);
        console.log('✅ Gemini 모델 초기화 완료');
      }

      // 메시지 포맷팅 (새 SDK 형식)
      const modelName =
        this.model || this.config.model || 'gemini-2.5-flash-lite';

      // 대화 히스토리 압축
      const compressedHistory = ProviderUtils.compressHistory(
        conversationHistory,
        8,
      );

      // 대화 컨텍스트 구성
      let fullPrompt = systemPrompt + '\n\n';

      // 대화 히스토리 추가
      for (const msg of compressedHistory) {
        fullPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n\n`;
      }

      // 현재 사용자 메시지 추가
      fullPrompt += `User: ${userMessage}\n\nAssistant:`;

      console.log('📨 요청 모델:', modelName);
      console.log('📝 프롬프트 길이:', fullPrompt.length);

      // 타임아웃과 함께 요청 실행
      console.log('🚀 Gemini API 호출 시작...');
      const response = await Promise.race([
        this.genAI.models.generateContent({
          model: modelName,
          contents: [
            {
              parts: [
                {
                  text: fullPrompt,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: this.config.maxTokens,
            temperature: this.config.temperature,
          },
        }),
        this.createTimeoutPromise(this.config.timeout),
      ]);

      console.log('📨 Gemini API 응답 수신:', typeof response);

      // 응답 처리 (새 SDK 형식)
      const content = response.text || response.content || '';
      console.log('📝 응답 텍스트 길이:', content?.length || 0);

      if (!content || content.trim().length === 0) {
        throw this.createProviderError(
          'Gemini에서 빈 응답을 받았습니다',
          undefined,
          true,
        );
      }

      // 사용량 정보 (Gemini는 정확한 토큰 수를 제공하지 않으므로 추정)
      const promptTokens = this.estimateTokens(systemPrompt + userMessage);
      const completionTokens = this.estimateTokens(content);

      const usage = {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: promptTokens + completionTokens,
      };

      console.log(
        `✅ Gemini 응답 성공: ${content.length}자, ${usage.total_tokens} 토큰`,
      );

      return this.formatResponse(content, usage, this.config.model);
    } catch (error: any) {
      console.error('❌ Gemini 요청 실패:', error);
      console.error('📝 에러 상세 정보:', {
        message: error?.message,
        status: error?.status,
        statusText: error?.statusText,
        code: error?.code,
        details: error?.details,
        cause: error?.cause,
        stack: error?.stack?.split('\n').slice(0, 3),
      });

      // 에러 타입별 처리
      if (
        error.message?.includes('API key') ||
        error.message?.includes('expired')
      ) {
        console.error('🔑 API 키 관련 에러 감지');
        throw this.createProviderError(
          'Gemini API 키가 유효하지 않습니다',
          error,
          false,
        );
      }

      if (error.message?.includes('quota')) {
        console.error('💰 할당량 초과 에러 감지');
        throw this.createProviderError(
          'Gemini API 할당량이 초과되었습니다',
          error,
          false,
        );
      }

      if (error.message?.includes('rate limit')) {
        console.error('⏱️ 요청 한도 초과 에러 감지');
        throw this.createProviderError(
          'Gemini API 요청 한도를 초과했습니다',
          error,
          true,
        );
      }

      if (
        error.message?.includes('timeout') ||
        error.message?.includes('타임아웃')
      ) {
        console.error('⏰ 타임아웃 에러 감지');
        throw this.createProviderError('Gemini 요청 타임아웃', error, true);
      }

      // 기타 에러는 재시도 가능으로 처리
      console.error('🔧 기타 에러로 분류, 재시도 가능');
      throw this.createProviderError(
        `Gemini 응답 생성 실패: ${error.message}`,
        error,
        true,
      );
    }
  }

  /**
   * Gemini API 형식으로 메시지 변환
   */
  protected formatMessages(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{
      role: 'user' | 'assistant';
      content: string;
    }> = [],
  ): any {
    // 대화 히스토리 압축
    const compressedHistory = ProviderUtils.compressHistory(
      conversationHistory,
      8,
    );

    // Gemini 형식으로 변환
    const contents = [];

    // 시스템 프롬프트는 systemInstruction으로 설정되므로 여기서는 제외

    // 대화 히스토리 추가
    for (const msg of compressedHistory) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    // 현재 사용자 메시지 추가
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    return {
      contents,
      systemInstruction: systemPrompt,
      generationConfig: {
        maxOutputTokens: this.config.maxTokens,
        temperature: this.config.temperature,
        candidateCount: 1,
      },
    };
  }

  /**
   * 스트리밍 응답 생성 (향후 구현용)
   */
  async generateStreamResponse(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{
      role: 'user' | 'assistant';
      content: string;
    }> = [],
  ): Promise<AsyncGenerator<string, void, unknown>> {
    // 새 SDK에서는 스트리밍이 다르게 구현되므로 일단 일반 응답으로 처리
    const response = await this.generateResponse(
      systemPrompt,
      userMessage,
      conversationHistory,
    );

    async function* streamGenerator() {
      yield response.content;
    }

    return streamGenerator();
  }

  /**
   * 안전 설정 (의료 분야에 적합하게 조정)
   */
  private getSafetySettings() {
    return [
      {
        category: 'HARM_CATEGORY_MEDICAL',
        threshold: 'BLOCK_NONE', // 의료 정보는 차단하지 않음
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
    ];
  }

  /**
   * 제공자 상태 확인 (오버라이드)
   */
  async healthCheck(): Promise<boolean> {
    try {
      // API 키 확인
      if (!this.config.apiKey || this.config.apiKey.length < 10) {
        console.log('❌ Gemini API 키가 설정되지 않음');
        return false;
      }

      // Gemini 클라이언트 확인 - 없으면 초기화
      if (!this.genAI) {
        console.log('🔧 Gemini Health Check: 클라이언트 초기화 필요');
        await this.initializeGemini(this.config);
        if (!this.genAI) {
          console.log('❌ Gemini 클라이언트 초기화 실패');
          return false;
        }
      }

      // 간단한 API 호출 테스트 (매우 짧은 텍스트)
      try {
        const modelName =
          this.model || this.config.model || 'gemini-2.5-flash-lite';
        console.log(`🔍 Gemini Health Check: ${modelName} 모델 테스트`);

        // 새 SDK API 패턴 사용
        const result = await this.genAI.models.generateContent({
          model: modelName,
          contents: 'Hi',
          generationConfig: {
            maxOutputTokens: 5,
            temperature: 0.1,
          },
        });

        // 응답이 있으면 성공
        const _response = result.text || result.content || result;
        console.log('✅ Gemini Health Check 성공');
        return true;
      } catch (apiError: any) {
        console.log('⚠️ Gemini API 호출 실패:', apiError.message);
        return false;
      }
    } catch (error: any) {
      console.error('❌ Gemini Health Check 실패:', error.message);
      return false;
    }
  }

  /**
   * 모델 정보 가져오기
   */
  async getModelInfo(): Promise<{
    name: string;
    version: string;
    maxTokens: number;
  }> {
    const modelName =
      this.model || this.config.model || 'gemini-2.5-flash-lite';
    return {
      name: modelName,
      version: '2.0',
      maxTokens: this.config.maxTokens || 2000,
    };
  }
}
