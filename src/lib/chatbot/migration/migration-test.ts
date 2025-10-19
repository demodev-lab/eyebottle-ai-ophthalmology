/**
 * 챗봇 V2 마이그레이션 테스트 스위트
 * localStorage → Supabase 마이그레이션 검증 및 데이터 무결성 테스트
 */

import {
  getChatbotConfig,
  getUserChatbotConfig,
  incrementUserChatbotUsage,
  addUserFewShot,
  updateUserFewShots,
} from '../../database/chatbot-supabase';

import { dataMigrator, runMigration } from './data-migrator';
import { systemConfigStorage } from '../storage/system-config-storage';
import { examplesStorage } from '../storage/examples-storage';
import { usageManager } from '../usage/usage-manager';

export interface TestResult {
  testName: string;
  success: boolean;
  error?: string;
  details?: any;
}

export interface MigrationTestResults {
  allPassed: boolean;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  results: TestResult[];
  summary: string;
}

export class MigrationTester {
  private testResults: TestResult[] = [];

  /**
   * 개별 테스트 실행
   */
  private async runTest(
    testName: string,
    testFn: () => Promise<void>,
  ): Promise<void> {
    console.log(`🧪 실행 중: ${testName}`);

    try {
      await testFn();
      this.testResults.push({
        testName,
        success: true,
      });
      console.log(`✅ ${testName} - 성공`);
    } catch (error) {
      this.testResults.push({
        testName,
        success: false,
        error: error instanceof Error ? error.message : String(error),
      });
      console.error(`❌ ${testName} - 실패:`, error);
    }
  }

  /**
   * Supabase 연결 테스트
   */
  private async testSupabaseConnection(): Promise<void> {
    const config = await getChatbotConfig('default');
    if (!config) {
      // 기본 설정이 없으면 생성 테스트
      const testConfig = {
        name: 'default',
        system_prompt: '테스트 프롬프트',
        medical_standards: [],
        primary_provider: 'gemini' as const,
        provider_order: ['gemini', 'openai'],
      };

      // 설정이 생성되는지 확인 (실제로 생성하지는 않음)
      console.log('📝 기본 설정이 없음 - 마이그레이션 시 생성될 예정');
    } else {
      console.log('✅ 기본 설정 존재:', config.name);
    }
  }

  /**
   * 시스템 설정 스토리지 테스트
   */
  private async testSystemConfigStorage(): Promise<void> {
    // 시스템 설정 조회
    const config = await systemConfigStorage.getSystemConfigAsync();
    if (!config) {
      throw new Error('시스템 설정 조회 실패');
    }

    console.log('📋 시스템 설정:', {
      id: config.id,
      hasPrompt: !!config.system_prompt,
      hasCriteria: !!config.medical_criteria,
    });

    // 제공자 설정 조회
    const providerConfig = await systemConfigStorage.getProviderConfigAsync();
    if (!providerConfig) {
      throw new Error('제공자 설정 조회 실패');
    }

    console.log('🔧 제공자 설정:', {
      primary: providerConfig.primary_provider,
      gemini: providerConfig.providers.gemini.is_available,
      openai: providerConfig.providers.openai.is_available,
    });
  }

  /**
   * 예시 스토리지 테스트
   */
  private async testExamplesStorage(): Promise<void> {
    const testUserId = 'test-user-' + Date.now();

    // 빈 예시 리스트 확인
    const emptyExamples = await examplesStorage.getUserExamplesAsync(
      testUserId,
    );
    if (!Array.isArray(emptyExamples) || emptyExamples.length > 0) {
      throw new Error('새 사용자의 예시 리스트가 빈 배열이 아님');
    }

    // 예시 추가 테스트
    const newExample = {
      category: 'test',
      title: '테스트 예시',
      input_example: '테스트 입력',
      output_example: '테스트 출력',
      order_index: 0,
      is_active: true,
      tags: ['test'],
    };

    const addedExample = await examplesStorage.addExampleAsync(
      testUserId,
      newExample,
    );
    if (!addedExample || addedExample.title !== newExample.title) {
      throw new Error('예시 추가 실패');
    }

    // 예시 조회 테스트
    const examples = await examplesStorage.getUserExamplesAsync(testUserId);
    if (!Array.isArray(examples) || examples.length !== 1) {
      throw new Error('예시 조회 실패 - 예상 개수 1개');
    }

    console.log('📝 예시 스토리지 테스트 성공:', {
      userId: testUserId,
      exampleCount: examples.length,
    });

    // 정리
    await examplesStorage.clearUserDataAsync(testUserId);
  }

