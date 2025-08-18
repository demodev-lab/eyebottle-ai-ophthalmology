/**
 * 로컬스토리지에서 Supabase로 챗봇 데이터 마이그레이션
 * 관리자가 수동으로 실행할 수 있는 유틸리티
 */

import { createClient } from '@/utils/supabase/client';
import { getAllLocalStorageData, clearLocalStorageData, type ChatbotUsageLog, type PopularQuery } from './local-storage-logger';

export interface MigrationResult {
  success: boolean;
  usageLogsMigrated: number;
  popularQueriesMigrated: number;
  errors: string[];
  totalRecords: number;
}

/**
 * 로컬스토리지 데이터를 Supabase로 마이그레이션
 */
export async function migrateToSupabase(options: {
  clearLocalStorageAfterMigration?: boolean;
  batchSize?: number;
} = {}): Promise<MigrationResult> {
  const {
    clearLocalStorageAfterMigration = false,
    batchSize = 50
  } = options;

  const result: MigrationResult = {
    success: false,
    usageLogsMigrated: 0,
    popularQueriesMigrated: 0,
    errors: [],
    totalRecords: 0,
  };

  try {
    // 로컬스토리지에서 데이터 가져오기
    const { usageLogs, popularQueries } = getAllLocalStorageData();
    
    if (usageLogs.length === 0 && popularQueries.length === 0) {
      result.errors.push('마이그레이션할 데이터가 없습니다.');
      return result;
    }

    result.totalRecords = usageLogs.length + popularQueries.length;
    console.log(`🚀 마이그레이션 시작: 사용 로그 ${usageLogs.length}개, 인기 검색어 ${popularQueries.length}개`);

    const supabase = createClient();

    // 1. 사용 로그 마이그레이션
    if (usageLogs.length > 0) {
      try {
        console.log('📊 사용 로그 마이그레이션 중...');
        
        // 배치 단위로 처리
        for (let i = 0; i < usageLogs.length; i += batchSize) {
          const batch = usageLogs.slice(i, i + batchSize);
          
          // Supabase 테이블 구조에 맞게 데이터 변환
          const supabaseUsageLogs = batch.map(log => ({
            user_id: log.user_id,
            user_name: log.user_name,
            message_content: log.message_content,
            response_content: log.response_content,
            provider: log.provider,
            prompt_tokens: log.prompt_tokens,
            completion_tokens: log.completion_tokens,
            total_tokens: log.total_tokens,
            processing_time_ms: log.processing_time_ms,
            created_at: log.created_at,
          }));

          const { error } = await supabase
            .from('chatbot_usage_logs')
            .insert(supabaseUsageLogs);

          if (error) {
            console.error(`❌ 사용 로그 배치 ${i + 1}-${i + batch.length} 마이그레이션 실패:`, error);
            result.errors.push(`사용 로그 배치 ${i + 1}-${i + batch.length}: ${error.message}`);
          } else {
            result.usageLogsMigrated += batch.length;
            console.log(`✅ 사용 로그 배치 ${i + 1}-${i + batch.length} 마이그레이션 완료`);
          }
        }
      } catch (error) {
        console.error('❌ 사용 로그 마이그레이션 실패:', error);
        result.errors.push(`사용 로그 마이그레이션 실패: ${error}`);
      }
    }

    // 2. 인기 검색어 마이그레이션
    if (popularQueries.length > 0) {
      try {
        console.log('🔍 인기 검색어 마이그레이션 중...');
        
        // 배치 단위로 처리
        for (let i = 0; i < popularQueries.length; i += batchSize) {
          const batch = popularQueries.slice(i, i + batchSize);
          
          // Supabase 테이블 구조에 맞게 데이터 변환
          const supabasePopularQueries = batch.map(query => ({
            query: query.query,
            count: query.count,
            last_asked: query.last_asked,
            created_at: query.created_at,
          }));

          const { error } = await supabase
            .from('popular_queries')
            .insert(supabasePopularQueries);

          if (error) {
            console.error(`❌ 인기 검색어 배치 ${i + 1}-${i + batch.length} 마이그레이션 실패:`, error);
            result.errors.push(`인기 검색어 배치 ${i + 1}-${i + batch.length}: ${error.message}`);
          } else {
            result.popularQueriesMigrated += batch.length;
            console.log(`✅ 인기 검색어 배치 ${i + 1}-${i + batch.length} 마이그레이션 완료`);
          }
        }
      } catch (error) {
        console.error('❌ 인기 검색어 마이그레이션 실패:', error);
        result.errors.push(`인기 검색어 마이그레이션 실패: ${error}`);
      }
    }

    // 3. 마이그레이션 완료 후 로컬스토리지 정리 (옵션)
    if (clearLocalStorageAfterMigration && result.usageLogsMigrated > 0 && result.popularQueriesMigrated > 0) {
      try {
        clearLocalStorageData();
        console.log('🗑️ 로컬스토리지 데이터 정리 완료');
      } catch (error) {
        console.error('⚠️ 로컬스토리지 정리 실패:', error);
        result.errors.push(`로컬스토리지 정리 실패: ${error}`);
      }
    }

    // 결과 정리
    result.success = result.errors.length === 0;
    
    console.log('🎉 마이그레이션 완료:', {
      success: result.success,
      usageLogsMigrated: result.usageLogsMigrated,
      popularQueriesMigrated: result.popularQueriesMigrated,
      errors: result.errors.length,
    });

    return result;

  } catch (error) {
    console.error('❌ 마이그레이션 중 치명적 오류:', error);
    result.errors.push(`치명적 오류: ${error}`);
    result.success = false;
    return result;
  }
}

