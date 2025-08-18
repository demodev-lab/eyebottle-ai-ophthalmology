/**
 * OpenAI GPT 제공자
 * GPT-5 nano를 주력으로 사용하고 GPT-4o-mini를 백업으로 하는 의료 진료보조 AI
 */

// OpenAI 패키지를 동적으로 import하여 빌드 에러 방지 (제거됨 - Fetch 기반으로 대체)
import { BaseAIProvider, AIProviderConfig, ProviderUtils } from './base-provider';
import type { ProviderResponse } from '../types';

export class OpenAIProvider extends BaseAIProvider {
  private openai: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  private primaryModel: string;
  private fallbackModel: string;
  
  constructor(config: AIProviderConfig) {
    super(config, 'openai');
    
    // 환경 변수에서 모델 설정 가져오기
    this.primaryModel = process.env.OPENAI_PRIMARY_MODEL || 'gpt-5-nano';
    this.fallbackModel = process.env.OPENAI_FALLBACK_MODEL || 'gpt-4o-mini';
    
    console.log(`🤖 OpenAI 모델 설정: 주력=${this.primaryModel}, 백업=${this.fallbackModel}`);
    
    // API 키 유효성 검사
    if (!ProviderUtils.validateApiKey(config.apiKey, 'openai')) {
      console.warn('⚠️ OpenAI API 키 유효성 검사 실패, Mock 모드로 전환');
      // Mock 모드로 전환하지 않고 에러 throw
      throw this.createProviderError('유효하지 않은 OpenAI API 키', undefined, false);
    }
    
    // OpenAI 패키지 동적 로드
    this.initializeOpenAI(config);
  }
  
  private async initializeOpenAI(config: AIProviderConfig) {
    // Fetch 기반 직접 구현 사용 (패키지 의존성 없음)
    try {
      this.openai = this.createFetchBasedOpenAI(config);
      console.log('✅ Fetch 기반 OpenAI 클라이언트 생성 완료');
    } catch (error) {
      console.error('❌ OpenAI 클라이언트 생성 실패, Mock 모드로 전환:', error);
      this.openai = this.createMockOpenAI();
    }
  }
  
