/**
 * 챗봇 V2 사용자 예시 스토리지 매니저
 * Supabase 기반으로 사용자별 예시 데이터 관리 (Few-Shot Learning용)
 */

import {
  getUserChatbotConfig,
  addUserFewShot,
  updateUserFewShots,
  deleteUserFewShot,
  resetUserChatbotConfig,
  type UserFewShot,
  type UserChatbotConfig,
} from '../../database/chatbot-supabase';

export interface ChatbotUserExample {
  id: string;
  user_id: string;
  category: string; // 수술확인서, 진단서, 처방전 등
  title: string; // 예시 제목
  input_example: string; // 입력 예시
  output_example: string; // 출력 예시
  order_index: number; // 정렬 순서
  is_active: boolean; // 활성화 여부
  tags: string[]; // 태그 (검색용)
  created_at: string;
  updated_at: string;
}

export interface ExampleCategory {
  id: string;
  name: string;
  description: string;
  color: string; // UI 색상
  icon: string; // 아이콘 이름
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
   * Supabase few_shots를 ChatbotUserExample 형식으로 변환
   */
  private mapFewShotToExample(fewShot: UserFewShot): ChatbotUserExample {
    return {
      id: fewShot.id,
      user_id: fewShot.user_id,
      category: fewShot.category || 'general',
      title: fewShot.title || '예시',
      input_example: fewShot.input,
      output_example: fewShot.output,
      order_index: 0,
      is_active: true,
      tags: fewShot.tags || [],
      created_at: fewShot.created_at,
      updated_at: fewShot.updated_at,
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
        order_index: 1,
      },
      {
        id: 'diagnosis_certificate',
        name: '진단서',
        description: '질병 진단 관련 의료 문서',
        color: '#10B981',
        icon: 'DocumentTextIcon',
        order_index: 2,
      },
      {
        id: 'prescription',
        name: '처방전',
        description: '약물 처방 관련 문서',
        color: '#F59E0B',
        icon: 'PillIcon',
        order_index: 3,
      },
      {
        id: 'disability_certificate',
        name: '장애진단서',
        description: '장애 등급 판정을 위한 진단서',
        color: '#EF4444',
        icon: 'HeartIcon',
        order_index: 4,
      },
      {
        id: 'military_certificate',
        name: '병역진단서',
        description: '병역 판정을 위한 의료 문서',
        color: '#8B5CF6',
        icon: 'ShieldCheckIcon',
        order_index: 5,
      },
      {
        id: 'driving_certificate',
        name: '운전면허 진단서',
        description: '운전면허 발급/갱신용 진단서',
        color: '#06B6D4',
        icon: 'TruckIcon',
        order_index: 6,
      },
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
  getUserExamples(
    userId: string,
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getUserExamplesAsync(userId);
    }

    // 서버에서는 빈 배열 반환
    return [];
  }

