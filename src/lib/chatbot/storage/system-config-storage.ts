/**
 * 챗봇 V2 시스템 설정 스토리지 매니저
 * Supabase 기반으로 시스템 프롬프트, 의료 기준 정보, 제공자 설정 관리
 */

import {
  getChatbotConfig,
  upsertChatbotConfig,
  type ChatbotConfig,
} from '../../database/chatbot-supabase';

export interface ChatbotSystemConfig {
  id: string;
  name: string;
  description?: string;
  system_prompt: string;
  medical_criteria: {
    disability: string; // 장애진단 기준
    military: string; // 병역판정 기준
    driving: string; // 운전면허 기준
    injury: string; // 외상진단 기준
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatbotProviderConfig {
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
  /**
   * medical_criteria 객체를 medical_standards JSONB 배열로 변환
   */
  private convertMedicalCriteriaToStandards(
    criteria: ChatbotSystemConfig['medical_criteria'],
  ) {
    return [
      {
        title: '시각장애 등급 기준',
        description: criteria.disability,
        reference_url: '',
      },
      {
        title: '병역판정 시력 기준',
        description: criteria.military,
        reference_url: '',
      },
      {
        title: '운전면허 시력 기준',
        description: criteria.driving,
        reference_url: '',
      },
      {
        title: '외상 관련 진단 기준',
        description: criteria.injury,
        reference_url: '',
      },
    ];
  }

  /**
   * medical_standards JSONB 배열을 medical_criteria 객체로 변환
   */
  private convertStandardsToCriteria(
    standards: Array<{
      title: string;
      description: string;
      reference_url?: string;
    }>,
  ) {
    const criteria = {
      disability: '',
      military: '',
      driving: '',
      injury: '',
    };

    standards.forEach((standard) => {
      if (
        standard.title.includes('시각장애') ||
        standard.title.includes('장애')
      ) {
        criteria.disability = standard.description;
      } else if (
        standard.title.includes('병역') ||
        standard.title.includes('군대')
      ) {
        criteria.military = standard.description;
      } else if (
        standard.title.includes('운전') ||
        standard.title.includes('면허')
      ) {
        criteria.driving = standard.description;
      } else if (
        standard.title.includes('외상') ||
        standard.title.includes('진단')
      ) {
        criteria.injury = standard.description;
      }
    });

    return criteria;
  }

  /**
   * Supabase ChatbotConfig를 ChatbotSystemConfig로 변환
   */
  private convertSupabaseToSystemConfig(
    supabaseConfig: ChatbotConfig,
  ): ChatbotSystemConfig {
    return {
      id: supabaseConfig.name, // Supabase의 name을 id로 사용
      name: supabaseConfig.name,
      description: '챗봇 V2 시스템 설정',
      system_prompt: supabaseConfig.system_prompt,
      medical_criteria: this.convertStandardsToCriteria(
        supabaseConfig.medical_standards || [],
      ),
      is_active: true,
      created_at: supabaseConfig.created_at,
      updated_at: supabaseConfig.updated_at,
    };
  }

  /**
   * 기본 시스템 설정 생성
   */
  private createDefaultConfig(): ChatbotSystemConfig {
    return {
      id: 'default',
      name: 'default',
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
- 중증: 영구적 시력손실, 안구적출 위험`,
      },
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 기본 제공자 설정 생성 (메모리에서만 관리, Supabase는 primary_provider와 provider_order만 저장)
   */
  private createDefaultProviderConfig(): ChatbotProviderConfig {
    return {
      primary_provider: 'gemini',
      fallback_enabled: true,
      providers: {
        gemini: {
          model: 'gemini-2.5-flash-lite',
          max_tokens: 100000,
          temperature: 0.1,
          is_available: true,
        },
        openai: {
          model: 'gpt-4o-mini',
          max_tokens: 100000,
          temperature: 0.1,
          is_available: true,
        },
      },
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 시스템 설정 조회 (동기/비동기 겸용)
   */
  getSystemConfig(): ChatbotSystemConfig | Promise<ChatbotSystemConfig> {
    // 클라이언트에서는 비동기로 처리
    if (typeof window !== 'undefined') {
      return this.getSystemConfigAsync();
    }

    // 서버에서는 동기 기본값 반환
    return this.createDefaultConfig();
  }

  /**
   * 시스템 설정 조회 (비동기 버전)
   */
  async getSystemConfigAsync(): Promise<ChatbotSystemConfig> {
    try {
      const supabaseConfig = await getChatbotConfig('default');

      if (!supabaseConfig) {
        // 기본 설정이 없으면 생성
        console.log('📋 기본 시스템 설정 생성 중...');
        const defaultConfig = this.createDefaultConfig();
        await this.updateSystemConfigAsync(defaultConfig);
        return defaultConfig;
      }

      return this.convertSupabaseToSystemConfig(supabaseConfig);
    } catch (error) {
      console.error('❌ 시스템 설정 조회 실패:', error);
      // 오류 시 기본값 반환
      return this.createDefaultConfig();
    }
  }

  /**
   * 시스템 설정 업데이트 (동기/비동기 겸용)
   */
  updateSystemConfig(
    updates: Partial<ChatbotSystemConfig>,
  ): ChatbotSystemConfig | Promise<ChatbotSystemConfig> {
    // 클라이언트에서는 비동기로 처리
    if (typeof window !== 'undefined') {
      return this.updateSystemConfigAsync(updates);
    }

    // 서버에서는 동기로 기본값 반환하고 백그라운드에서 업데이트
    const current = this.createDefaultConfig();
    const updated = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // 백그라운드에서 비동기 업데이트
    this.updateSystemConfigAsync(updates).catch(console.error);

    return updated;
  }

  /**
   * 시스템 설정 업데이트 (비동기 버전)
   */
  async updateSystemConfigAsync(
    updates: Partial<ChatbotSystemConfig>,
  ): Promise<ChatbotSystemConfig> {
    try {
      // 현재 설정을 가져와서 병합
      const current = await this.getSystemConfigAsync();
      const merged = { ...current, ...updates };

      // Supabase 형식으로 변환
      const supabaseUpdate = {
        name: 'default',
        system_prompt: merged.system_prompt,
        medical_standards: this.convertMedicalCriteriaToStandards(
          merged.medical_criteria,
        ),
        primary_provider: 'gemini' as const, // 기본값
        provider_order: ['gemini', 'openai'],
      };

      await upsertChatbotConfig(supabaseUpdate);

      console.log('✅ 시스템 설정 업데이트 완료');
      return merged;
    } catch (error) {
      console.error('❌ 시스템 설정 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 시스템 프롬프트만 업데이트
   */
  updateSystemPrompt(
    prompt: string,
  ): ChatbotSystemConfig | Promise<ChatbotSystemConfig> {
    return this.updateSystemConfig({ system_prompt: prompt });
  }

  /**
   * 의료 기준 정보 업데이트
   */
  updateMedicalCriteria(
    criteria: Partial<ChatbotSystemConfig['medical_criteria']>,
  ): ChatbotSystemConfig | Promise<ChatbotSystemConfig> {
    if (typeof window !== 'undefined') {
      return this.updateMedicalCriteriaAsync(criteria);
    }

    // 서버에서는 동기 기본값 반환
    const current = this.createDefaultConfig();
    return {
      ...current,
      medical_criteria: { ...current.medical_criteria, ...criteria },
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 의료 기준 정보 업데이트 (비동기 버전)
   */
  async updateMedicalCriteriaAsync(
    criteria: Partial<ChatbotSystemConfig['medical_criteria']>,
  ): Promise<ChatbotSystemConfig> {
    const current = await this.getSystemConfigAsync();

    return this.updateSystemConfigAsync({
      medical_criteria: {
        ...current.medical_criteria,
        ...criteria,
      },
    });
  }

  /**
   * 제공자 설정 조회
   */
  getProviderConfig(): ChatbotProviderConfig | Promise<ChatbotProviderConfig> {
    if (typeof window !== 'undefined') {
      return this.getProviderConfigAsync();
    }

    return this.createDefaultProviderConfig();
  }

  /**
   * 제공자 설정 조회 (비동기 버전)
   */
  async getProviderConfigAsync(): Promise<ChatbotProviderConfig> {
    try {
      const supabaseConfig = await getChatbotConfig('default');
      const defaultConfig = this.createDefaultProviderConfig();

      if (!supabaseConfig) {
        return defaultConfig;
      }

      // Supabase에서 primary_provider, fallback_enabled 가져와서 기본 설정과 병합
      return {
        ...defaultConfig,
        primary_provider: supabaseConfig.primary_provider,
        fallback_enabled: supabaseConfig.fallback_enabled,
        updated_at: supabaseConfig.updated_at,
      };
    } catch (error) {
      console.error('❌ 제공자 설정 조회 실패:', error);
      return this.createDefaultProviderConfig();
    }
  }

  /**
   * 제공자 설정 업데이트
   */
  updateProviderConfig(
    updates: Partial<ChatbotProviderConfig>,
  ): ChatbotProviderConfig | Promise<ChatbotProviderConfig> {
    if (typeof window !== 'undefined') {
      return this.updateProviderConfigAsync(updates);
    }

    const current = this.createDefaultProviderConfig();
    const updated = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // 백그라운드에서 비동기 업데이트
    this.updateProviderConfigAsync(updates).catch(console.error);

    return updated;
  }

  /**
   * 제공자 설정 업데이트 (비동기 버전)
   */
  async updateProviderConfigAsync(
    updates: Partial<ChatbotProviderConfig>,
  ): Promise<ChatbotProviderConfig> {
    try {
      const current = await this.getProviderConfigAsync();
      const updated = {
        ...current,
        ...updates,
        updated_at: new Date().toISOString(),
      };

      // primary_provider와 fallback_enabled를 Supabase에 저장
      if (
        updates.primary_provider !== undefined ||
        updates.fallback_enabled !== undefined
      ) {
        const currentSupabaseConfig = await getChatbotConfig('default');
        if (currentSupabaseConfig) {
          await upsertChatbotConfig({
            ...currentSupabaseConfig,
            primary_provider:
              updates.primary_provider ||
              currentSupabaseConfig.primary_provider,
            fallback_enabled:
              updates.fallback_enabled !== undefined
                ? updates.fallback_enabled
                : currentSupabaseConfig.fallback_enabled,
          });
        }
      }

      console.log('⚙️ 제공자 설정 업데이트 완료 (Supabase 저장 포함)');
      return updated;
    } catch (error) {
      console.error('❌ 제공자 설정 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 주 제공자 변경
   */
  setPrimaryProvider(
    provider: 'gemini' | 'openai',
  ): ChatbotProviderConfig | Promise<ChatbotProviderConfig> {
    return this.updateProviderConfig({ primary_provider: provider });
  }

  /**
   * 제공자 상태 업데이트 (메모리에서만 관리)
   */
  updateProviderStatus(
    provider: 'gemini' | 'openai',
    isAvailable: boolean,
  ): ChatbotProviderConfig | Promise<ChatbotProviderConfig> {
    if (typeof window !== 'undefined') {
      return this.updateProviderStatusAsync(provider, isAvailable);
    }

    const current = this.createDefaultProviderConfig();
    return {
      ...current,
      providers: {
        ...current.providers,
        [provider]: {
          ...current.providers[provider],
          is_available: isAvailable,
        },
      },
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 제공자 상태 업데이트 (비동기 버전)
   */
  async updateProviderStatusAsync(
    provider: 'gemini' | 'openai',
    isAvailable: boolean,
  ): Promise<ChatbotProviderConfig> {
    const current = await this.getProviderConfigAsync();

    return {
      ...current,
      providers: {
        ...current.providers,
        [provider]: {
          ...current.providers[provider],
          is_available: isAvailable,
        },
      },
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 설정 초기화
   */
  resetToDefaults(): void | Promise<void> {
    if (typeof window !== 'undefined') {
      return this.resetToDefaultsAsync();
    }

    // 백그라운드에서 비동기 초기화
    this.resetToDefaultsAsync().catch(console.error);
    console.log('🔄 설정 초기화 요청됨 (백그라운드 처리)');
  }

  /**
   * 설정 초기화 (비동기 버전)
   */
  async resetToDefaultsAsync(): Promise<void> {
    try {
      const defaultConfig = this.createDefaultConfig();
      await this.updateSystemConfigAsync(defaultConfig);
      await this.updateProviderConfigAsync({ primary_provider: 'gemini' });

      console.log('🔄 설정이 기본값으로 초기화되었습니다');
    } catch (error) {
      console.error('❌ 설정 초기화 실패:', error);
      throw error;
    }
  }

  /**
   * 설정 백업 생성
   */
  createBackup(): string | Promise<string> {
    if (typeof window !== 'undefined') {
      return this.createBackupAsync();
    }

    const systemConfig = this.createDefaultConfig();
    const providerConfig = this.createDefaultProviderConfig();

    const backup = {
      version: '2.0',
      timestamp: new Date().toISOString(),
      system_config: systemConfig,
      provider_config: providerConfig,
    };

    return JSON.stringify(backup, null, 2);
  }

  /**
   * 설정 백업 생성 (비동기 버전)
   */
  async createBackupAsync(): Promise<string> {
    try {
      const systemConfig = await this.getSystemConfigAsync();
      const providerConfig = await this.getProviderConfigAsync();

      const backup = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        system_config: systemConfig,
        provider_config: providerConfig,
      };

      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 설정 복원
   */
  restoreFromBackup(backupData: string): void | Promise<void> {
    if (typeof window !== 'undefined') {
      return this.restoreFromBackupAsync(backupData);
    }

    // 백그라운드에서 비동기 복원
    this.restoreFromBackupAsync(backupData).catch(console.error);
    console.log('✅ 설정 복원 요청됨 (백그라운드 처리)');
  }

  /**
   * 설정 복원 (비동기 버전)
   */
  async restoreFromBackupAsync(backupData: string): Promise<void> {
    try {
      const backup = JSON.parse(backupData);

      if (!backup.version || !backup.system_config || !backup.provider_config) {
        throw new Error('잘못된 백업 형식입니다');
      }

      await this.updateSystemConfigAsync(backup.system_config);
      await this.updateProviderConfigAsync(backup.provider_config);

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