  /**
   * Fetch 기반 OpenAI 클라이언트 생성
   */
  private createFetchBasedOpenAI(config: AIProviderConfig): any { // eslint-disable-line @typescript-eslint/no-explicit-any
    const apiKey = config.apiKey;
    const baseURL = 'https://api.openai.com/v1';
    
    return {
      chat: {
        completions: {
          create: async (params: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
            try {
              console.log('🔄 Fetch 기반 OpenAI API 호출 시작');
              
              console.log('📝 OpenAI API 요청 상세:');
              console.log('  - URL:', `${baseURL}/chat/completions`);
              console.log('  - Model:', params.model);
              console.log('  - API Key 길이:', apiKey?.length || 0);
              console.log('  - API Key 시작:', apiKey?.substring(0, 7) + '...');
              
              const response = await fetch(`${baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${apiKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(params),
              });

              console.log('📊 OpenAI API 응답 상태:', response.status);

              if (!response.ok) {
                let errorData: string;
                try {
                  errorData = await response.text();
                } catch (parseError) {
                  errorData = 'Failed to parse error response';
                }
                
                console.error('❌ OpenAI API 상세 에러:');
                console.error('  - 상태 코드:', response.status);
                console.error('  - 상태 메시지:', response.statusText);
                console.error('  - 에러 내용:', errorData);
                console.error('  - 헤더:', Object.fromEntries(response.headers.entries()));
                
                // 특정 에러 타입별 처리
                if (response.status === 401) {
                  throw new Error(`OpenAI API 인증 실패 (401): API 키가 유효하지 않습니다. ${errorData}`);
                } else if (response.status === 404) {
                  throw new Error(`OpenAI API 모델 오류 (404): 모델 '${params.model}'을 찾을 수 없습니다. ${errorData}`);
                } else if (response.status === 429) {
                  throw new Error(`OpenAI API 요청 한도 초과 (429): ${errorData}`);
                } else if (response.status === 400) {
                  throw new Error(`OpenAI API 요청 형식 오류 (400): ${errorData}`);
                } else {
                  throw new Error(`OpenAI API 오류 (${response.status}): ${errorData}`);
                }
              }

              const data = await response.json();
              console.log('✅ Fetch 기반 OpenAI API 응답 성공');
              return data;
              
            } catch (error) {
              console.error('❌ Fetch 기반 OpenAI API 호출 실패:', error);
              throw error;
            }
          }
        }
      },
      models: {
        list: async () => {
          try {
            const response = await fetch(`${baseURL}/models`, {
              headers: {
                'Authorization': `Bearer ${apiKey}`,
              },
            });
            
            if (!response.ok) {
              throw new Error(`Models API 오류: ${response.status}`);
            }
            
            return await response.json();
          } catch (error) {
            console.error('❌ Models API 호출 실패:', error);
            return {
              data: [
                { id: 'gpt-5-nano', created: Date.now() / 1000 },
                { id: 'gpt-5-mini', created: Date.now() / 1000 },
                { id: 'gpt-5', created: Date.now() / 1000 },
                { id: 'gpt-4o-mini', created: Date.now() / 1000 },
                { id: 'gpt-4o', created: Date.now() / 1000 },
                { id: 'gpt-3.5-turbo', created: Date.now() / 1000 }
              ]
            };
          }
        },
        retrieve: async (modelId: string) => {
          return {
            id: modelId,
            created: Date.now() / 1000,
            object: 'model'
          };
        }
      },
      embeddings: {
        create: async (params: any) => {
          try {
            const response = await fetch(`${baseURL}/embeddings`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(params),
            });

            if (!response.ok) {
              throw new Error(`Embeddings API 오류: ${response.status}`);
            }

            return await response.json();
          } catch (error) {
            console.error('❌ Embeddings API 호출 실패:', error);
            throw error;
          }
        }
      }
    };
  }

  /**
   * Mock OpenAI 객체 생성 (테스트/개발용)
   */
  private createMockOpenAI(): any { // eslint-disable-line @typescript-eslint/no-explicit-any
    return {
      chat: {
        completions: {
          create: async (params: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
            // Mock 응답 생성
            await new Promise(resolve => setTimeout(resolve, 800)); // 실제 API 응답 시간 시뮬레이션
            
            const userMessage = params.messages[params.messages.length - 1]?.content || '';
            
            // 시스템 프롬프트와 사용자 메시지 결합하여 토큰 수 계산
            const systemContent = params.messages.find((m: any) => m.role === 'system')?.content || '';
            const totalInput = systemContent + userMessage;
            
            // 현재 설정된 모델 이름 가져오기
            const currentModel = params.model || this.primaryModel;
            
            return {
              choices: [{
                message: {
                  content: `안녕하세요! OpenAI ${currentModel} (Mock)입니다. 
              
귀하의 메시지 "${userMessage.substring(0, 30)}..."에 대한 응답을 드립니다.

현재 OpenAI 패키지가 설치되지 않아 Mock 모드로 작동 중입니다. 
실제 배포 시에는 정상적인 OpenAI API가 연동됩니다.

의료 문서 작성이나 안과 관련 질문을 주시면 최선을 다해 도워드리겠습니다.

🔧 **폴백 시스템 동작 중**: Gemini → OpenAI (${currentModel}) 자동 전환 성공!`
                }
              }],
              usage: {
                prompt_tokens: Math.floor(totalInput.length / 4),
                completion_tokens: 85,
                total_tokens: Math.floor(totalInput.length / 4) + 85
              }
            };
          }
        }
      }
    };
  }

  /**
   * OpenAI GPT 응답 생성 (자동 모델 전환 지원)
   */
  async generateResponse(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): Promise<ProviderResponse> {
    try {
      console.log(`🤖 OpenAI 요청 시작: ${userMessage.substring(0, 50)}...`);
      
      // OpenAI 초기화 확인
      if (!this.openai) {
        await this.initializeOpenAI(this.config);
      }
      
      // 메시지 포맷팅
      const messages = this.formatMessages(systemPrompt, userMessage, conversationHistory);
      
      // 모델 선택 (config에서 지정된 모델 우선, 그 다음 환경 변수)
      const targetModel = this.config.model || this.primaryModel;
      
      // 먼저 주력 모델로 시도
      try {
        console.log(`🎯 ${targetModel} 모델로 요청 시도...`);
        
        // GPT-5 nano 모델은 max_completion_tokens 사용, 다른 모델은 max_tokens 사용
        const requestParams: any = {
          model: targetModel,
          messages,
          presence_penalty: 0,
          frequency_penalty: 0,
        };
        
        // 모델별 토큰 제한 및 temperature 파라미터 설정
        if (targetModel.startsWith('gpt-5')) {
          // GPT-5 reasoning 모델 최적화 설정
          requestParams.max_completion_tokens = 4000; // 2000 → 4000으로 증가 (reasoning tokens 고려)
          requestParams.temperature = 1; // GPT-5 시리즈는 temperature=1만 지원
          requestParams.reasoning_effort = 'minimal'; // OpenAI 공식 API: reasoning_effort 파라미터 (minimal/low/medium/high)
          console.log(`📝 GPT-5 시리즈 모델 (${targetModel}): max_completion_tokens=4000, temperature=1 (고정), reasoning_effort=minimal 사용`);
        } else {
          requestParams.max_tokens = this.config.maxTokens;
          requestParams.temperature = this.config.temperature;
          console.log(`📝 기타 모델 (${targetModel}): max_tokens=${this.config.maxTokens}, temperature=${this.config.temperature} 사용`);
        }
        
        const response = await Promise.race([
          this.openai.chat.completions.create(requestParams),
          this.createTimeoutPromise(this.config.timeout)
        ]);
        
        console.log(`✅ ${targetModel} 모델 응답 성공`);
        return this.processSuccessfulResponse(response, targetModel, systemPrompt + userMessage);
        
      } catch (primaryError: any) {
        console.warn(`⚠️ ${targetModel} 모델 실패, 백업 모델로 전환:`, primaryError?.message);
        
        // GPT-5 nano 실패 시 gpt-4o-mini로 폴백 (404나 모델 관련 에러인 경우만)
        if (this.shouldFallbackToSecondaryModel(primaryError, targetModel)) {
          console.log(`🔄 ${this.fallbackModel} 백업 모델로 재시도...`);
          
          // 백업 모델용 파라미터 설정
          const fallbackParams: any = {
            model: this.fallbackModel,
            messages,
            presence_penalty: 0,
            frequency_penalty: 0,
          };
          
          // 백업 모델별 토큰 제한 및 temperature 파라미터 설정
          if (this.fallbackModel.startsWith('gpt-5')) {
            fallbackParams.max_completion_tokens = 4000; // reasoning tokens 고려
            fallbackParams.temperature = 1; // GPT-5 시리즈는 temperature=1만 지원
            fallbackParams.reasoning_effort = 'minimal'; // OpenAI 공식 API: reasoning_effort 파라미터
            console.log(`📝 백업 GPT-5 시리즈 모델 (${this.fallbackModel}): max_completion_tokens=4000, temperature=1 (고정), reasoning_effort=minimal 사용`);
          } else {
            fallbackParams.max_tokens = this.config.maxTokens;
            fallbackParams.temperature = this.config.temperature;
            console.log(`📝 백업 기타 모델 (${this.fallbackModel}): max_tokens=${this.config.maxTokens}, temperature=${this.config.temperature} 사용`);
          }
          
          const fallbackResponse = await Promise.race([
            this.openai.chat.completions.create(fallbackParams),
            this.createTimeoutPromise(this.config.timeout)
          ]);
          
          console.log(`✅ ${this.fallbackModel} 백업 모델 응답 성공`);
          return this.processSuccessfulResponse(fallbackResponse, this.fallbackModel, systemPrompt + userMessage);
        } else {
          // 폴백하지 않을 에러는 그대로 throw
          throw primaryError;
        }
      }
      
    } catch (error: any) {
      console.error('❌ OpenAI 요청 실패:', error);
      
      // 에러 타입별 처리
      if (error.status === 401) {
        throw this.createProviderError('OpenAI API 키가 유효하지 않습니다', error, false);
      }
      
      if (error.status === 429) {
        throw this.createProviderError('OpenAI API 요청 한도를 초과했습니다', error, true);
      }
      
      if (error.status === 400) {
        throw this.createProviderError('OpenAI API 요청 형식이 잘못되었습니다', error, false);
      }
      
      if (error.status === 500 || error.status === 502 || error.status === 503) {
        throw this.createProviderError('OpenAI 서버 오류입니다', error, true);
      }
      
      if (error.message?.includes('timeout') || error.message?.includes('타임아웃')) {
        throw this.createProviderError('OpenAI 요청 타임아웃', error, true);
      }
      
      // 기타 에러는 재시도 가능으로 처리
      throw this.createProviderError(
        `OpenAI 응답 생성 실패: ${error.message}`,
        error,
        true
      );
    }
  }
  
  /**
   * 백업 모델로 폴백할지 판단
   */
  private shouldFallbackToSecondaryModel(error: any, currentModel: string): boolean {
    // GPT-5 nano 관련 에러만 폴백
    if (!currentModel.includes('gpt-5')) {
      return false;
    }
    
    // 404 (모델 미지원), 400 (잘못된 모델), 또는 모델 관련 에러인 경우 폴백
    if (error.status === 404 || error.status === 400) {
      console.log(`📋 모델 지원 관련 에러 감지: ${error.status}`);
      return true;
    }
    
    if (error.message?.includes('model') && error.message?.includes('not found')) {
      console.log(`📋 모델 미지원 에러 감지: ${error.message}`);
      return true;
    }
    
    if (error.message?.includes('gpt-5') && error.message?.includes('unavailable')) {
      console.log(`📋 GPT-5 모델 일시 사용 불가: ${error.message}`);
      return true;
    }
    
    return false;
  }
  
  /**
   * 성공한 응답 처리
   */
  private processSuccessfulResponse(response: any, modelUsed: string, promptText: string): ProviderResponse {
    const choice = response.choices[0];
    const finishReason = choice?.finish_reason;
    const content = choice?.message?.content || '';
    
    // 상세 디버깅 정보 로깅
    console.log(`📊 OpenAI 응답 상세:`, {
      model: modelUsed,
      finish_reason: finishReason,
      content_length: content.length,
      reasoning_tokens: response.usage?.output_tokens_details?.reasoning_tokens,
      output_tokens: response.usage?.completion_tokens,
      total_tokens: response.usage?.total_tokens
    });
    
    // finish_reason별 처리
    if (finishReason === 'length') {
      console.warn('⚠️ 토큰 제한으로 응답이 잘림');
      if (!content || content.trim().length === 0) {
        console.error('❌ Reasoning tokens가 모든 토큰을 소비함', {
          usage: response.usage,
          output_tokens_details: response.usage?.output_tokens_details
        });
        throw this.createProviderError(
          'OpenAI reasoning tokens 초과로 빈 응답 (max_completion_tokens 증가 필요)',
          { finish_reason: finishReason, usage: response.usage },
          true
        );
      }
    }
    
    // 빈 응답 처리
    if (!content || content.trim().length === 0) {
      console.error('❌ OpenAI 빈 응답 전체 정보:', response);
      throw this.createProviderError('OpenAI에서 빈 응답을 받았습니다', response, true);
    }
    
    // 사용량 정보
    const usage = {
      prompt_tokens: response.usage?.prompt_tokens || this.estimateTokens(promptText),
      completion_tokens: response.usage?.completion_tokens || this.estimateTokens(content),
      total_tokens: response.usage?.total_tokens || 0
    };
    
    // total_tokens가 없으면 계산
    if (usage.total_tokens === 0) {
      usage.total_tokens = usage.prompt_tokens + usage.completion_tokens;
    }
    
    console.log(`✅ OpenAI (${modelUsed}) 응답 성공: ${content.length}자, ${usage.total_tokens} 토큰`);
    
    return this.formatResponse(content, usage, modelUsed);
  }
  
  /**
   * OpenAI API 형식으로 메시지 변환
   */
  protected formatMessages(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): any[] {
    const messages: any[] = [];
    
    // 시스템 프롬프트 추가
    messages.push({
      role: 'system',
      content: systemPrompt
    });
    
    // 대화 히스토리 압축 및 추가
    const compressedHistory = ProviderUtils.compressHistory(conversationHistory, 8);
    for (const msg of compressedHistory) {
      messages.push({
        role: msg.role,
        content: msg.content
      });
    }
    
    // 현재 사용자 메시지 추가
    messages.push({
      role: 'user',
      content: userMessage
    });
    
    return messages;
  }
  
  /**
   * 스트리밍 응답 생성 (향후 구현용)
   */
  async generateStreamResponse(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): Promise<AsyncGenerator<string, void, unknown>> {
    const messages = this.formatMessages(systemPrompt, userMessage, conversationHistory);
    
    try {
      // 모델 선택 (config에서 지정된 모델 우선, 그 다음 환경 변수)
      const targetModel = this.config.model || this.primaryModel;
      
      // 스트리밍 요청 파라미터 설정
      const streamParams: any = {
        model: targetModel,
        stream: true,
        messages,
      };
      
      // 모델별 토큰 제한 및 temperature 파라미터 설정
      if (targetModel.startsWith('gpt-5')) {
        streamParams.max_completion_tokens = 4000; // reasoning tokens 고려
        streamParams.temperature = 1; // GPT-5 시리즈는 temperature=1만 지원
        streamParams.reasoning_effort = 'minimal'; // OpenAI 공식 API: reasoning_effort 파라미터
        console.log(`📝 스트리밍 GPT-5 시리즈 모델 (${targetModel}): max_completion_tokens=4000, temperature=1 (고정), reasoning_effort=minimal 사용`);
      } else {
        streamParams.max_tokens = this.config.maxTokens;
        streamParams.temperature = this.config.temperature;
        console.log(`📝 스트리밍 기타 모델 (${targetModel}): max_tokens=${this.config.maxTokens}, temperature=${this.config.temperature} 사용`);
      }
      
      const stream = await this.openai.chat.completions.create(streamParams);
      
      async function* streamGenerator() {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            yield content;
          }
        }
      }
      
      return streamGenerator();
    } catch (error: any) {
      throw this.createProviderError(
        `OpenAI 스트리밍 응답 생성 실패: ${error.message}`,
        error,
        true
      );
    }
  }
  
  /**
   * 제공자 상태 확인 (오버라이드)
   */
  async healthCheck(): Promise<boolean> {
    try {
      // API 키 확인
      if (!this.config.apiKey || this.config.apiKey.length < 10) {
        console.log('❌ OpenAI API 키가 설정되지 않음');
        return false;
      }
      
      // OpenAI 클라이언트 확인
      if (!this.openai) {
        console.log('❌ OpenAI 클라이언트가 초기화되지 않음');
        return false;
      }
      
      // 간단한 API 호출 테스트 - 모델 목록 조회
      try {
        const response = await fetch('https://api.openai.com/v1/models', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          signal: AbortSignal.timeout(5000) // 5초 타임아웃
        });
        
        if (response.ok) {
          console.log('✅ OpenAI Health Check 성공');
          return true;
        } else {
          console.log(`⚠️ OpenAI API 응답 오류: ${response.status}`);
          return false;
        }
      } catch (apiError: any) {
        console.log('⚠️ OpenAI API 호출 실패:', apiError.message);
        return false;
      }
    } catch (error: any) {
      console.error('❌ OpenAI Health Check 실패:', error.message);
      return false;
    }
  }
  
  /**
   * 모델 목록 가져오기
   */
  async getAvailableModels(): Promise<string[]> {
    try {
      const models = await this.openai.models.list();
      return models.data
        .filter(model => model.id.includes('gpt'))
        .map(model => model.id)
        .sort();
    } catch (error) {
      console.error('❌ OpenAI 모델 목록 조회 실패:', error);
      return ['gpt-5-nano', 'gpt-5-mini', 'gpt-5', 'gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo'];
    }
  }
  
  /**
   * 모델 정보 가져오기
   */
  async getModelInfo(): Promise<{ name: string; version: string; maxTokens: number }> {
    try {
      const model = await this.openai.models.retrieve(this.config.model);
      return {
        name: model.id,
        version: model.created ? new Date(model.created * 1000).toISOString() : 'unknown',
        maxTokens: this.getModelMaxTokens(model.id)
      };
    } catch (error) {
      console.error('❌ OpenAI 모델 정보 조회 실패:', error);
      return {
        name: this.config.model,
        version: 'unknown',
        maxTokens: this.config.maxTokens
      };
    }
  }
  
  /**
   * 모델별 최대 토큰 수 반환
   */
  private getModelMaxTokens(modelName: string): number {
    const tokenLimits: Record<string, number> = {
      // GPT-5 시리즈
      'gpt-5': 400000,
      'gpt-5-mini': 400000,
      'gpt-5-nano': 400000,
      // GPT-4 시리즈  
      'gpt-4o': 128000,
      'gpt-4o-mini': 128000,
      'gpt-4': 8192,
      'gpt-4-32k': 32768,
      // GPT-3.5 시리즈
      'gpt-3.5-turbo': 4096,
      'gpt-3.5-turbo-16k': 16384,
    };
    
    return tokenLimits[modelName] || 4096;
  }
  
  /**
   * 토큰 수 정확히 계산 (OpenAI API 사용)
   */
  async calculateTokens(text: string): Promise<number> {
    try {
      // OpenAI는 tiktoken 라이브러리를 사용하지만, 
      // 여기서는 간단한 추정을 사용
      // 실제 구현시에는 tiktoken 라이브러리 사용 권장
      return this.estimateTokens(text);
    } catch (error) {
      console.error('❌ 토큰 계산 실패:', error);
      return this.estimateTokens(text);
    }
  }
  
  /**
   * 임베딩 생성 (향후 RAG 구현용)
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      });
      
      return response.data[0].embedding;
    } catch (error: any) {
      throw this.createProviderError(
        `OpenAI 임베딩 생성 실패: ${error.message}`,
        error,
        true
      );
    }
  }
}