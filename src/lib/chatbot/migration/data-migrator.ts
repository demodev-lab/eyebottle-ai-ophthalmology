/**
 * localStorage → Supabase 데이터 마이그레이션 도구
 * 기존 챗봇 데이터를 새 Supabase 스키마로 변환
 */

import {
  getChatbotConfig,
  upsertChatbotConfig,
  getUserChatbotConfig,
  updateUserFewShots,
  type ChatbotConfig,
  type UserChatbotConfig,
  type UserFewShot,
} from '../../database/chatbot-supabase';

import { LocalStorageManager } from '../storage/local-storage-manager';
import type {
  ChatbotSystemConfig,
  ChatbotProviderConfig,
} from '../storage/system-config-storage';
import type { ChatbotUserExample } from '../storage/examples-storage';

export interface MigrationResult {
  success: boolean;
  migratedItems: {
    systemConfig: boolean;
    userExamples: Record<string, number>; // userId -> 예시 개수
  };
  errors: string[];
  summary: string;
}

export interface LocalStorageData {
  systemConfig?: ChatbotSystemConfig;
  providerConfig?: ChatbotProviderConfig;
  userExamples: Record<string, ChatbotUserExample[]>;
}

export class DataMigrator {
  /**
   * localStorage에서 모든 챗봇 데이터 읽기
   */
  private readLocalStorageData(): LocalStorageData {
    const data: LocalStorageData = {
      userExamples: {},
    };

    try {
      // 시스템 설정 읽기
      const configManager = new LocalStorageManager<ChatbotSystemConfig>(
        'chatbot_config',
      );
      data.systemConfig = configManager.get('default') || undefined;

      // 제공자 설정 읽기
      const providerManager = new LocalStorageManager<ChatbotProviderConfig>(
        'chatbot_provider',
      );
      data.providerConfig = providerManager.get('default') || undefined;

      // 사용자 예시 읽기 (여러 사용자)
      const examplesManager = new LocalStorageManager<ChatbotUserExample[]>(
        'chatbot_examples',
      );
      const allKeys = examplesManager.getAllKeys();

      allKeys.forEach((key) => {
        const examples = examplesManager.get(key);
        if (examples && examples.length > 0) {
          const userId = examples[0]?.user_id || key;
          data.userExamples[userId] = examples;
        }
      });

      console.log('📖 localStorage 데이터 읽기 완료:', {
        hasSystemConfig: !!data.systemConfig,
        hasProviderConfig: !!data.providerConfig,
        userCount: Object.keys(data.userExamples).length,
      });
    } catch (error) {
      console.error('❌ localStorage 데이터 읽기 실패:', error);
    }

    return data;
  }

  /**
   * ChatbotSystemConfig를 Supabase ChatbotConfig로 변환
   */
  private convertSystemConfigToSupabase(
    systemConfig: ChatbotSystemConfig,
    providerConfig?: ChatbotProviderConfig,
  ): Partial<ChatbotConfig> {
    // medical_criteria 객체를 medical_standards JSONB 배열로 변환
    const medicalStandards = [
      {
        title: '시각장애 등급 기준',
        description: systemConfig.medical_criteria.disability,
        reference_url: '',
      },
      {
        title: '병역판정 시력 기준',
        description: systemConfig.medical_criteria.military,
        reference_url: '',
      },
      {
        title: '운전면허 시력 기준',
        description: systemConfig.medical_criteria.driving,
        reference_url: '',
      },
      {
        title: '외상 관련 진단 기준',
        description: systemConfig.medical_criteria.injury,
        reference_url: '',
      },
    ];

    return {
      name: 'default',
      system_prompt: systemConfig.system_prompt,
      medical_standards: medicalStandards,
      primary_provider: providerConfig?.primary_provider || 'gemini',
      provider_order: ['gemini', 'openai'],
    };
  }

  /**
   * ChatbotUserExample[]을 Supabase few_shots로 변환
   */
  private convertUserExamples(examples: ChatbotUserExample[]) {
    return examples
      .filter((example) => example.is_active)
      .sort((a, b) => a.order_index - b.order_index)
      .map((example) => ({
        id: example.id,
        input: example.input_example,
        output: example.output_example,
        category: example.category,
        title: example.title,
        tags: example.tags || [],
      }));
  }