  /**
   * 사용량 매니저 테스트
   */
  private async testUsageManager(): Promise<void> {
    const testUserId = 'usage-test-user-' + Date.now();

    // 초기 사용량 확인
    const initialUsage = await usageManager.getCurrentUsage(testUserId);
    if (initialUsage.count !== 0) {
      throw new Error('새 사용자의 초기 사용량이 0이 아님');
    }

    // 사용량 증가 테스트
    const incrementResult = await usageManager.incrementUsage(testUserId);
    if (!incrementResult.canUse || incrementResult.usage.count !== 1) {
      throw new Error('사용량 증가 실패');
    }

    // 사용량 한도 체크
    const checkResult = await usageManager.checkUsageLimit(testUserId);
    if (!checkResult.canUse || checkResult.usage.count !== 1) {
      throw new Error('사용량 체크 실패');
    }

    console.log('📊 사용량 매니저 테스트 성공:', {
      userId: testUserId,
      currentUsage: checkResult.usage.count,
      dailyLimit: checkResult.usage.dailyLimit,
    });
  }

  /**
   * 데이터 변환 테스트
   */
  private async testDataConversion(): Promise<void> {
    const testUserId = 'conversion-test-' + Date.now();

    // 테스트용 few-shot 데이터
    const testFewShots = [
      {
        input: '수술확인서 발급 요청',
        output: '백내장 수술확인서가 발급되었습니다.',
        category: 'surgery_certificate',
        title: '백내장 수술확인서',
        tags: ['수술', '백내장'],
      },
      {
        input: '진단서 작성 요청',
        output: '안과 진단서가 작성되었습니다.',
        category: 'diagnosis_certificate',
        title: '안과 진단서',
        tags: ['진단', '안과'],
      },
    ];

    const savedShots = await updateUserFewShots(
      testUserId,
      testFewShots.map((shot) => ({
        id: crypto.randomUUID(),
        input: shot.input,
        output: shot.output,
        category: shot.category,
        title: shot.title,
        tags: shot.tags,
      })),
    );

    const retrievedExamples = await examplesStorage.getUserExamplesAsync(
      testUserId,
    );

    if (retrievedExamples.length !== savedShots.length) {
      throw new Error(
        `예시 개수 불일치: 예상 ${savedShots.length}, 실제 ${retrievedExamples.length}`,
      );
    }

    const firstExample = retrievedExamples[0];
    if (
      firstExample.input_example !== savedShots[0].input ||
      firstExample.output_example !== savedShots[0].output
    ) {
      throw new Error('데이터 변환 후 내용 불일치');
    }

    console.log('🔄 데이터 변환 테스트 성공:', {
      userId: testUserId,
      originalCount: savedShots.length,
      convertedCount: retrievedExamples.length,
    });

    await updateUserFewShots(
      testUserId,
      savedShots.map((shot) => ({ id: shot.id })),
    );
  }

  /**
   * 마이그레이션 상태 확인 테스트
   */
  private async testMigrationStatus(): Promise<void> {
    const status = await dataMigrator.checkMigrationStatus();

    console.log('📊 마이그레이션 상태:', {
      hasLocalData: status.hasLocalData,
      hasSupabaseData: status.hasSupabaseData,
      localUserCount: status.localDataSummary.userCount,
      localTotalExamples: status.localDataSummary.totalExamples,
    });

    // 상태 확인이 에러 없이 실행되면 성공
    if (
      typeof status.hasLocalData !== 'boolean' ||
      typeof status.hasSupabaseData !== 'boolean'
    ) {
      throw new Error('마이그레이션 상태 형식 오류');
    }
  }

