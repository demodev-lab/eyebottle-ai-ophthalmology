/**
 * LocalStorage 데이터를 Supabase로 마이그레이션하는 API 엔드포인트
 * 
 * 사용법:
 * 1. 브라우저에서 /api/migrate-data 접속
 * 2. 마이그레이션 진행 상황 확인
 * 3. 완료 후 LocalStorage 데이터 삭제 여부 결정
 */

import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET() {
  return NextResponse.json({
    message: 'Data migration endpoint. Use POST method to start migration.',
    instructions: [
      '1. POST 요청으로 마이그레이션 시작',
      '2. 요청 본문에 { "clearLocalStorage": true } 포함 시 마이그레이션 후 LocalStorage 삭제',
      '3. 마이그레이션은 클라이언트 사이드에서 실행되어야 함'
    ]
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clearLocalStorage = false } = body;

    // Supabase 클라이언트는 서버 사이드에서 생성
    const supabase = await createClient();

    // 현재 사용자 확인
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json(
        { error: '인증이 필요합니다. 먼저 로그인해주세요.' },
        { status: 401 }
      );
    }

    // 실제 마이그레이션은 클라이언트 사이드에서 수행되어야 함
    // 여기서는 마이그레이션 페이지로 리다이렉트하는 응답 반환
    return NextResponse.json({
      success: true,
      message: '마이그레이션을 시작하려면 /migrate 페이지로 이동하세요.',
      userId: user.id,
      clearLocalStorage
    });

  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json(
      { error: '마이그레이션 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}