/**
 * 마이그레이션 가능 여부 확인
 */
export async function checkMigrationAvailability(): Promise<{
  canMigrate: boolean;
  localDataCount: number;
  supabaseConnected: boolean;
  tablesExist: boolean;
  errorMessage?: string;
}> {
  try {
    // 로컬 데이터 확인
    const { usageLogs, popularQueries } = getAllLocalStorageData();
    const localDataCount = usageLogs.length + popularQueries.length;

    if (localDataCount === 0) {
      return {
        canMigrate: false,
        localDataCount: 0,
        supabaseConnected: false,
        tablesExist: false,
        errorMessage: '마이그레이션할 로컬 데이터가 없습니다.',
      };
    }

    // Supabase 연결 및 테이블 존재 확인
    const supabase = createClient();
    
    // 테이블 존재 확인을 위해 간단한 쿼리 실행
    const [usageLogsCheck, popularQueriesCheck] = await Promise.all([
      supabase.from('chatbot_usage_logs').select('id').limit(1),
      supabase.from('popular_queries').select('id').limit(1)
    ]);

    const tablesExist = !usageLogsCheck.error && !popularQueriesCheck.error;
    const supabaseConnected = true;

    return {
      canMigrate: tablesExist,
      localDataCount,
      supabaseConnected,
      tablesExist,
      errorMessage: tablesExist ? undefined : 'Supabase 테이블이 존재하지 않습니다. 먼저 테이블을 생성해주세요.',
    };

  } catch (error) {
    return {
      canMigrate: false,
      localDataCount: 0,
      supabaseConnected: false,
      tablesExist: false,
      errorMessage: `마이그레이션 가능성 확인 실패: ${error}`,
    };
  }
}

/**
 * 마이그레이션 미리보기 (실제 마이그레이션 없이 데이터 확인)
 */
export function previewMigrationData(): {
  usageLogs: ChatbotUsageLog[];
  popularQueries: PopularQuery[];
  summary: {
    totalUsageLogs: number;
    totalPopularQueries: number;
    oldestLog?: string;
    newestLog?: string;
    topQueries: Array<{ query: string; count: number }>;
  };
} {
  const { usageLogs, popularQueries } = getAllLocalStorageData();

  // 요약 정보 생성
  const summary = {
    totalUsageLogs: usageLogs.length,
    totalPopularQueries: popularQueries.length,
    oldestLog: usageLogs.length > 0 ? usageLogs[0]?.created_at : undefined,
    newestLog: usageLogs.length > 0 ? usageLogs[usageLogs.length - 1]?.created_at : undefined,
    topQueries: popularQueries
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map(q => ({ query: q.query, count: q.count })),
  };

  return {
    usageLogs,
    popularQueries,
    summary,
  };
}