  /**
   * 전체 테스트 실행
   */
  async runAllTests(): Promise<MigrationTestResults> {
    console.log('🚀 챗봇 V2 마이그레이션 테스트 시작...');
    this.testResults = [];

    // 각 테스트 실행
    await this.runTest('Supabase 연결 테스트', () =>
      this.testSupabaseConnection(),
    );
    await this.runTest('시스템 설정 스토리지 테스트', () =>
      this.testSystemConfigStorage(),
    );
    await this.runTest('예시 스토리지 테스트', () =>
      this.testExamplesStorage(),
    );
    await this.runTest('사용량 매니저 테스트', () => this.testUsageManager());
    await this.runTest('데이터 변환 테스트', () => this.testDataConversion());
    await this.runTest('마이그레이션 상태 확인 테스트', () =>
      this.testMigrationStatus(),
    );

    // 결과 집계
    const passedTests = this.testResults.filter((r) => r.success).length;
    const failedTests = this.testResults.filter((r) => !r.success).length;
    const allPassed = failedTests === 0;

    const summary = allPassed
      ? `🎉 모든 테스트 통과! (${passedTests}/${this.testResults.length})`
      : `⚠️ ${failedTests}개 테스트 실패 (${passedTests}/${this.testResults.length} 통과)`;

    console.log(summary);

    return {
      allPassed,
      totalTests: this.testResults.length,
      passedTests,
      failedTests,
      results: this.testResults,
      summary,
    };
  }

  /**
   * 특정 테스트만 실행
   */
  async runSpecificTest(testName: string): Promise<TestResult> {
    console.log(`🎯 단일 테스트 실행: ${testName}`);

    this.testResults = [];

    switch (testName) {
      case 'supabase':
        await this.runTest('Supabase 연결 테스트', () =>
          this.testSupabaseConnection(),
        );
        break;
      case 'system':
        await this.runTest('시스템 설정 스토리지 테스트', () =>
          this.testSystemConfigStorage(),
        );
        break;
      case 'examples':
        await this.runTest('예시 스토리지 테스트', () =>
          this.testExamplesStorage(),
        );
        break;
      case 'usage':
        await this.runTest('사용량 매니저 테스트', () =>
          this.testUsageManager(),
        );
        break;
      case 'conversion':
        await this.runTest('데이터 변환 테스트', () =>
          this.testDataConversion(),
        );
        break;
      case 'status':
        await this.runTest('마이그레이션 상태 확인 테스트', () =>
          this.testMigrationStatus(),
        );
        break;
      default:
        throw new Error(`알 수 없는 테스트: ${testName}`);
    }

    return (
      this.testResults[0] || {
        testName,
        success: false,
        error: '테스트 실행되지 않음',
      }
    );
  }
}

/**
 * 마이그레이션 테스터 싱글톤 인스턴스
 */
export const migrationTester = new MigrationTester();

/**
 * 간편한 전체 테스트 실행 함수
 */
export async function testMigration(): Promise<MigrationTestResults> {
  console.log('🧪 챗봇 V2 마이그레이션 테스트 실행...');

  try {
    return await migrationTester.runAllTests();
  } catch (error) {
    console.error('❌ 테스트 실행 중 오류:', error);
    return {
      allPassed: false,
      totalTests: 0,
      passedTests: 0,
      failedTests: 1,
      results: [
        {
          testName: '테스트 실행',
          success: false,
          error: error instanceof Error ? error.message : String(error),
        },
      ],
      summary: '테스트 실행 중 오류 발생',
    };
  }
}

/**
 * 간편한 마이그레이션 + 테스트 실행 함수
 */
export async function migrateAndTest(): Promise<{
  migration: any;
  test: MigrationTestResults;
}> {
  console.log('🚀 마이그레이션 + 테스트 통합 실행...');

  try {
    // 1. 마이그레이션 실행
    console.log('1️⃣ 마이그레이션 실행 중...');
    const migrationResult = await runMigration();
    console.log('✅ 마이그레이션 완료:', migrationResult.summary);

    // 2. 테스트 실행
    console.log('2️⃣ 테스트 실행 중...');
    const testResult = await testMigration();
    console.log('✅ 테스트 완료:', testResult.summary);

    return {
      migration: migrationResult,
      test: testResult,
    };
  } catch (error) {
    console.error('❌ 마이그레이션 + 테스트 실행 실패:', error);
    throw error;
  }
}
