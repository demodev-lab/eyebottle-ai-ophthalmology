/**
 * 챗봇 V2 사용자 예시 스토리지 매니저
 * 사용자별 예시 데이터 관리 (Few-Shot Learning용)
 */

import { createStorageManager, LocalStorageManager } from './local-storage-manager';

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
  private examplesManager: LocalStorageManager<ChatbotV2UserExample[]>;
  private categoriesManager: LocalStorageManager<ExampleCategory[]>;

  constructor() {
    this.examplesManager = createStorageManager<ChatbotV2UserExample[]>('chatbotv2_examples');
    this.categoriesManager = createStorageManager<ExampleCategory[]>('chatbotv2_categories');
  }

  /**
   * 기본 카테고리 생성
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
   * 기본 예시 템플릿
   */
  private getDefaultTemplates(): ExampleTemplate[] {
    return [
      {
        category: 'surgery_certificate',
        title: '백내장 수술확인서',
        input_template: '백내장 수술 [환자명] [수술날짜] [수술부위]',
        output_template: `수술확인서

환자명: [환자명]
생년월일: [생년월일]
진단명: 백내장
수술명: 초음파유화술 + 인공수정체삽입술
수술일: [수술날짜]
수술부위: [수술부위]

위 환자는 상기 진단으로 수술을 시행하였음을 확인합니다.

[날짜]

[병원명]
원장 [의사명] (인)`,
        description: '백내장 수술 확인서 작성 예시'
      },
      {
        category: 'diagnosis_certificate',
        title: '녹내장 진단서',
        input_template: '녹내장 진단서 [환자명] [진단내용]',
        output_template: `진단서

환자명: [환자명]
생년월일: [생년월일]  
주소: [주소]

진단명: 원발성 개방각 녹내장

소견:
- 안압: 우안 [우안안압]mmHg, 좌안 [좌안안압]mmHg
- 시신경유두함몰: 우안 [우안비율], 좌안 [좌안비율]
- 시야검사: [시야검사결과]

치료계획: [치료내용]

[날짜]

[병원명]  
원장 [의사명] (인)`,
        description: '녹내장 진단서 작성 예시'
      },
      {
        category: 'prescription',
        title: '점안액 처방전',
        input_template: '점안액 처방 [약물명] [용법]',
        output_template: `처방전

환자명: [환자명]
생년월일: [생년월일]

처방 내역:
1. [약물명] [농도] [용량]
   - 용법: [용법용량]
   - 투약일수: [일수]일

주의사항:
- 냉장보관할 것
- 개봉 후 4주 이내 사용
- 점안 전 손을 깨끗이 씻을 것

[날짜]

[병원명]
원장 [의사명] (인)`,
        description: '안과 점안액 처방전 예시'
      }
    ];
  }

  /**
   * 사용자 예시 목록 조회
   */
  getUserExamples(userId: string): ChatbotV2UserExample[] {
    const examples = this.examplesManager.get(userId);
    
    if (!examples) {
      console.log(`📝 사용자 ${userId} 예시 데이터 없음`);
      return [];
    }
    
    return examples.sort((a, b) => a.order_index - b.order_index);
  }

  /**
   * 카테고리별 예시 조회
   */
  getExamplesByCategory(userId: string, category: string): ChatbotV2UserExample[] {
    const examples = this.getUserExamples(userId);
    return examples.filter(ex => ex.category === category && ex.is_active);
  }

  /**
   * 활성화된 예시만 조회 (챗봇 API에서 사용)
   */
  getActiveExamples(userId: string): ChatbotV2UserExample[] {
    const examples = this.getUserExamples(userId);
    return examples.filter(ex => ex.is_active);
  }

  /**
   * 예시 추가
   */
  addExample(userId: string, example: Omit<ChatbotV2UserExample, 'id' | 'user_id' | 'created_at' | 'updated_at'>): ChatbotV2UserExample {
    const examples = this.getUserExamples(userId);
    
    const newExample: ChatbotV2UserExample = {
      ...example,
      id: `example_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    examples.push(newExample);
    this.examplesManager.set(userId, examples);
    
    console.log(`✅ 예시 추가 완료: ${newExample.title}`);
    return newExample;
  }

  /**
   * 예시 수정
   */
  updateExample(userId: string, exampleId: string, updates: Partial<ChatbotV2UserExample>): ChatbotV2UserExample | null {
    const examples = this.getUserExamples(userId);
    const index = examples.findIndex(ex => ex.id === exampleId);
    
    if (index === -1) {
      console.error(`❌ 예시를 찾을 수 없음: ${exampleId}`);
      return null;
    }
    
    const updated: ChatbotV2UserExample = {
      ...examples[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    examples[index] = updated;
    this.examplesManager.set(userId, examples);
    
    console.log(`✅ 예시 수정 완료: ${updated.title}`);
    return updated;
  }

  /**
   * 예시 삭제
   */
  deleteExample(userId: string, exampleId: string): boolean {
    const examples = this.getUserExamples(userId);
    const index = examples.findIndex(ex => ex.id === exampleId);
    
    if (index === -1) {
      console.error(`❌ 예시를 찾을 수 없음: ${exampleId}`);
      return false;
    }
    
    const deleted = examples.splice(index, 1)[0];
    this.examplesManager.set(userId, examples);
    
    console.log(`🗑️ 예시 삭제 완료: ${deleted.title}`);
    return true;
  }

  /**
   * 예시 순서 변경
   */
  reorderExamples(userId: string, exampleIds: string[]): boolean {
    try {
      const examples = this.getUserExamples(userId);
      
      // 순서 업데이트
      exampleIds.forEach((id, index) => {
        const example = examples.find(ex => ex.id === id);
        if (example) {
          example.order_index = index;
          example.updated_at = new Date().toISOString();
        }
      });
      
      this.examplesManager.set(userId, examples);
      
      console.log(`🔄 예시 순서 변경 완료: ${exampleIds.length}개`);
      return true;
    } catch (error) {
      console.error('❌ 예시 순서 변경 실패:', error);
      return false;
    }
  }

  /**
   * 예시 활성화/비활성화
   */
  toggleExample(userId: string, exampleId: string): boolean {
    const example = this.getUserExamples(userId).find(ex => ex.id === exampleId);
    
    if (!example) {
      return false;
    }
    
    return this.updateExample(userId, exampleId, { is_active: !example.is_active }) !== null;
  }

  /**
   * 카테고리 목록 조회
   */
  getCategories(): ExampleCategory[] {
    let categories = this.categoriesManager.get('default');
    
    if (!categories) {
      console.log('📂 기본 카테고리 생성');
      categories = this.createDefaultCategories();
      this.categoriesManager.set('default', categories);
    }
    
    return categories.sort((a, b) => a.order_index - b.order_index);
  }

  /**
   * 템플릿에서 예시 생성
   */
  createExampleFromTemplate(userId: string, template: ExampleTemplate): ChatbotV2UserExample {
    return this.addExample(userId, {
      category: template.category,
      title: template.title,
      input_example: template.input_template,
      output_example: template.output_template,
      order_index: this.getUserExamples(userId).length,
      is_active: true,
      tags: [template.category]
    });
  }

  /**
   * 기본 템플릿 설치
   */
  installDefaultTemplates(userId: string): ChatbotV2UserExample[] {
    const templates = this.getDefaultTemplates();
    const installed: ChatbotV2UserExample[] = [];
    
    templates.forEach(template => {
      const example = this.createExampleFromTemplate(userId, template);
      installed.push(example);
    });
    
    console.log(`📦 기본 템플릿 설치 완료: ${installed.length}개`);
    return installed;
  }

  /**
   * 예시 일괄 가져오기 (JSON)
   */
  importExamples(userId: string, importData: string): ChatbotV2UserExample[] {
    try {
      const data = JSON.parse(importData);
      
      if (!Array.isArray(data)) {
        throw new Error('잘못된 데이터 형식입니다');
      }
      
      const imported: ChatbotV2UserExample[] = [];
      
      data.forEach((item: any) => {
        if (item.input_example && item.output_example) {
          const example = this.addExample(userId, {
            category: item.category || 'diagnosis_certificate',
            title: item.title || '가져온 예시',
            input_example: item.input_example,
            output_example: item.output_example,
            order_index: item.order_index || this.getUserExamples(userId).length,
            is_active: item.is_active !== false,
            tags: item.tags || []
          });
          
          imported.push(example);
        }
      });
      
      console.log(`📥 예시 가져오기 완료: ${imported.length}개`);
      return imported;
    } catch (error) {
      console.error('❌ 예시 가져오기 실패:', error);
      throw new Error('예시 가져오기에 실패했습니다');
    }
  }

  /**
   * 예시 일괄 내보내기 (JSON)
   */
  exportExamples(userId: string): string {
    try {
      const examples = this.getUserExamples(userId);
      
      const exportData = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        user_id: userId,
        examples: examples.map(ex => ({
          category: ex.category,
          title: ex.title,
          input_example: ex.input_example,
          output_example: ex.output_example,
          order_index: ex.order_index,
          is_active: ex.is_active,
          tags: ex.tags
        }))
      };
      
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('❌ 예시 내보내기 실패:', error);
      throw new Error('예시 내보내기에 실패했습니다');
    }
  }

  /**
   * 예시 검색
   */
  searchExamples(userId: string, query: string): ChatbotV2UserExample[] {
    const examples = this.getUserExamples(userId);
    const lowerQuery = query.toLowerCase();
    
    return examples.filter(ex => 
      ex.title.toLowerCase().includes(lowerQuery) ||
      ex.input_example.toLowerCase().includes(lowerQuery) ||
      ex.output_example.toLowerCase().includes(lowerQuery) ||
      ex.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * 사용자 데이터 초기화
   */
  clearUserData(userId: string): void {
    this.examplesManager.remove(userId);
    console.log(`🧹 사용자 ${userId} 예시 데이터 삭제 완료`);
  }

  /**
   * 통계 정보 조회
   */
  getStats(userId: string): {
    total: number;
    active: number;
    categories: Record<string, number>;
  } {
    const examples = this.getUserExamples(userId);
    const active = examples.filter(ex => ex.is_active);
    
    const categories: Record<string, number> = {};
    examples.forEach(ex => {
      categories[ex.category] = (categories[ex.category] || 0) + 1;
    });
    
    return {
      total: examples.length,
      active: active.length,
      categories
    };
  }
}

/**
 * 사용자 예시 스토리지 싱글톤 인스턴스
 */
export const examplesStorage = new ExamplesStorage();