  /**
   * 시스템 설정 마이그레이션
   */
  private async migrateSystemConfig(
    localData: LocalStorageData,
  ): Promise<boolean> {
    try {
      if (!localData.systemConfig) {
        console.log('⚠️ 마이그레이션할 시스템 설정이 없음');
        return true; // 에러는 아니므로 true
      }

      const supabaseConfig = this.convertSystemConfigToSupabase(
        localData.systemConfig,
        localData.providerConfig,
      );

      await upsertChatbotConfig(supabaseConfig);

      console.log('✅ 시스템 설정 마이그레이션 완료');
      return true;
    } catch (error) {
      console.error('❌ 시스템 설정 마이그레이션 실패:', error);
      return false;
    }
  }

  /**
   * 사용자 예시 마이그레이션
   */
  private async migrateUserExamples(
    localData: LocalStorageData,
  ): Promise<Record<string, number>> {
    const results: Record<string, number> = {};

    for (const [userId, examples] of Object.entries(localData.userExamples)) {
      try {
        if (!examples || examples.length === 0) {
          results[userId] = 0;
          continue;
        }

        const converted = this.convertUserExamples(examples);
        const updatedShots = await updateUserFewShots(userId, converted);

        results[userId] = updatedShots.length;
        console.log(
          `✅ 사용자 ${userId} 예시 마이그레이션 완료: ${updatedShots.length}개`,
        );
      } catch (error) {
        console.error(`❌ 사용자 ${userId} 예시 마이그레이션 실패:`, error);
        results[userId] = 0;
      }
    }

    return results;
  }

  /**
   * 전체 데이터 마이그레이션 실행
   */
  async migrateAll(): Promise<MigrationResult> {
    console.log('🚀 데이터 마이그레이션 시작...');

    const result: MigrationResult = {
      success: false,
      migratedItems: {
        systemConfig: false,
        userExamples: {},
      },
      errors: [],
      summary: '',
    };

    try {
      // 1. localStorage 데이터 읽기
      const localData = this.readLocalStorageData();

      if (
        !localData.systemConfig &&
        Object.keys(localData.userExamples).length === 0
      ) {
        result.success = true;
        result.summary = '마이그레이션할 데이터가 없습니다.';
        return result;
      }

      // 2. 시스템 설정 마이그레이션
      result.migratedItems.systemConfig = await this.migrateSystemConfig(
        localData,
      );
      if (!result.migratedItems.systemConfig) {
        result.errors.push('시스템 설정 마이그레이션 실패');
      }

      // 3. 사용자 예시 마이그레이션
      result.migratedItems.userExamples = await this.migrateUserExamples(
        localData,
      );

      // 4. 결과 정리
      const totalUsers = Object.keys(result.migratedItems.userExamples).length;
      const totalExamples = Object.values(
        result.migratedItems.userExamples,
      ).reduce((sum, count) => sum + count, 0);
      const failedUsers = Object.values(
        result.migratedItems.userExamples,
      ).filter((count) => count === 0).length;

      result.success = result.migratedItems.systemConfig && failedUsers === 0;
      result.summary = `
마이그레이션 완료:
- 시스템 설정: ${result.migratedItems.systemConfig ? '성공' : '실패'}
- 사용자 수: ${totalUsers}명
- 총 예시 수: ${totalExamples}개
- 실패한 사용자: ${failedUsers}명
      `.trim();

      if (result.success) {
        console.log('🎉 전체 데이터 마이그레이션 완료!');
      } else {
        console.warn('⚠️ 일부 데이터 마이그레이션 실패');
      }
    } catch (error) {
      console.error('❌ 데이터 마이그레이션 중 오류:', error);
      result.errors.push(`마이그레이션 오류: ${error}`);
      result.summary = '마이그레이션 중 오류가 발생했습니다.';
    }

    return result;
  }

  /**
   * 특정 사용자만 마이그레이션
   */
  async migrateUser(userId: string): Promise<MigrationResult> {
    console.log(`🚀 사용자 ${userId} 데이터 마이그레이션 시작...`);

    const result: MigrationResult = {
      success: false,
      migratedItems: {
        systemConfig: false,
        userExamples: {},
      },
      errors: [],
      summary: '',
    };

    try {
      const localData = this.readLocalStorageData();
      const userExamples = localData.userExamples[userId];

      if (!userExamples || userExamples.length === 0) {
        result.success = true;
        result.summary = `사용자 ${userId}의 마이그레이션할 데이터가 없습니다.`;
        return result;
      }

      const fewShots = this.convertUserExamples(userExamples);
      const updatedShots = await updateUserFewShots(userId, fewShots);

      result.migratedItems.userExamples[userId] = updatedShots.length;
      result.success = true;
      result.summary = `사용자 ${userId} 마이그레이션 완료: ${updatedShots.length}개 예시`;

      console.log(`✅ 사용자 ${userId} 마이그레이션 완료`);
    } catch (error) {
      console.error(`❌ 사용자 ${userId} 마이그레이션 실패:`, error);
      result.errors.push(`사용자 마이그레이션 오류: ${error}`);
      result.summary = '사용자 마이그레이션 중 오류가 발생했습니다.';
    }

    return result;
  }

