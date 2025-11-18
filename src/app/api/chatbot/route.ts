/**
 * 챗봇 V2 API 엔드포인트
 * 파일 기반 프롬프트 + Multi-provider 시스템
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getChatbot } from '@/lib/chatbot';
import { getUsageManager } from '@/lib/chatbot/usage';
import { getProviderManager } from '@/lib/chatbot/providers/provider-manager';
import type { ChatbotRequest } from '@/lib/chatbot/types';

/**
 * 챗봇 V2 메인 API
 */
export async function POST(request: NextRequest) {
  // 🚨 최우선 진입 로그 - API가 호출되었는지 확인
  console.log('🚀 === 챗봇 V2 API POST 요청 시작 ===');
  console.log('📅 시간:', new Date().toISOString());
  console.log('🌐 요청 URL:', request.url);
  
  const startTime = Date.now();
  
  console.log('🔄 환경변수 로드 중...');
  
  // 환경변수 확인
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  
  console.log('🔍 API Route 환경변수 검증:');
  console.log('  - GEMINI_API_KEY:', geminiKey ? `✅ 로드됨 (${geminiKey.length}자)` : '❌ 로드 실패');
  console.log('  - OPENAI_API_KEY:', openaiKey ? `✅ 로드됨 (${openaiKey.length}자)` : '❌ 로드 실패');
  
  try {
    // 1. 인증 확인
    const { userId } = await auth();
    if (!userId && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: '인증이 필요합니다' },
        { status: 401 }
      );
    }

    const finalUserId = userId || 'anonymous';
    
    // 2. 사용량 제한 체크
    const usageManager = getUsageManager();
    const usageCheck = await usageManager.checkUsageLimit(finalUserId);
    
    if (!usageCheck.canUse) {
      console.warn(`⚠️ 사용량 한도 초과: ${finalUserId} (${usageCheck.usage.count}/${usageCheck.usage.dailyLimit})`);
      return NextResponse.json(
        { 
          error: '일일 사용량 한도를 초과했습니다',
          usage: {
            current: usageCheck.usage.count,
            limit: usageCheck.usage.dailyLimit,
            resetAt: usageCheck.usage.resetAt,
            usageRate: Math.round(usageCheck.usageRate * 100)
          },
          message: '오늘의 챗봇 사용량 50회를 모두 사용하셨습니다. 내일 00:00에 초기화됩니다.'
        },
        { status: 429 } // Too Many Requests
      );
    }
    
    // 3. Supabase에서 최신 설정 가져오기 (클라이언트 설정보다 우선)
    const { getChatbotConfig } = await import('@/lib/database/chatbot-supabase');
    const supabaseConfig = await getChatbotConfig('default');

    // 4. 요청 데이터 파싱
    const body = await request.json();
    const {
      message,
      conversation_history = [],
      provider_preference,
      provider_settings,  // 추가: 클라이언트에서 전달한 제공자 설정 (fallback으로 사용)
      systemConfig,  // 추가: 클라이언트에서 전달한 시스템 설정 (fallback으로 사용)
      user_examples,  // 추가: 클라이언트에서 전달한 활성 사용자 예시
      hospitalProfile  // 추가: 클라이언트에서 전달한 병원/의사 정보
    } = body;

    // Supabase 설정이 있으면 우선 사용, 없으면 클라이언트 설정 사용
    const effectiveProviderSettings = supabaseConfig ? {
      primary_provider: supabaseConfig.primary_provider,
      fallback_enabled: supabaseConfig.fallback_enabled
    } : provider_settings;

    console.log('⚙️ 제공자 설정:', {
      source: supabaseConfig ? 'Supabase' : 'Client',
      primary: effectiveProviderSettings?.primary_provider,
      fallback: effectiveProviderSettings?.fallback_enabled
    });
    
    // 4. 요청 유효성 검사
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: '메시지가 필요합니다' },
        { status: 400 }
      );
    }
    
    if (message.length > 10000) {
      return NextResponse.json(
        { error: '메시지가 너무 깁니다 (최대 10,000자)' },
        { status: 400 }
      );
    }
    
    // 5. 요청 객체 생성
    const chatbotRequest: ChatbotRequest = {
      message: message.trim(),
      user_id: finalUserId,
      conversation_history: Array.isArray(conversation_history) ? conversation_history : [],
      provider_preference: provider_preference || effectiveProviderSettings?.primary_provider,
      provider_settings: effectiveProviderSettings,  // Supabase 우선 설정 전달
      systemConfig,  // 시스템 설정 전달 (관리자가 설정한 프롬프트와 의료 기준)
      user_examples,  // 사용자 예시 전달 (localStorage에서 읽은 활성 예시)
      hospitalProfile  // 병원 프로필 전달 (Supabase에서 읽은 병원/의사 정보)
    };
    
    console.log(`📨 챗봇 V2 API 요청: ${chatbotRequest.user_id}, ${message.substring(0, 50)}...`);
    
    // 시스템 설정 전달 확인 로그
    if (systemConfig) {
      console.log('📋 시스템 설정 전달됨:', {
        system_prompt_length: systemConfig.system_prompt?.length || 0,
        has_disability_criteria: !!systemConfig.medical_criteria?.disability,
        has_military_criteria: !!systemConfig.medical_criteria?.military,
        has_driving_criteria: !!systemConfig.medical_criteria?.driving,
        has_injury_criteria: !!systemConfig.medical_criteria?.injury
      });
    } else {
      console.log('⚠️ 시스템 설정이 전달되지 않음 (기본값 사용)');
    }
    
    // 사용자 예시 전달 확인 로그
    if (user_examples && user_examples.length > 0) {
      console.log(`📚 클라이언트에서 전달된 활성 예시 ${user_examples.length}개`);
    }
    
    // 병원 프로필 전달 확인 로그
    if (hospitalProfile) {
      console.log('🏥 병원 프로필 전달됨:', {
        doctor_name: hospitalProfile.doctor_name,
        hospital_name: hospitalProfile.hospital_name,
        has_address: !!hospitalProfile.hospital_address
      });
    }
    
    // 6. 챗봇 응답 생성
    const chatbot = getChatbot();
    const response = provider_preference 
      ? await chatbot.generateResponseWithProvider({ ...chatbotRequest, provider: provider_preference })
      : await chatbot.generateResponse(chatbotRequest);
    
    // 7. 에러가 있으면 에러 응답
    if (response.error) {
      return NextResponse.json(
        { 
          error: '챗봇 응답 생성에 실패했습니다',
          details: response.error
        },
        { status: 500 }
      );
    }
    
    // 8. 성공 시 사용량 증가
    try {
      await usageManager.incrementUsage(finalUserId);
      console.log(`📈 사용량 증가: ${finalUserId}`);
    } catch (usageError) {
      console.error('❌ 사용량 증가 실패:', usageError);
      // 사용량 증가 실패는 응답에는 영향 없음 (로그만 남김)
    }
    
    // 9. 현재 사용량 정보 조회
    const updatedUsage = await usageManager.getCurrentUsage(finalUserId);
    
    // 10. 성공 응답
    console.log(`✅ 챗봇 V2 API 응답: ${response.provider_used}, ${response.usage.processing_time}ms`);
    
    return NextResponse.json({
      message: response.message,
      provider: response.provider_used,
      usage: response.usage,
      dailyUsage: {
        current: updatedUsage.count,
        limit: updatedUsage.dailyLimit,
        remaining: Math.max(0, updatedUsage.dailyLimit - updatedUsage.count),
        usageRate: Math.round((updatedUsage.count / updatedUsage.dailyLimit) * 100),
        resetAt: updatedUsage.resetAt
      },
      request_id: `req-${startTime}`,
      version: 'v2'
    });
    
  } catch (error: any) {
    console.error('❌ 챗봇 V2 API 오류:', error);
    
    // error가 undefined인 경우 처리
    const errorMessage = error?.message || error?.toString() || '알 수 없는 오류';
    
    // 에러 타입별 응답
    if (errorMessage.includes('인증')) {
      return NextResponse.json(
        { error: '인증 오류가 발생했습니다' },
        { status: 401 }
      );
    }
    
    if (errorMessage.includes('제공자')) {
      return NextResponse.json(
        { error: 'AI 서비스가 일시적으로 사용할 수 없습니다' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { 
        error: '서버 오류가 발생했습니다',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
        request_id: `req-${startTime}`
      },
      { status: 500 }
    );
  }
}

/**
 * 시스템 상태 확인 API
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    const chatbot = getChatbot();
    
    switch (action) {
      case 'status':
        const status = await chatbot.getSystemStatus();
        return NextResponse.json(status);
        
      case 'stats':
        const stats = chatbot.getProviderStats();
        return NextResponse.json(stats);
        
      case 'usage':
        // 사용량 정보 조회
        const { userId: currentUserId } = await auth();
        if (!currentUserId) {
          return NextResponse.json(
            { error: '인증이 필요합니다' },
            { status: 401 }
          );
        }
        
        const usageManager = getUsageManager();
        const currentUsage = await usageManager.getCurrentUsage(currentUserId);
        const usageStats = await usageManager.getUsageStats(currentUserId);
        
        return NextResponse.json({
          daily: {
            current: currentUsage.count,
            limit: currentUsage.dailyLimit,
            remaining: Math.max(0, currentUsage.dailyLimit - currentUsage.count),
            usageRate: Math.round((currentUsage.count / currentUsage.dailyLimit) * 100),
            resetAt: currentUsage.resetAt
          },
          stats: usageStats
        });
        
      case 'health':
        // 실제 제공자 API 상태 체크
        console.log('🏥 API Health Check 시작...');
        
        // Provider Manager 가져오기
        const manager = getProviderManager();
        
        // 각 제공자의 실제 상태 체크
        const healthStatus = await manager.healthCheck();
        
        // API 키 설정 상태 확인
        const geminiKeyValid = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 10;
        const openaiKeyValid = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.length > 10;
        
        const response = {
          status: 'ok',
          providers: {
            gemini: {
              configured: geminiKeyValid,
              available: healthStatus.gemini || false,
              lastChecked: new Date().toISOString()
            },
            openai: {
              configured: openaiKeyValid, 
              available: healthStatus.openai || false,
              lastChecked: new Date().toISOString()
            }
          },
          timestamp: new Date().toISOString(),
          version: 'v2'
        };
        
        console.log('✅ Health Check 완료:', {
          gemini: response.providers.gemini.available ? '✅' : '❌',
          openai: response.providers.openai.available ? '✅' : '❌'
        });
        
        return NextResponse.json(response);
        
      default:
        return NextResponse.json({
          service: 'Chatbot V2 API',
          version: '2.0.0',
          status: 'running',
          endpoints: {
            'POST /': '챗봇 응답 생성',
            'GET /?action=status': '시스템 상태',
            'GET /?action=stats': '제공자 통계',
            'GET /?action=usage': '사용량 정보',
            'GET /?action=health': '헬스 체크'
          }
        });
    }
    
  } catch (error: any) {
    console.error('❌ 챗봇 V2 상태 확인 오류:', error);
    return NextResponse.json(
      { error: '상태 확인에 실패했습니다' },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS 요청 처리 (CORS)
 */
export async function OPTIONS(request: NextRequest) {
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL,
    'https://eyebottle.kr',
    'https://www.eyebottle.kr',
    'http://localhost:3000', // 개발 환경
  ].filter(Boolean);

  const origin = request.headers.get('origin');
  const allowedOrigin = origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigin || 'https://eyebottle.kr',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '3600',
    },
  });
}

/**
 * 기타 HTTP 메서드는 허용하지 않음
 */
export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}