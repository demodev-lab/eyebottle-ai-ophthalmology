/**
 * 마이그레이션 테스트 API 엔드포인트
 */

import { NextResponse } from 'next/server';
import { testMigration, migrateAndTest } from '@/lib/chatbot-v2/migration/migration-test';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') || 'test';

  try {
    switch (action) {
      case 'test':
        console.log('🧪 마이그레이션 테스트 실행 중...');
        const testResult = await testMigration();
        return NextResponse.json({
          success: testResult.allPassed,
          ...testResult
        });

      case 'migrate-and-test':
        console.log('🚀 마이그레이션 + 테스트 실행 중...');
        const fullResult = await migrateAndTest();
        return NextResponse.json({
          success: fullResult.migration.success && fullResult.test.allPassed,
          migration: fullResult.migration,
          test: fullResult.test
        });

      case 'status':
        // 마이그레이션 상태만 확인
        const { dataMigrator } = await import('@/lib/chatbot-v2/migration/data-migrator');
        const status = await dataMigrator.checkMigrationStatus();
        return NextResponse.json(status);

      default:
        return NextResponse.json({
          error: '알 수 없는 액션',
          availableActions: ['test', 'migrate-and-test', 'status']
        }, { status: 400 });
    }
  } catch (error: any) {
    console.error('❌ 마이그레이션 테스트 API 오류:', error);
    return NextResponse.json({
      success: false,
      error: error.message || '알 수 없는 오류',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}