  /**
   * 마이그레이션 상태 확인
   */
  async checkMigrationStatus(): Promise<{
    hasLocalData: boolean;
    hasSupabaseData: boolean;
    localDataSummary: {
      hasSystemConfig: boolean;
      userCount: number;
      totalExamples: number;
    };
    supabaseDataSummary: {
      hasSystemConfig: boolean;
    };
  }> {
    try {
      // localStorage 데이터 확인
      const localData = this.readLocalStorageData();
      const totalExamples = Object.values(localData.userExamples).reduce(
        (sum, examples) => sum + examples.length,
        0,
      );

      // Supabase 데이터 확인
      const supabaseConfig = await getChatbotConfig('default');

      return {
        hasLocalData:
          !!localData.systemConfig ||
          Object.keys(localData.userExamples).length > 0,
        hasSupabaseData: !!supabaseConfig,
        localDataSummary: {
          hasSystemConfig: !!localData.systemConfig,
          userCount: Object.keys(localData.userExamples).length,
          totalExamples,
        },
        supabaseDataSummary: {
          hasSystemConfig: !!supabaseConfig,
        },
      };
    } catch (error) {
      console.error('❌ 마이그레이션 상태 확인 실패:', error);
      return {
        hasLocalData: false,
        hasSupabaseData: false,
        localDataSummary: {
          hasSystemConfig: false,
          userCount: 0,
          totalExamples: 0,
        },
        supabaseDataSummary: { hasSystemConfig: false },
      };
    }
  }

  /**
   * localStorage 데이터 백업
   */
  createBackup(): string {
    try {
      const localData = this.readLocalStorageData();

      const backup = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        type: 'localStorage_backup',
        data: localData,
      };

      const backupJson = JSON.stringify(backup, null, 2);
      console.log('📦 localStorage 백업 생성 완료');

      return backupJson;
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      throw new Error('백업 생성에 실패했습니다');
    }
  }

  /**
   * 마이그레이션 후 localStorage 정리
   */
  async cleanupLocalStorage(): Promise<boolean> {
    try {
      console.log('🧹 localStorage 정리 시작...');

      // 시스템 설정 제거
      const configManager = new LocalStorageManager<ChatbotSystemConfig>(
        'chatbot_config',
      );
      configManager.clear();

      // 제공자 설정 제거
      const providerManager = new LocalStorageManager<ChatbotProviderConfig>(
        'chatbot_provider',
      );
      providerManager.clear();

      // 사용자 예시 제거
      const examplesManager = new LocalStorageManager<ChatbotUserExample[]>(
        'chatbot_examples',
      );
      examplesManager.clear();

      console.log('✅ localStorage 정리 완료');
      return true;
    } catch (error) {
      console.error('❌ localStorage 정리 실패:', error);
      return false;
    }
  }
}

/**
 * 데이터 마이그레이터 싱글톤 인스턴스
 */
export const dataMigrator = new DataMigrator();

/**
 * 간편한 마이그레이션 실행 함수
 */
export async function runMigration(): Promise<MigrationResult> {
  console.log('🚀 챗봇 데이터 마이그레이션 실행...');

  try {
    // 1. 마이그레이션 상태 확인
    const status = await dataMigrator.checkMigrationStatus();

    if (!status.hasLocalData) {
      return {
        success: true,
        migratedItems: { systemConfig: false, userExamples: {} },
        errors: [],
        summary: '마이그레이션할 localStorage 데이터가 없습니다.',
      };
    }

    // 2. 백업 생성
    const backup = dataMigrator.createBackup();
    console.log('📦 백업 생성됨 (필요시 로그에서 확인 가능)');

    // 3. 마이그레이션 실행
    const result = await dataMigrator.migrateAll();

    // 4. 성공시 localStorage 정리 (선택적)
    if (result.success) {
      console.log(
        '✨ 마이그레이션 성공! localStorage 정리를 원하면 dataMigrator.cleanupLocalStorage() 실행',
      );
    }

    return result;
  } catch (error) {
    console.error('❌ 마이그레이션 실행 실패:', error);
    return {
      success: false,
      migratedItems: { systemConfig: false, userExamples: {} },
      errors: [`마이그레이션 실행 오류: ${error}`],
      summary: '마이그레이션 실행 중 오류가 발생했습니다.',
    };
  }
}
