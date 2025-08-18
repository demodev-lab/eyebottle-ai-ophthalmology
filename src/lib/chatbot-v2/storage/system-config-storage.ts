/**
 * 챗봇 V2 시스템 설정 스토리지 매니저
 * 시스템 프롬프트, 의료 기준 정보, 제공자 설정 관리
 */

import { createStorageManager, LocalStorageManager } from './local-storage-manager';

export interface ChatbotV2SystemConfig {
  id: string;
  name: string;
  description?: string;
  system_prompt: string;
  medical_criteria: {
    disability: string;     // 장애진단 기준
    military: string;       // 병역판정 기준  
    driving: string;        // 운전면허 기준
    injury: string;         // 외상진단 기준
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatbotV2ProviderConfig {
  primary_provider: 'gemini' | 'openai';
  fallback_enabled: boolean;
  providers: {
    gemini: {
      model: string;
      max_tokens: number;
      temperature: number;
      is_available: boolean;
    };
    openai: {
      model: string;
      max_tokens: number;
      temperature: number;
      is_available: boolean;
    };
  };
  updated_at: string;
}

export class SystemConfigStorage {
  private configManager: LocalStorageManager<ChatbotV2SystemConfig>;
  private providerManager: LocalStorageManager<ChatbotV2ProviderConfig>;

  constructor() {
    this.configManager = createStorageManager<ChatbotV2SystemConfig>('chatbotv2_config');
    this.providerManager = createStorageManager<ChatbotV2ProviderConfig>('chatbotv2_provider');
  }

  /**
   * 기본 시스템 설정 생성
   */
  private createDefaultConfig(): ChatbotV2SystemConfig {
    return {
      id: 'default',
      name: '기본 시스템 설정',
      description: '챗봇 V2 기본 시스템 프롬프트 및 의료 기준',
      system_prompt: `당신은 안과 전문의의 진료보조 AI입니다.

주요 역할:
1. 한국어로 정확하고 전문적인 의료 문서를 작성합니다
2. 제공된 예시 형식을 정확히 따라 문서를 생성합니다
3. 의료진단서, 수술확인서, 처방전 등을 작성할 수 있습니다
4. 환자의 개인정보 보호를 최우선으로 합니다

작성 원칙:
- 제공된 예시의 형식과 문체를 정확히 따릅니다
- 의학적으로 정확한 용어를 사용합니다
- 법적 효력이 있는 문서임을 인지하고 신중하게 작성합니다
- 불명확한 정보가 있으면 반드시 확인을 요청합니다`,
      medical_criteria: {
        disability: `=== 시각장애 등급 기준 ===

시각장애 1급
- 좋은 눈의 시력이 0.02 이하인 자
- 두 눈의 시야가 각각 5도 이하인 자

시각장애 2급  
- 좋은 눈의 시력이 0.04 이하인 자
- 두 눈의 시야가 각각 10도 이하인 자

시각장애 3급
- 좋은 눈의 시력이 0.06 이하인 자
- 두 눈의 시야가 각각 20도 이하인 자

시각장애 4급
- 좋은 눈의 시력이 0.1 이하인 자
- 두 눈의 시야가 각각 30도 이하인 자

시각장애 5급
- 좋은 눈의 시력이 0.2 이하인 자
- 두 눈의 시야가 각각 40도 이하인 자

시각장애 6급
- 나쁜 눈의 시력이 0.02 이하인 자`,
        military: `=== 병역판정 시력 기준 ===

1급 (현역)
- 좋은 눈 0.8 이상, 나쁜 눈 0.6 이상

2급 (현역)  
- 좋은 눈 0.7 이상, 나쁜 눈 0.5 이상

3급 (현역)
- 좋은 눈 0.6 이상, 나쁜 눈 0.4 이상

4급 (보충역)
- 좋은 눈 0.5 이상, 나쁜 눈 0.3 이상
- 좋은 눈 0.4 이상, 나쁜 눈 0.2 이상

5급 (전시근로역)
- 좋은 눈 0.3 이상, 나쁜 눈 0.1 이상

6급 (병역면제)
- 좋은 눈 0.2 이하
- 나쁜 눈 0.1 이하`,
        driving: `=== 운전면허 시력 기준 ===

제1종 대형/특수
- 두 눈을 동시에 뜨고 0.8 이상
- 한 눈씩 각각 0.5 이상

제1종 보통
- 두 눈을 동시에 뜨고 0.7 이상  
- 한 눈씩 각각 0.4 이상

제2종 보통/소형
- 두 눈을 동시에 뜨고 0.5 이상
- 한 눈이 0.4 이하인 경우: 다른 눈이 0.7 이상

원동기장치자전거
- 두 눈을 동시에 뜨고 0.3 이상

색맹 기준
- 적색, 황색, 녹색을 구별할 수 있어야 함`,
        injury: `=== 외상 관련 진단 기준 ===

교통사고 관련
- 외상성 시신경손상
- 안와골절 (벽골절, 바닥골절)
- 안구파열 및 관통상
- 외상성 백내장
- 외상성 녹내장

산업재해 관련  
- 화학적 화상 (산, 알칼리)
- 열화상 (고온, 저온)
- 기계적 외상 (절단, 압박)
- 전기화상
- 방사선 손상

중증도 분류
- 경증: 일시적 시력저하, 경미한 상처
- 중등증: 지속적 시력저하, 수술 필요
- 중증: 영구적 시력손실, 안구적출 위험`
      },
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 기본 제공자 설정 생성
   */
  private createDefaultProviderConfig(): ChatbotV2ProviderConfig {
    return {
      primary_provider: 'gemini',
      fallback_enabled: true,
      providers: {
        gemini: {
          model: 'gemini-2.0-flash',
          max_tokens: 100000,
          temperature: 0.1,
          is_available: true
        },
        openai: {
          model: 'gpt-4o-mini',
          max_tokens: 100000,
          temperature: 0.1,
          is_available: true
        }
      },
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 시스템 설정 조회
   */
  getSystemConfig(): ChatbotV2SystemConfig {
    let config = this.configManager.get('default');
    
    if (!config) {
      console.log('📋 기본 시스템 설정 생성');
      config = this.createDefaultConfig();
      this.configManager.set('default', config);
    }
    
    return config;
  }

  /**
   * 시스템 설정 업데이트
   */
  updateSystemConfig(updates: Partial<ChatbotV2SystemConfig>): ChatbotV2SystemConfig {
    const current = this.getSystemConfig();
    
    const updated: ChatbotV2SystemConfig = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    this.configManager.set('default', updated);
    
    console.log('✅ 시스템 설정 업데이트 완료');
    return updated;
  }

  /**
   * 시스템 프롬프트만 업데이트
   */
  updateSystemPrompt(prompt: string): ChatbotV2SystemConfig {
    return this.updateSystemConfig({ system_prompt: prompt });
  }

  /**
   * 의료 기준 정보 업데이트
   */
  updateMedicalCriteria(criteria: Partial<ChatbotV2SystemConfig['medical_criteria']>): ChatbotV2SystemConfig {
    const current = this.getSystemConfig();
    
    return this.updateSystemConfig({
      medical_criteria: {
        ...current.medical_criteria,
        ...criteria
      }
    });
  }

  /**
   * 제공자 설정 조회
   */
  getProviderConfig(): ChatbotV2ProviderConfig {
    let config = this.providerManager.get('default');
    
    if (!config) {
      console.log('🔧 기본 제공자 설정 생성');
      config = this.createDefaultProviderConfig();
      this.providerManager.set('default', config);
    }
    
    return config;
  }

  /**
   * 제공자 설정 업데이트
   */
  updateProviderConfig(updates: Partial<ChatbotV2ProviderConfig>): ChatbotV2ProviderConfig {
    const current = this.getProviderConfig();
    
    const updated: ChatbotV2ProviderConfig = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    this.providerManager.set('default', updated);
    
    console.log('⚙️ 제공자 설정 업데이트 완료');
    return updated;
  }

  /**
   * 주 제공자 변경
   */
  setPrimaryProvider(provider: 'gemini' | 'openai'): ChatbotV2ProviderConfig {
    return this.updateProviderConfig({ primary_provider: provider });
  }

  /**
   * 제공자 상태 업데이트
   */
  updateProviderStatus(provider: 'gemini' | 'openai', isAvailable: boolean): ChatbotV2ProviderConfig {
    const current = this.getProviderConfig();
    
    return this.updateProviderConfig({
      providers: {
        ...current.providers,
        [provider]: {
          ...current.providers[provider],
          is_available: isAvailable
        }
      }
    });
  }

  /**
   * 설정 초기화
   */
  resetToDefaults(): void {
    const defaultConfig = this.createDefaultConfig();
    const defaultProviderConfig = this.createDefaultProviderConfig();
    
    this.configManager.set('default', defaultConfig);
    this.providerManager.set('default', defaultProviderConfig);
    
    console.log('🔄 설정이 기본값으로 초기화되었습니다');
  }

  /**
   * 설정 백업 생성
   */
  createBackup(): string {
    const systemConfig = this.getSystemConfig();
    const providerConfig = this.getProviderConfig();
    
    const backup = {
      version: '2.0',
      timestamp: new Date().toISOString(),
      system_config: systemConfig,
      provider_config: providerConfig
    };
    
    return JSON.stringify(backup, null, 2);
  }

  /**
   * 설정 복원
   */
  restoreFromBackup(backupData: string): void {
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.version || !backup.system_config || !backup.provider_config) {
        throw new Error('잘못된 백업 형식입니다');
      }
      
      this.configManager.set('default', backup.system_config);
      this.providerManager.set('default', backup.provider_config);
      
      console.log('✅ 설정 복원 완료');
    } catch (error) {
      console.error('❌ 설정 복원 실패:', error);
      throw new Error('설정 복원에 실패했습니다');
    }
  }

  /**
   * 의료 기준 정보를 파일에서 임포트
   */
  async importMedicalCriteriaFromFiles(): Promise<void> {
    try {
      // 실제 파일에서 읽어오는 로직은 나중에 구현
      // 현재는 기본값 사용
      console.log('📁 의료 기준 파일 임포트 기능은 추후 구현 예정');
    } catch (error) {
      console.error('❌ 의료 기준 임포트 실패:', error);
      throw new Error('의료 기준 임포트에 실패했습니다');
    }
  }
}

/**
 * 시스템 설정 스토리지 싱글톤 인스턴스
 */
export const systemConfigStorage = new SystemConfigStorage();