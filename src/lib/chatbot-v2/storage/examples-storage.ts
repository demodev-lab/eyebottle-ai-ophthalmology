/**
 * 챗봇 V2 사용자 예시 스토리지 매니저
 * Supabase 기반으로 사용자별 예시 데이터 관리 (Few-Shot Learning용)
 */

import {
  getUserChatbotConfig,
  addUserFewShot,
  updateUserFewShots,
  type UserChatbotConfig
} from '../../database/chatbot-supabase';

export interface ChatbotV2UserExample {
  id: string;
  user_id: string;
  category: string;          // 수술확인서, 진단서, 처방전 등
  title: string;             // 예시 제목
  input_example: string;     // 입력 예시
  output_example: string;    // 출력 예시
  order_index: number;       // 정렬 순서
  is_active: boolean;        // 활성화 여부
  tags: string[];           // 태그 (검색용)
  created_at: string;
  updated_at: string;
}

export interface ExampleCategory {
  id: string;
  name: string;
  description: string;
  color: string;            // UI 색상
  icon: string;             // 아이콘 이름
  order_index: number;
}

export interface ExampleTemplate {
  category: string;
  title: string;
  input_template: string;
  output_template: string;
  description: string;
}

export class ExamplesStorage {
  /**
   * ChatbotV2UserExample을 Supabase few_shots 형식으로 변환
   */
  private convertExampleToFewShot(example: ChatbotV2UserExample) {
    return {
      input: example.input_example,
      output: example.output_example,
      category: example.category,
      title: example.title,
      tags: example.tags || []
    };
  }

  /**
   * Supabase few_shots를 ChatbotV2UserExample 형식으로 변환
   */
  private convertFewShotToExample(fewShot: any, userId: string, index: number): ChatbotV2UserExample {
    return {
      id: `${userId}_${index}`, // 임시 ID 생성
      user_id: userId,
      category: fewShot.category || 'general',
      title: fewShot.title || `예시 ${index + 1}`,
      input_example: fewShot.input || '',
      output_example: fewShot.output || '',
      order_index: index,
      is_active: true,
      tags: fewShot.tags || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 기본 카테고리 생성 (메모리에서만 관리)
   */
  private createDefaultCategories(): ExampleCategory[] {
    return [
      {
        id: 'surgery_certificate',
        name: '수술확인서',
        description: '수술 시행 확인을 위한 문서',
        color: '#3B82F6',
        icon: 'ScalpelIcon',
        order_index: 1
      },
      {
        id: 'diagnosis_certificate',
        name: '진단서',
        description: '질병 진단 관련 의료 문서',
        color: '#10B981',
        icon: 'DocumentTextIcon',
        order_index: 2
      },
      {
        id: 'prescription',
        name: '처방전',
        description: '약물 처방 관련 문서',
        color: '#F59E0B',
        icon: 'PillIcon',
        order_index: 3
      },
      {
        id: 'disability_certificate',
        name: '장애진단서',
        description: '장애 등급 판정을 위한 진단서',
        color: '#EF4444',
        icon: 'HeartIcon',
        order_index: 4
      },
      {
        id: 'military_certificate',
        name: '병역진단서',
        description: '병역 판정을 위한 의료 문서',
        color: '#8B5CF6',
        icon: 'ShieldCheckIcon',
        order_index: 5
      },
      {
        id: 'driving_certificate',
        name: '운전면허 진단서',
        description: '운전면허 발급/갱신용 진단서',
        color: '#06B6D4',
        icon: 'TruckIcon',
        order_index: 6
      }
    ];
  }

  /**
   * 카테고리 목록 조회 (메모리 기반)
   */
  getCategories(): ExampleCategory[] | Promise<ExampleCategory[]> {
    return this.createDefaultCategories();
  }

  /**
   * 사용자별 예시 조회 (동기/비동기 겸용)
   */
  getUserExamples(userId: string): ChatbotV2UserExample[] | Promise<ChatbotV2UserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getUserExamplesAsync(userId);
    }
    
    // 서버에서는 빈 배열 반환
    return [];
  }

