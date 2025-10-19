/**
 * 챗봇 V2 스토리지 시스템
 * localStorage 기반 (나중에 Supabase로 마이그레이션)
 */

export {
  LocalStorageManager,
  createStorageManager,
  type StorageInterface
} from './local-storage-manager';

export {
  SystemConfigStorage,
  systemConfigStorage,
  type ChatbotSystemConfig,
  type ChatbotProviderConfig
} from './system-config-storage';

export {
  ExamplesStorage,
  examplesStorage,
  type ChatbotUserExample,
  type ExampleCategory,
  type ExampleTemplate
} from './examples-storage';

// Import the instances for internal use
import { systemConfigStorage } from './system-config-storage';
import { examplesStorage } from './examples-storage';

/**
 * 통합 스토리지 매니저
 * 모든 스토리지 기능을 한 곳에서 접근
 */
export class ChatbotStorage {
  public readonly system = systemConfigStorage;
  public readonly systemConfig = systemConfigStorage;  // 별칭 추가
  public readonly examples = examplesStorage;

  /**
   * 전체 시스템 상태 확인 (비동기)
   */
  async getSystemStatus() {
    try {
      const systemConfig = await this.system.getSystemConfigAsync();
      const providerConfig = await this.system.getProviderConfigAsync();

      return {
        storage_type: 'supabase',
        system_config: {
          id: systemConfig.id,
          name: systemConfig.name,
          is_active: systemConfig.is_active,
          updated_at: systemConfig.updated_at
        },
        provider_config: {
          primary: providerConfig.primary_provider,
          fallback_enabled: providerConfig.fallback_enabled,
          gemini_available: providerConfig.providers.gemini.is_available,
          openai_available: providerConfig.providers.openai.is_available
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ 시스템 상태 확인 실패:', error);
      return null;
    }
  }

  /**
   * 사용자별 통계 정보
   */
  getUserStats(userId: string) {
    try {
      const exampleStats = this.examples.getStats(userId);
      
      return {
        user_id: userId,
        examples: exampleStats,
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ 사용자 통계 조회 실패:', error);
      return null;
    }
  }

  /**
   * 전체 데이터 백업
   */
  createFullBackup(userId?: string): string {
    try {
      const backup = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        system: {
          config: this.system.getSystemConfig(),
          provider: this.system.getProviderConfig()
        },
        users: userId ? {
          [userId]: {
            examples: this.examples.getUserExamples(userId),
            stats: this.examples.getStats(userId)
          }
        } : {}
      };
      
      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('❌ 전체 백업 생성 실패:', error);
      throw new Error('백업 생성에 실패했습니다');
    }
  }

  /**
   * 전체 데이터 복원
   */
  restoreFullBackup(backupData: string): void {
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.version || !backup.system) {
        throw new Error('잘못된 백업 형식입니다');
      }
      
      // 시스템 설정 복원
      if (backup.system.config) {
        this.system.updateSystemConfig(backup.system.config);
      }
      
      if (backup.system.provider) {
        this.system.updateProviderConfig(backup.system.provider);
      }
      
      // 사용자 데이터 복원 (있는 경우)
      if (backup.users && typeof backup.users === 'object') {
        Object.entries(backup.users).forEach(([userId, userData]: [string, any]) => {
          if (userData.examples && Array.isArray(userData.examples)) {
            // 기존 데이터 정리 후 복원
            this.examples.clearUserData(userId);
            
            userData.examples.forEach((example: any) => {
              this.examples.addExample(userId, {
                category: example.category,
                title: example.title,
                input_example: example.input_example,
                output_example: example.output_example,
                order_index: example.order_index,
                is_active: example.is_active,
                tags: example.tags || []
              });
            });
          }
        });
      }
      
      console.log('✅ 전체 백업 복원 완료');
    } catch (error) {
      console.error('❌ 전체 백업 복원 실패:', error);
      throw new Error('백업 복원에 실패했습니다');
    }
  }

  /**
   * 초기화 (개발/테스트용)
   */
  reset(): void {
    try {
      this.system.resetToDefaults();
      // 사용자 데이터는 별도로 관리되므로 여기서는 삭제하지 않음
      
      console.log('🔄 시스템 초기화 완료');
    } catch (error) {
      console.error('❌ 시스템 초기화 실패:', error);
      throw new Error('시스템 초기화에 실패했습니다');
    }
  }

  /**
   * 스토리지 사용량 정보
   */
  getStorageUsage(): {
    total_keys: number;
    estimated_size: string;
    breakdown: Record<string, number>;
  } {
    try {
      let totalKeys = 0;
      let totalSize = 0;
      const breakdown: Record<string, number> = {};
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('chatbot_')) {
          const value = localStorage.getItem(key) || '';
          const size = key.length + value.length;
          
          totalKeys++;
          totalSize += size;
          
          const prefix = key.split('_')[1] || 'unknown';
          breakdown[prefix] = (breakdown[prefix] || 0) + size;
        }
      }
      
      return {
        total_keys: totalKeys,
        estimated_size: `${(totalSize / 1024).toFixed(2)} KB`,
        breakdown
      };
    } catch (error) {
      console.error('❌ 스토리지 사용량 확인 실패:', error);
      return {
        total_keys: 0,
        estimated_size: '0 KB',
        breakdown: {}
      };
    }
  }
}

/**
 * 챗봇 V2 통합 스토리지 인스턴스
 */
export const chatbotStorage = new ChatbotStorage();