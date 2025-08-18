import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { 
  ChatbotRequest, 
  ChatbotResponse, 
  Message,
  TokenUsage 
} from '@/types/chatbot';
import { buildFullSystemPrompt } from '@/lib/chatbot/prompt-loader';
import { parseSurgeryInfo, generateSurgeryRecord } from '@/lib/chatbot/surgery-parser';
import { getFullSystemPrompt } from '@/lib/chatbot/medical-prompts';
import { createClient } from '@/utils/supabase/server';

// API 키 설정
const API_KEYS = {
  anthropic: process.env.ANTHROPIC_API_KEY,
  openai: process.env.OPENAI_API_KEY,
  gemini: process.env.GEMINI_API_KEY
};

// 기본 제공자 설정
const DEFAULT_PROVIDER = (process.env.CHATBOT_API_PROVIDER || 'gemini') as keyof typeof API_KEYS;

/**
 * 챗봇 API 엔드포인트
 */
export async function POST(request: NextRequest) {
  try {
    // 인증 확인
    const { userId } = await auth();
    if (!userId && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: '인증이 필요합니다' },
        { status: 401 }
      );
    }

    // 요청 데이터 파싱
    const body: ChatbotRequest = await request.json();
    const { messages, provider = DEFAULT_PROVIDER } = body;
    
    // API 키 확인
    const apiKey = API_KEYS[provider as keyof typeof API_KEYS];
    if (!apiKey) {
      console.error(`❌ API 키가 설정되지 않았습니다: ${provider}`);
      return NextResponse.json(
        { error: `${provider} API 키가 설정되지 않았습니다. 관리자에게 문의하세요.` },
        { status: 500 }
      );
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: '메시지가 필요합니다' },
        { status: 400 }
      );
    }

    // 시스템 프롬프트 로드 
    // 우선순위: 1. 환경변수 2. 파일시스템(main-prompt.md) 3. 내장 프롬프트(medical-prompts.ts)
    let systemPrompt = process.env.CHATBOT_SYSTEM_PROMPT;
    
    if (!systemPrompt) {
      // 환경변수가 없으면 buildFullSystemPrompt 사용
      // 이 함수는 파일이 있으면 파일을, 없으면 medical-prompts.ts를 사용
      systemPrompt = await buildFullSystemPrompt();
    }
    
    if (!systemPrompt) {
      // 모든 방법이 실패하면 마지막 폴백
      console.warn('⚠️ 시스템 프롬프트를 찾을 수 없어 기본 프롬프트를 사용합니다.');
      systemPrompt = getFullSystemPrompt();
    }
    
    // 마지막 사용자 메시지 가져오기
    const lastUserMessage = messages[messages.length - 1];
    if (!lastUserMessage || lastUserMessage.role !== 'user') {
      return NextResponse.json(
        { error: '유효한 사용자 메시지가 필요합니다' },
        { status: 400 }
      );
    }

    // 수술 정보 파싱 시도
    const surgeryInfo = parseSurgeryInfo(lastUserMessage.content);
    let responseContent = '';

    // 수술 기록 생성 요청인지 확인
    if (surgeryInfo.confidence > 0.7 && surgeryInfo.surgeryType !== 'Other') {
      // 수술 기록 자동 생성
      responseContent = generateSurgeryRecord(surgeryInfo);
      responseContent += '\n\n---\n\n';
      responseContent += '📋 **생성된 수술 기록**\n';
      responseContent += `- 날짜: ${surgeryInfo.date.parsed}\n`;
      responseContent += `- 눈 위치: ${surgeryInfo.eyePosition.parsed}\n`;
      responseContent += `- 수술 종류: ${surgeryInfo.surgeryType}\n`;
      if (surgeryInfo.lensInfo) {
        responseContent += `- 렌즈: ${surgeryInfo.lensInfo.brand} (${surgeryInfo.lensInfo.type})\n`;
      }
      responseContent += '\n위 내용을 복사하여 사용하실 수 있습니다.';
    } else {
      // 일반 대화 - Gemini AI 사용
      try {
        // API 키 확인 후 Gemini AI 초기화
        const genAI = new GoogleGenerativeAI(apiKey);
        
        // 시스템 프롬프트와 함께 모델 초기화
        const model = genAI.getGenerativeModel({ 
          model: 'gemini-2.0-flash-exp',
          systemInstruction: systemPrompt  // 시스템 프롬프트 올바르게 설정
        });
        
        // 대화 히스토리를 Gemini API 형식으로 변환
        const conversationHistory = messages.slice(-10).map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        }));

        // AI 응답 생성 - 올바른 형식으로 전달
        const result = await model.generateContent({
          contents: [
            ...conversationHistory,
            {
              role: 'user',
              parts: [{ text: lastUserMessage.content }]
            }
          ]
        });
        
        const response = await result.response;
        responseContent = response.text();

        // 의료 기준 관련 키워드 체크
        const medicalKeywords = ['장애', '병역', '병사', '상해', '운전면허', '시력'];
        const hasMedicalKeyword = medicalKeywords.some(keyword => 
          lastUserMessage.content.includes(keyword)
        );

        if (hasMedicalKeyword && !responseContent.includes('기준')) {
          // 의료 기준 정보 추가
          responseContent += '\n\n💡 **참고**: 더 자세한 의료 기준 정보가 필요하시면 구체적으로 질문해주세요.';
        }
      } catch (aiError: any) {
        console.error('🔥 Gemini API 오류 발생:');
        console.error('오류 타입:', aiError.constructor.name);
        console.error('오류 메시지:', aiError.message);
        console.error('전체 오류:', aiError);
        
        // 더 자세한 오류 메시지 제공
        if (aiError.message?.includes('API key not valid')) {
          responseContent = '⚠️ API 키가 유효하지 않습니다. 관리자에게 문의해주세요.';
        } else if (aiError.message?.includes('model')) {
          responseContent = '⚠️ AI 모델 호출 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
        } else {
          responseContent = '죄송합니다. 일시적인 오류로 응답을 생성할 수 없습니다. 잠시 후 다시 시도해주세요.';
        }
      }
    }

    // 응답 메시지 생성
    const assistantMessage: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: responseContent,
      timestamp: new Date(),
    };

    // 토큰 사용량 추정 (Gemini는 정확한 토큰 수를 제공하지 않음)
    const estimatedTokens = Math.ceil((lastUserMessage.content.length + responseContent.length) / 4);
    const usage: TokenUsage = {
      promptTokens: Math.ceil(lastUserMessage.content.length / 4),
      completionTokens: Math.ceil(responseContent.length / 4),
      totalTokens: estimatedTokens,
      estimatedCost: estimatedTokens * 0.00001, // 예시 비용
    };

    // Supabase에 사용량 로그 저장 (백그라운드에서 실행)
    const startTime = Date.now();
    const processingTime = startTime - parseInt(lastUserMessage.id.split('-')[1] || '0');
    
    // 비동기로 로그 저장 (응답 지연 방지)
    (async () => {
      try {
        const supabase = await createClient();
        
        // 사용자 이름 가져오기
        let userName = '익명';
        if (userId) {
          try {
            const client = await clerkClient();
            const user = await client.users.getUser(userId);
            userName = user.firstName || user.username || '사용자';
          } catch (e) {
            console.log('사용자 정보 조회 실패:', e);
          }
        }
        
        // 사용 로그 저장
        const { error: logError } = await supabase
          .from('chatbot_usage_logs')
          .insert({
            user_id: userId || 'anonymous',
            user_name: userName,
            message_content: lastUserMessage.content.substring(0, 500), // 처음 500자만 저장
            response_content: responseContent.substring(0, 1000), // 처음 1000자만 저장
            provider: provider,
            prompt_tokens: usage.promptTokens,
            completion_tokens: usage.completionTokens,
            total_tokens: usage.totalTokens,
            processing_time_ms: processingTime
          });
        
        if (logError) {
          console.error('사용 로그 저장 실패:', logError);
        } else {
          console.log('✅ 챗봇 사용 로그 저장 완료');
        }
        
        // 인기 검색어 업데이트 (RPC 호출)
        const { error: queryError } = await supabase
          .rpc('update_popular_queries', {
            p_query: lastUserMessage.content.substring(0, 200)
          });
        
        if (queryError) {
          console.error('인기 검색어 업데이트 실패:', queryError);
        }
      } catch (error) {
        console.error('Supabase 로깅 실패:', error);
      }
    })();

    // 응답 반환
    const response: ChatbotResponse = {
      message: assistantMessage,
      usage,
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('챗봇 API 오류:', error);
    return NextResponse.json(
      { 
        error: '서버 오류가 발생했습니다',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS 요청 처리 (CORS)
 */
export async function OPTIONS(_request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}