  /**
   * 사용자별 예시 조회 (비동기 버전)
   */
  async getUserExamplesAsync(userId: string): Promise<ChatbotUserExample[]> {
    try {
      const fewShots = await this.fetchFewShots(userId);
      if (fewShots.length === 0) {
        return [];
      }

      return fewShots.map((fewShot, index) => {
        const example = this.mapFewShotToExample(fewShot);
        example.order_index = index;
        return example;
      });
    } catch (error) {
      console.error('❌ 사용자 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 카테고리별 예시 조회
   */
  getUserExamplesByCategory(
    userId: string,
    category: string,
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getUserExamplesByCategoryAsync(userId, category);
    }

    return [];
  }

  /**
   * 카테고리별 예시 조회 (비동기 버전)
   */
  async getUserExamplesByCategoryAsync(
    userId: string,
    category: string,
  ): Promise<ChatbotUserExample[]> {
    try {
      const allExamples = await this.getUserExamplesAsync(userId);
      return allExamples.filter((example) => example.category === category);
    } catch (error) {
      console.error('❌ 카테고리별 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 활성 예시만 조회
   */
  getActiveExamples(
    userId: string,
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.getActiveExamplesAsync(userId);
    }

    return [];
  }

  /**
   * 활성 예시만 조회 (비동기 버전)
   */
  async getActiveExamplesAsync(userId: string): Promise<ChatbotUserExample[]> {
    try {
      const allExamples = await this.getUserExamplesAsync(userId);
      return allExamples.filter((example) => example.is_active);
    } catch (error) {
      console.error('❌ 활성 예시 조회 실패:', error);
      return [];
    }
  }

  /**
   * 예시 추가
   */
  addExample(
    userId: string,
    example: Omit<
      ChatbotUserExample,
      'id' | 'user_id' | 'created_at' | 'updated_at'
    >,
  ): ChatbotUserExample | Promise<ChatbotUserExample> {
    if (typeof window !== 'undefined') {
      return this.addExampleAsync(userId, example);
    }

    // 서버에서는 임시 객체 반환
    return {
      id: `temp_${Date.now()}`,
      user_id: userId,
      ...example,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 예시 추가 (비동기 버전) - 에러 핸들링 개선
   */
  async addExampleAsync(
    userId: string,
    example: Omit<
      ChatbotUserExample,
      'id' | 'user_id' | 'created_at' | 'updated_at'
    >,
  ): Promise<ChatbotUserExample> {
    try {
      // 입력 검증
      if (!userId || !example.input_example || !example.output_example) {
        throw new Error(
          '필수 정보가 누락되었습니다 (사용자 ID, 입력 예시, 출력 예시)',
        );
      }

      const addedFewShot = await addUserFewShot(userId, {
        input: example.input_example,
        output: example.output_example,
        category: example.category || 'general',
        title: example.title || '예시',
        tags: example.tags || [],
      });

      const addedExample = this.mapFewShotToExample(addedFewShot);
      addedExample.order_index = example.order_index;
      addedExample.is_active = example.is_active;

      console.log('✅ 예시 추가 완료');
      return addedExample;
    } catch (error) {
      console.error('❌ 예시 추가 실패:', error);
      // 상세한 에러 메시지 제공
      if (error instanceof Error) {
        if (error.message.includes('User with clerk_user_id')) {
          throw new Error(
            '사용자를 찾을 수 없습니다. 로그인 상태를 확인해주세요.',
          );
        } else if (error.message.includes('permission denied')) {
          throw new Error('데이터베이스 접근 권한이 없습니다.');
        } else if (
          error.message.includes('invalid input syntax for type uuid')
        ) {
          throw new Error('사용자 ID 형식이 올바르지 않습니다.');
        }
      }
      throw error;
    }
  }

  /**
   * 예시 업데이트
   */
  updateExample(
    userId: string,
    exampleId: string,
    updates: Partial<ChatbotUserExample>,
  ): ChatbotUserExample | Promise<ChatbotUserExample> {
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
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * 예시 업데이트 (비동기 버전)
   */
  async updateExampleAsync(
    userId: string,
    exampleId: string,
    updates: Partial<ChatbotUserExample>,
  ): Promise<ChatbotUserExample> {
    try {
      // 입력 검증
      if (!userId || !exampleId) {
        throw new Error('사용자 ID와 예시 ID가 필요합니다');
      }

      // 현재 예시들을 가져와서 업데이트
      const currentExamples = await this.getUserExamplesAsync(userId);
      const exampleIndex = currentExamples.findIndex(
        (ex) => ex.id === exampleId,
      );

      if (exampleIndex === -1) {
        throw new Error('예시를 찾을 수 없습니다');
      }

      // 업데이트된 예시 생성
      const updatedExample = {
        ...currentExamples[exampleIndex],
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const updatedShotList = await updateUserFewShots(userId, [
        {
          id: updatedExample.id,
          input: updatedExample.input_example,
          output: updatedExample.output_example,
          category: updatedExample.category,
          title: updatedExample.title,
          tags: updatedExample.tags,
        },
      ]);

      if (updatedShotList.length > 0) {
        const updatedShot = updatedShotList[0];
        updatedExample.updated_at = updatedShot.updated_at;
      }

      console.log('✅ 예시 업데이트 완료');
      return updatedExample;
    } catch (error) {
      console.error('❌ 예시 업데이트 실패:', error);
      if (error instanceof Error) {
        if (error.message.includes('User with clerk_user_id')) {
          throw new Error(
            '사용자를 찾을 수 없습니다. 로그인 상태를 확인해주세요.',
          );
        } else if (error.message.includes('permission denied')) {
          throw new Error('데이터베이스 접근 권한이 없습니다.');
        }
      }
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
  async deleteExampleAsync(
    userId: string,
    exampleId: string,
  ): Promise<boolean> {
    try {
      if (!userId || !exampleId) {
        throw new Error('사용자 ID와 예시 ID가 필요합니다');
      }

      const deleted = await deleteUserFewShot({
        clerkUserId: userId,
        fewShotId: exampleId,
      });

      if (!deleted) {
        throw new Error('Few-shot 삭제에 실패했습니다');
      }

      console.log('✅ 예시 삭제 완료');
      return true;
    } catch (error) {
      console.error('❌ 예시 삭제 실패:', error);
      if (error instanceof Error) {
        if (error.message.includes('User with clerk_user_id')) {
          throw new Error(
            '사용자를 찾을 수 없습니다. 로그인 상태를 확인해주세요.',
          );
        } else if (error.message.includes('permission denied')) {
          throw new Error('데이터베이스 접근 권한이 없습니다.');
        }
      }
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
      await resetUserChatbotConfig(userId);
      console.log('🗑️ 사용자 예시 데이터 전체 삭제 완료');
    } catch (error) {
      console.error('❌ 사용자 데이터 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 예시 순서 변경
   */
  reorderExamples(
    userId: string,
    exampleIds: string[],
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.reorderExamplesAsync(userId, exampleIds);
    }

    return [];
  }

  /**
   * 예시 순서 변경 (비동기 버전)
   */
  async reorderExamplesAsync(
    userId: string,
    exampleIds: string[],
  ): Promise<ChatbotUserExample[]> {
    try {
      const currentExamples = await this.getUserExamplesAsync(userId);

      // 새 순서에 따라 예시들을 재배열
      const reorderedExamples = exampleIds
        .map((id, newIndex) => {
          const example = currentExamples.find((ex) => ex.id === id);
          if (!example) return null;

          return {
            ...example,
            order_index: newIndex,
            updated_at: new Date().toISOString(),
          };
        })
        .filter(Boolean) as ChatbotUserExample[];

      // Supabase 형식으로 변환하여 저장
      const rangesToUpdate = reorderedExamples.map((ex) => ({
        id: ex.id,
        input: ex.input_example,
        output: ex.output_example,
        category: ex.category,
        title: ex.title,
        tags: ex.tags,
      }));

      await updateUserFewShots(userId, rangesToUpdate);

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
      last_updated: new Date().toISOString(),
    };
  }

  /**
   * 통계 정보 조회 (비동기 버전)
   */
  async getStatsAsync(userId: string): Promise<any> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const activeExamples = examples.filter((ex) => ex.is_active);

      // 카테고리별 통계
      const categoryStats = examples.reduce((stats, example) => {
        stats[example.category] = (stats[example.category] || 0) + 1;
        return stats;
      }, {} as Record<string, number>);

      return {
        total_examples: examples.length,
        active_examples: activeExamples.length,
        categories: categoryStats,
        last_updated:
          examples.length > 0
            ? Math.max(
                ...examples.map((ex) => new Date(ex.updated_at).getTime()),
              )
            : Date.now(),
      };
    } catch (error) {
      console.error('❌ 통계 조회 실패:', error);
      return {
        total_examples: 0,
        active_examples: 0,
        categories: {},
        last_updated: new Date().toISOString(),
      };
    }
  }

  /**
   * 예시 검색
   */
  searchExamples(
    userId: string,
    query: string,
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.searchExamplesAsync(userId, query);
    }

    return [];
  }

  /**
   * 예시 검색 (비동기 버전)
   */
  async searchExamplesAsync(
    userId: string,
    query: string,
  ): Promise<ChatbotUserExample[]> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const lowercaseQuery = query.toLowerCase();

      return examples.filter(
        (example) =>
          example.title.toLowerCase().includes(lowercaseQuery) ||
          example.input_example.toLowerCase().includes(lowercaseQuery) ||
          example.output_example.toLowerCase().includes(lowercaseQuery) ||
          example.category.toLowerCase().includes(lowercaseQuery) ||
          example.tags.some((tag) =>
            tag.toLowerCase().includes(lowercaseQuery),
          ),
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

    return JSON.stringify(
      {
        version: '2.0',
        timestamp: new Date().toISOString(),
        user_id: userId,
        examples: [],
        categories: this.createDefaultCategories(),
      },
      null,
      2,
    );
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
        categories,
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
  async restoreFromBackupAsync(
    userId: string,
    backupData: string,
  ): Promise<void> {
    try {
      const backup = JSON.parse(backupData);

      if (!backup.version || !backup.examples || backup.user_id !== userId) {
        throw new Error('잘못된 백업 형식이거나 사용자가 일치하지 않습니다');
      }

      await resetUserChatbotConfig(userId);

      for (const example of backup.examples as ChatbotUserExample[]) {
        await addUserFewShot(userId, {
          input: example.input_example,
          output: example.output_example,
          category: example.category,
          title: example.title,
          tags: example.tags,
        });
      }

      console.log('✅ 백업 복원 완료');
    } catch (error) {
      console.error('❌ 백업 복원 실패:', error);
      throw new Error('백업 복원에 실패했습니다');
    }
  }

  /**
   * 예시 활성화/비활성화 토글
   */
  toggleExample(userId: string, exampleId: string): boolean | Promise<boolean> {
    if (typeof window !== 'undefined') {
      return this.toggleExampleAsync(userId, exampleId);
    }

    return true; // 서버에서는 항상 성공
  }

  /**
   * 예시 활성화/비활성화 토글 (비동기 버전)
   */
  async toggleExampleAsync(
    userId: string,
    exampleId: string,
  ): Promise<boolean> {
    try {
      const currentExamples = await this.getUserExamplesAsync(userId);
      const targetIndex = currentExamples.findIndex(
        (ex) => ex.id === exampleId,
      );

      if (targetIndex === -1) {
        throw new Error('예시를 찾을 수 없습니다');
      }

      const updatedExample = {
        ...currentExamples[targetIndex],
        is_active: !currentExamples[targetIndex].is_active,
        updated_at: new Date().toISOString(),
      };

      const [updatedShot] = await updateUserFewShots(userId, [
        {
          id: updatedExample.id,
          input: updatedExample.input_example,
          output: updatedExample.output_example,
          category: updatedExample.category,
          title: updatedExample.title,
          tags: updatedExample.tags,
        },
      ]);

      if (updatedShot) {
        console.log('✅ 예시 상태 변경 완료');
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ 예시 상태 변경 실패:', error);
      return false;
    }
  }

  /**
   * 기본 예시 템플릿 설치
   */
  installDefaultTemplates(
    userId: string,
  ): ChatbotUserExample[] | Promise<ChatbotUserExample[]> {
    if (typeof window !== 'undefined') {
      return this.installDefaultTemplatesAsync(userId);
    }

    return []; // 서버에서는 빈 배열 반환
  }

  /**
   * 기본 예시 템플릿 설치 (비동기 버전)
   */
  async installDefaultTemplatesAsync(
    userId: string,
  ): Promise<ChatbotUserExample[]> {
    try {
      // 입력 검증
      if (!userId) {
        throw new Error('사용자 ID가 필요합니다');
      }

      const defaultTemplates: Omit<
        ChatbotUserExample,
        'id' | 'user_id' | 'created_at' | 'updated_at'
      >[] = [
        {
          category: 'diagnosis_certificate',
          title: '시력검사 결과 진단서 작성 예시',
          input_example: `환자가 시력 저하로 내원했습니다. 진단서를 작성해주세요.
환자명: 김철수
나이: 45세
주요 증상: 원거리 시력 저하, 눈의 피로감
검사 결과: 우안 0.3, 좌안 0.4 (나안 시력)`,
          output_example: `진단서

환자명: 김철수 (45세)
진단명: 굴절이상 (H52.9)
진료일: 2024년 1월 15일

소견:
- 나안시력: 우안 0.3, 좌안 0.4
- 양안 근시로 인한 시력저하 확인
- 안저검사상 특이소견 없음
- 교정시력: 우안 1.0, 좌안 1.0

치료 의견: 안경 처방 및 정기적인 시력 검진 권고

○○안과의원 원장 ○○○`,
          order_index: 0,
          is_active: true,
          tags: ['진단서', '시력', '굴절이상'],
        },
        {
          category: 'prescription',
          title: '안약 처방전 작성 예시',
          input_example: `안구건조증 환자의 처방전을 작성해주세요.
환자명: 이영희
나이: 55세
증상: 눈 건조함, 이물감, 충혈`,
          output_example: `처방전

환자명: 이영희 (55세)
진단명: 안구건조증 (H04.12)

처방:
1. 히알루론산 점안액 0.1% 1병 1일 4회 점안 30일분
2. 카르복시메틸셀룰로스 점안액 0.5% 1병 1일 6회 점안 30일분

사용법:
- 점안 전 손을 깨끗이 씻을 것
- 점안 후 1-2분간 눈을 감고 있을 것
- 렌즈 착용 시 제거 후 점안할 것

주의사항: 개봉 후 1개월 이내 사용, 냉장 보관

○○안과의원 ○○○`,
          order_index: 1,
          is_active: true,
          tags: ['처방전', '안구건조증', '점안액'],
        },
        {
          category: 'surgery_certificate',
          title: '백내장 수술확인서 작성 예시',
          input_example: `백내장 수술을 받은 환자의 수술확인서를 작성해주세요.
환자명: 박민수
수술일: 2024-01-20
수술명: 백내장적출술 및 인공수정체삽입술 (우안)`,
          output_example: `수술확인서

환자명: 박민수
수술일: 2024년 1월 20일
수술명: 백내장적출술 및 인공수정체삽입술 (우안)
진단명: 노인성 백내장 (H25.9)

수술 소견:
- 우안 노인성 백내장으로 초음파 유화술을 이용한 백내장적출술 시행
- 접힘식 인공수정체 (+20.0D) 삽입 완료
- 수술 합병증 없이 성공적으로 완료

입원기간: 당일 수술 (외래)
수술 후 경과: 양호

위와 같이 수술을 시행하였음을 확인합니다.

○○안과의원 원장 ○○○`,
          order_index: 2,
          is_active: true,
          tags: ['수술확인서', '백내장', '인공수정체'],
        },
      ];

      const installedExamples: ChatbotUserExample[] = [];

      for (let i = 0; i < defaultTemplates.length; i++) {
        const template = defaultTemplates[i];
        const addedExample = await this.addExampleAsync(userId, template);
        installedExamples.push(addedExample);
      }

      console.log(`✅ ${installedExamples.length}개의 기본 템플릿 설치 완료`);
      return installedExamples;
    } catch (error) {
      console.error('❌ 기본 템플릿 설치 실패:', error);
      if (error instanceof Error) {
        if (error.message.includes('User with clerk_user_id')) {
          throw new Error(
            '사용자를 찾을 수 없습니다. 로그인 상태를 확인해주세요.',
          );
        } else if (error.message.includes('permission denied')) {
          throw new Error('데이터베이스 접근 권한이 없습니다.');
        } else if (error.message.includes('필수 정보가 누락되었습니다')) {
          throw new Error('템플릿 데이터에 오류가 있습니다.');
        }
      }
      throw error;
    }
  }

  /**
   * 예시 데이터 JSON 내보내기
   */
  exportExamples(userId: string): string | Promise<string> {
    if (typeof window !== 'undefined') {
      return this.exportExamplesAsync(userId);
    }

    return JSON.stringify(
      {
        version: '2.0',
        timestamp: new Date().toISOString(),
        user_id: userId,
        examples: [],
      },
      null,
      2,
    );
  }

  /**
   * 예시 데이터 JSON 내보내기 (비동기 버전)
   */
  async exportExamplesAsync(userId: string): Promise<string> {
    try {
      const examples = await this.getUserExamplesAsync(userId);
      const categories = this.createDefaultCategories();

      const exportData = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        user_id: userId,
        examples,
        categories,
        stats: {
          total_examples: examples.length,
          active_examples: examples.filter((ex) => ex.is_active).length,
          categories_used: [...new Set(examples.map((ex) => ex.category))]
            .length,
        },
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('❌ 예시 내보내기 실패:', error);
      throw error;
    }
  }

  private async fetchFewShots(userId: string): Promise<UserFewShot[]> {
    try {
      const userData = await getUserChatbotConfig(userId);
      if (!userData) {
        return [];
      }

      return userData.few_shots;
    } catch (error) {
      console.error('❌ Few-shot 데이터 조회 실패:', error);
      return [];
    }
  }
}

/**
 * 예시 스토리지 싱글톤 인스턴스
 */
export const examplesStorage = new ExamplesStorage();