  /**
   * 사용자별 예시 조회 (비동기 버전)
   */
  async getUserExamplesAsync(userId: string): Promise<ChatbotV2UserExample[]> {
    try {
      const userConfig = await getUserChatbotConfig(userId);
      
      if (!userConfig || !userConfig.few_shots) {
        return [];
      }
      
      // Supabase few_shots를 ChatbotV2UserExample 형식으로 변환
      return userConfig.few_shots.map((fewShot, index) => 
        this.convertFewShotToExample(fewShot, userId, index)
      );
    } catch (error) {
      console.error('❌ 사용자 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 카테고리별 예시 조회
   */
  getUserExamplesByCategory(userId: string, category: string): ChatbotV2UserExample[] | Promise<ChatbotV2UserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getUserExamplesByCategoryAsync(userId, category);
    }
    
    return [];
  }

  /**
   * 카테고리별 예시 조회 (비동기 버전)
   */
  async getUserExamplesByCategoryAsync(userId: string, category: string): Promise<ChatbotV2UserExample[]> {
    try {
      const allExamples = await this.getUserExamplesAsync(userId);
      return allExamples.filter(example => example.category === category);
    } catch (error) {
      console.error('❌ 카테고리별 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 활성 예시만 조회
   */
  getActiveExamples(userId: string): ChatbotV2UserExample[] | Promise<ChatbotV2UserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getActiveExamplesAsync(userId);
    }
    
    return [];
  }

  /**
   * 활성 예시만 조회 (비동기 버전)
   */
  async getActiveExamplesAsync(userId: string): Promise<ChatbotV2UserExample[]> {
    try {
      const allExamples = await this.getUserExamplesAsync(userId);
      return allExamples.filter(example => example.is_active);
    } catch (error) {
      console.error('❌ 활성 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 예시 추가
   */
  addExample(userId: string, example: Omit<ChatbotV2UserExample, 'id' | 'user_id' | 'created_at' | 'updated_at'>): ChatbotV2UserExample | Promise<ChatbotV2UserExample> {
    if (typeof window !== 'undefined') {
      return this.addExampleAsync(userId, example);
    }
    
    // 서버에서는 임시 객체 반환
    return {
      id: `temp_${Date.now()}`,
      user_id: userId,
      ...example,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 예시 추가 (비동기 버전)
   */
  async addExampleAsync(userId: string, example: Omit<ChatbotV2UserExample, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<ChatbotV2UserExample> {
    try {
      const fewShot = {
        input: example.input_example,
        output: example.output_example,
        category: example.category,
        title: example.title,
        tags: example.tags || []
      };

      const updatedConfig = await addUserFewShot(userId, fewShot);
      
      // 새로 추가된 예시를 반환 (마지막 항목)
      const newIndex = (updatedConfig.few_shots?.length || 1) - 1;
      const addedExample = this.convertFewShotToExample(fewShot, userId, newIndex);
      
      console.log('✅ 예시 추가 완료');
      return addedExample;
    } catch (error) {
      console.error('❌ 예시 추가 실패:', error);
      throw error;
    }
  }

  /**
   * 예시 업데이트
   */
  updateExample(userId: string, exampleId: string, updates: Partial<ChatbotV2UserExample>): ChatbotV2UserExample | Promise<ChatbotV2UserExample> {
    if (typeof window !== 'undefined') {
      return this.updateExampleAsync(userId, exampleId, updates);
    }
    
    // 서버에서는 업데이트된 임시 객체 반환
    return {
      id: exampleId,
      user_id: userId,
      category: updates.category || 'general',
      title: updates.title || '예시',
      input_example: updates.input_example || '',
      output_example: updates.output_example || '',
      order_index: updates.order_index || 0,
      is_active: updates.is_active !== undefined ? updates.is_active : true,
      tags: updates.tags || [],
      created_at: updates.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 예시 업데이트 (비동기 버전)
   */
  async updateExampleAsync(userId: string, exampleId: string, updates: Partial<ChatbotV2UserExample>): Promise<ChatbotV2UserExample> {
    try {
      // 현재 예시들을 가져와서 업데이트
      const currentExamples = await this.getUserExamplesAsync(userId);
      const exampleIndex = currentExamples.findIndex(ex => ex.id === exampleId);
      
      if (exampleIndex === -1) {
        throw new Error('예시를 찾을 수 없습니다');
      }
      
      // 업데이트된 예시 생성
      const updatedExample = { ...currentExamples[exampleIndex], ...updates, updated_at: new Date().toISOString() };
      
      // 전체 예시 배열 업데이트
      const updatedExamples = [...currentExamples];
      updatedExamples[exampleIndex] = updatedExample;
      
      // Supabase 형식으로 변환하여 저장
      const fewShots = updatedExamples.map(ex => this.convertExampleToFewShot(ex));
      await updateUserFewShots(userId, fewShots);
      
      console.log('✅ 예시 업데이트 완료');
      return updatedExample;
    } catch (error) {
      console.error('❌ 예시 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 예시 삭제
   */
  deleteExample(userId: string, exampleId: string): boolean | Promise<boolean> {
    if (typeof window !== 'undefined') {
      return this.deleteExampleAsync(userId, exampleId);
    }
    
    return true; // 서버에서는 항상 성공
  }

  /**
   * 예시 삭제 (비동기 버전)
   */
  async deleteExampleAsync(userId: string, exampleId: string): Promise<boolean> {
    try {
      // 현재 예시들을 가져와서 해당 예시 제거
      const currentExamples = await this.getUserExamplesAsync(userId);
      const filteredExamples = currentExamples.filter(ex => ex.id !== exampleId);
      
      if (filteredExamples.length === currentExamples.length) {
        throw new Error('삭제할 예시를 찾을 수 없습니다');
      }
      
      // Supabase 형식으로 변환하여 저장
      const fewShots = filteredExamples.map(ex => this.convertExampleToFewShot(ex));
      await updateUserFewShots(userId, fewShots);
      
      console.log('✅ 예시 삭제 완료');
      return true;
    } catch (error) {
      console.error('❌ 예시 삭제 실패:', error);
      return false;
    }
  }

  /**
   * 사용자 데이터 전체 삭제
   */
  clearUserData(userId: string): void | Promise<void> {
    if (typeof window !== 'undefined') {
      return this.clearUserDataAsync(userId);
    }
    
    console.log('🗑️ 사용자 데이터 삭제 요청됨 (백그라운드 처리)');
  }

  /**
   * 사용자 데이터 전체 삭제 (비동기 버전)
   */
  async clearUserDataAsync(userId: string): Promise<void> {
    try {
      await updateUserFewShots(userId, []);
      console.log('🗑️ 사용자 예시 데이터 전체 삭제 완료');
    } catch (error) {
      console.error('❌ 사용자 데이터 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 예시 순서 변경
   */
  reorderExamples(userId: string, exampleIds: string[]): ChatbotV2UserExample[] | Promise<ChatbotV2UserExample[]> {
    if (typeof window !== 'undefined') {
      return this.reorderExamplesAsync(userId, exampleIds);
    }
    
    return [];
  }

  /**
   * 예시 순서 변경 (비동기 버전)
   */
  async reorderExamplesAsync(userId: string, exampleIds: string[]): Promise<ChatbotV2UserExample[]> {
    try {
      const currentExamples = await this.getUserExamplesAsync(userId);
      
      // 새 순서에 따라 예시들을 재배열
      const reorderedExamples = exampleIds.map((id, newIndex) => {
        const example = currentExamples.find(ex => ex.id === id);
        if (!example) return null;
        
        return {
          ...example,
          order_index: newIndex,
          updated_at: new Date().toISOString()
        };
      }).filter(Boolean) as ChatbotV2UserExample[];
      
      // Supabase 형식으로 변환하여 저장
      const fewShots = reorderedExamples.map(ex => this.convertExampleToFewShot(ex));
      await updateUserFewShots(userId, fewShots);
      
      console.log('✅ 예시 순서 변경 완료');
      return reorderedExamples;
    } catch (error) {
      console.error('❌ 예시 순서 변경 실패:', error);
      return [];
    }
  }

  /**
   * 통계 정보 조회
   */
  getStats(userId: string): any | Promise<any> {
    if (typeof window !== 'undefined') {
      return this.getStatsAsync(userId);
    }
    
    return {
      total_examples: 0,
      active_examples: 0,
      categories: {},
      last_updated: new Date().toISOString()
    };
  }

  /**
   * 통계 정보 조회 (비동기 버전)
   */
  async getStatsAsync(userId: string): Promise<any> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const activeExamples = examples.filter(ex => ex.is_active);
      
      // 카테고리별 통계
      const categoryStats = examples.reduce((stats, example) => {
        stats[example.category] = (stats[example.category] || 0) + 1;
        return stats;
      }, {} as Record<string, number>);
      
      return {
        total_examples: examples.length,
        active_examples: activeExamples.length,
        categories: categoryStats,
        last_updated: examples.length > 0 
          ? Math.max(...examples.map(ex => new Date(ex.updated_at).getTime()))
          : Date.now()
      };
    } catch (error) {
      console.error('❌ 통계 조회 실패:', error);
      return {
        total_examples: 0,
        active_examples: 0,
        categories: {},
        last_updated: new Date().toISOString()
      };
    }
  }

  /**
   * 예시 검색
   */
  searchExamples(userId: string, query: string): ChatbotV2UserExample[] | Promise<ChatbotV2UserExample[]> {
    if (typeof window !== 'undefined') {
      return this.searchExamplesAsync(userId, query);
    }
    
    return [];
  }

  /**
   * 예시 검색 (비동기 버전)
   */
  async searchExamplesAsync(userId: string, query: string): Promise<ChatbotV2UserExample[]> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const lowercaseQuery = query.toLowerCase();
      
      return examples.filter(example => 
        example.title.toLowerCase().includes(lowercaseQuery) ||
        example.input_example.toLowerCase().includes(lowercaseQuery) ||
        example.output_example.toLowerCase().includes(lowercaseQuery) ||
        example.category.toLowerCase().includes(lowercaseQuery) ||
        example.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
      );
    } catch (error) {
      console.error('❌ 예시 검색 실패:', error);
      return [];
    }
  }

  /**
   * 백업 생성
   */
  createBackup(userId: string): string | Promise<string> {
    if (typeof window !== 'undefined') {
      return this.createBackupAsync(userId);
    }
    
    return JSON.stringify({
      version: '2.0',
      timestamp: new Date().toISOString(),
      user_id: userId,
      examples: [],
      categories: this.createDefaultCategories()
    }, null, 2);
  }

  /**
   * 백업 생성 (비동기 버전)
   */
  async createBackupAsync(userId: string): Promise<string> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const categories = this.createDefaultCategories();
      
      const backup = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        user_id: userId,
        examples,
        categories
      };
      
      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 백업 복원
   */
  restoreFromBackup(userId: string, backupData: string): void | Promise<void> {
    if (typeof window !== 'undefined') {
      return this.restoreFromBackupAsync(userId, backupData);
    }
    
    console.log('✅ 백업 복원 요청됨 (백그라운드 처리)');
  }

  /**
   * 백업 복원 (비동기 버전)
   */
  async restoreFromBackupAsync(userId: string, backupData: string): Promise<void> {
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.version || !backup.examples || backup.user_id !== userId) {
        throw new Error('잘못된 백업 형식이거나 사용자가 일치하지 않습니다');
      }
      
      // 백업의 예시들을 Supabase 형식으로 변환
      const fewShots = backup.examples.map((example: ChatbotV2UserExample) => 
        this.convertExampleToFewShot(example)
      );
      
      await updateUserFewShots(userId, fewShots);
      
      console.log('✅ 백업 복원 완료');
    } catch (error) {
      console.error('❌ 백업 복원 실패:', error);
      throw new Error('백업 복원에 실패했습니다');
    }
  }
}

/**
 * 예시 스토리지 싱글톤 인스턴스
 */
export const examplesStorage = new ExamplesStorage();