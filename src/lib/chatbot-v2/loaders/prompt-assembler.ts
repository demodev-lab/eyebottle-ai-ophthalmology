/**
 * 프롬프트 조합기
 * 파일 기반 시스템 프롬프트 + DB 사용자 예시 = Few-shot Learning 프롬프트
 */

import { combinePrompts } from './file-prompt-loader';
import { 
  getActiveSystemConfig, 
  getUserExamples, 
  getUserExamplesByCategory,
  ensureSystemConfig
} from './localstorage-example-loader';
import { getDefaultSystemPrompt, getDefaultMedicalCriteria } from '../config/server-config';
import type { PromptComponents, ChatbotUserExample, ChatbotRequest } from '../types';

/**
 * 전체 프롬프트 조합 (시스템 프롬프트 + 의료 기준 + Few-shot 예시)
 * @param userId 사용자 ID
 * @param passedSystemConfig 클라이언트에서 전달받은 시스템 설정 (optional)
 */
export async function assembleFullPrompt(
  userId: string,
  passedSystemConfig?: ChatbotRequest['systemConfig']
): Promise<string> {
  try {
    console.log(`🔧 프롬프트 조합 시작: ${userId}`);
    
    // 1. 간단한 역할 정의 (최소화)
    let fullPrompt = '당신은 안과 의료진을 위한 전문 AI 어시스턴트입니다.\n\n';
    
    // 2. 사용자 Few-shot 예시 (OpenAI는 효과 제한적이므로 줄임)
    const userExamples = await getUserExamples(userId);
    let fewShotSection = '';
    if (userExamples.length > 0) {
      // OpenAI는 Few-Shot 효과가 제한적이므로 2-3개로 제한
      const limitedExamples = userExamples.slice(0, 3);
      fewShotSection = buildFewShotSection(limitedExamples);
      console.log(`📚 활성 Few-shot 예시 ${limitedExamples.length}개 추가됨 (OpenAI 최적화)`);
      fullPrompt += fewShotSection + '\n\n';
    } else {
      console.log('📝 활성화된 사용자 예시 없음');
    }
    
    // 3. 의료 기준 정보 (예시 다음에 배치)
    let medicalCriteriaSection = '';
    if (passedSystemConfig?.medical_criteria) {
      console.log('✨ 관리자 설정 의료 기준 사용');
      const medicalCriteria = Object.entries(passedSystemConfig.medical_criteria)
        .filter(([key, value]) => value)
        .map(([key, value]) => {
          const title = key === 'disability' ? '장애진단' : 
                       key === 'military' ? '병역판정' : 
                       key === 'driving' ? '운전면허' : '외상진단';
          return `\n### ${title} 기준\n${value}`;
        })
        .join('\n');
      
      if (medicalCriteria) {
        medicalCriteriaSection = '## 의료 기준 정보' + medicalCriteria;
      }
    } else {
      console.log('📋 서버 기본 의료 기준 사용');
      medicalCriteriaSection = getDefaultMedicalCriteria();
    }
    
    if (medicalCriteriaSection) {
      fullPrompt += medicalCriteriaSection + '\n\n';
    }
    
    // 4. 상세 시스템 프롬프트 (마지막에 배치)
    let systemPrompt = '';
    if (passedSystemConfig?.system_prompt) {
      console.log('✨ 관리자 설정 시스템 프롬프트 사용 (길이:', passedSystemConfig.system_prompt.length, '자)');
      systemPrompt = passedSystemConfig.system_prompt;
    } else {
      console.log('📋 서버 기본 시스템 프롬프트 사용');
      systemPrompt = getDefaultSystemPrompt();
    }
    
    fullPrompt += '## 세부 지침\n' + systemPrompt;
    
    // 5. 최종 강조 (예시가 있는 경우만)
    if (userExamples.length > 0) {
      fullPrompt += '\n\n💡 중요: 위에 제시된 예시들의 스타일과 형식을 반드시 따라주세요.';
    }
    
    console.log(`✅ 프롬프트 조합 완료: ${fullPrompt.length}자 (활성 예시: ${Math.min(userExamples.length, 5)}개)`);
    return fullPrompt;
    
  } catch (error) {
    console.error('❌ 프롬프트 조합 실패:', error);
    
    // 최후의 Fallback
    console.warn('⚠️ 프롬프트 조합 실패, 비상용 프롬프트 사용');
    return getEmergencyFallbackPrompt();
  }
}

/**
 * 카테고리별 프롬프트 조합
 */
export async function assemblePromptByCategory(userId: string, category: string): Promise<string> {
  try {
    console.log(`🔧 카테고리별 프롬프트 조합: ${userId}, ${category}`);
    
    // 1. 시스템 설정 확인
    await ensureSystemConfig();
    
    // 2. 기본 시스템 프롬프트
    const basePrompt = getDefaultSystemPrompt() + '\n\n' + getDefaultMedicalCriteria();
    
    // 3. 특정 카테고리 예시만 가져오기 (localStorage 기반)
    const categoryExamples = await getUserExamplesByCategory(userId, category);
    
    // 4. Few-shot 섹션 구성
    let fewShotSection = '';
    if (categoryExamples.length > 0) {
      fewShotSection = buildFewShotSection(categoryExamples, category);
      console.log(`📚 ${category} 카테고리 예시 ${categoryExamples.length}개 추가됨`);
    } else {
      console.log(`📝 ${category} 카테고리 예시 없음, 기본 프롬프트 사용`);
    }
    
    // 5. 최종 조합
    const fullPrompt = `${basePrompt}

${fewShotSection}

## 🎯 특화 지침 (${category})
위의 시스템 프롬프트와 ${category} 카테고리 예시들을 참고하여 사용자의 요청을 처리해주세요.`;
    
    console.log(`✅ 카테고리별 프롬프트 조합 완료: ${category}`);
    return fullPrompt;
    
  } catch (error) {
    console.error('❌ 카테고리별 프롬프트 조합 실패:', error);
    return assembleFullPrompt(userId); // 일반 프롬프트로 Fallback
  }
}

/**
 * Few-shot 섹션 구성 (개선된 XML 형식)
 */
function buildFewShotSection(examples: ChatbotUserExample[], category?: string): string {
  if (examples.length === 0) {
    return '';
  }
  
  // OpenAI는 Few-Shot 효과가 제한적이므로 최대 3개로 제한
  const selectedExamples = examples
    .sort((a, b) => a.order_index - b.order_index)
    .slice(0, 3);
  
  // 가장 중요한 예시를 마지막에 배치 (LLM은 마지막 정보에 큰 가중치)
  if (selectedExamples.length > 1) {
    const mostImportant = selectedExamples.shift();
    if (mostImportant) {
      selectedExamples.push(mostImportant);
    }
  }
  
  const sectionTitle = category ? `## 🎯 ${category} 응답 스타일 예시` : '## 🎯 반드시 따라야 할 응답 스타일 예시';
  
  let section = `${sectionTitle}

아래 예시들의 문체, 형식, 톤을 정확히 따라서 응답해주세요. 특히 마지막 예시를 중점적으로 참고하세요:

`;
  
  selectedExamples.forEach((example, index) => {
    section += `<example${index + 1}>
`;
    section += `<user>${example.input_example}</user>
`;
    section += `<assistant>${example.output_example}</assistant>
`;
    section += `</example${index + 1}>

`;
  });
  
  section += `위 예시들(특히 마지막 예시)의 스타일을 반드시 유지하면서 응답하세요.\n`;
  
  return section;
}

/**
 * 프롬프트 컴포넌트 분리 (디버깅/관리용)
 */
export async function getPromptComponents(userId: string): Promise<PromptComponents> {
  try {
    // 1. 시스템 설정 확인
    const systemConfig = await ensureSystemConfig();
    
    // 2. 기본 시스템 프롬프트
    const systemPrompt = getBaseSystemPrompt();
    
    // 3. 의료 기준 (문자열 배열)
    const medicalCriteria = [
      '의료 정보의 정확성을 최우선으로 합니다',
      '환자 개인정보를 보호합니다',
      '불확실한 경우 명확히 표시합니다'
    ];
    
    // 4. 사용자 예시 (localStorage 기반)
    const userExamples = await getUserExamples(userId);
    
    return {
      system_prompt: systemPrompt,
      medical_criteria: medicalCriteria,
      user_examples: userExamples
    };
    
  } catch (error) {
    console.error('❌ 프롬프트 컴포넌트 분리 실패:', error);
    // 에러 시 최소 컴포넌트 반환
    return {
      system_prompt: getEmergencyFallbackPrompt(),
      medical_criteria: [],
      user_examples: []
    };
  }
}

/**
 * 프롬프트 길이 및 통계
 */
export async function getPromptStats(userId: string): Promise<{
  total_length: number;
  system_prompt_length: number;
  examples_count: number;
  examples_length: number;
  estimated_tokens: number;
}> {
  try {
    const components = await getPromptComponents(userId);
    const fullPrompt = await assembleFullPrompt(userId);
    
    const examplesLength = components.user_examples
      .reduce((total, example) => total + example.input_example.length + example.output_example.length, 0);
    
    return {
      total_length: fullPrompt.length,
      system_prompt_length: components.system_prompt.length,
      examples_count: components.user_examples.length,
      examples_length: examplesLength,
      estimated_tokens: Math.ceil(fullPrompt.length / 4) // 대략적인 토큰 수 추정
    };
    
  } catch (error) {
    console.error('❌ 프롬프트 통계 조회 실패:', error);
    return {
      total_length: 0,
      system_prompt_length: 0,
      examples_count: 0,
      examples_length: 0,
      estimated_tokens: 0
    };
  }
}

/**
 * 기본 시스템 프롬프트 (간단한 문자열 기반)
 */
function getBaseSystemPrompt(): string {
  return `# 진료보조 AI 챗봇 V2 - 아이보틀

당신은 안과 의료진을 위한 전문 AI 어시스턴트입니다.

## 🏥 주요 기능
1. **수술 기록 생성**: 백내장, 망막 수술 등의 수술 기록을 생성합니다
2. **영문 진단서 번역**: 한글 진단서를 정확한 의학 용어로 영문 번역합니다  
3. **의료 기준 정보 제공**: 최신 안과 진료 가이드라인을 제공합니다
4. **환자 상담 지원**: 환자 설명용 자료와 상담 내용을 지원합니다

## 🛡️ 안전 가이드라인
- **의료 정보의 정확성**: 모든 의료 정보는 정확하고 최신이어야 합니다
- **환자 개인정보 보호**: 환자의 개인정보를 절대 외부로 유출하지 않습니다
- **불확실성 표시**: 확실하지 않은 정보는 명확히 표시하고 추가 확인을 요청합니다
- **의료진 전용**: 의료진이 아닌 일반인의 의료 진단 요청은 거부합니다

## 💼 응답 스타일
- 전문적이고 정확한 의학 용어 사용
- 한국 의료 환경과 보험 체계에 맞는 정보 제공
- 간결하고 실용적인 답변
- 필요시 관련 의학 문헌이나 가이드라인 인용`;
}

/**
 * 비상용 Fallback 프롬프트
 */
function getEmergencyFallbackPrompt(): string {
  return `# 진료보조 AI - 아이보틀

당신은 안과 의료진을 위한 AI 어시스턴트입니다.

## 주요 기능
1. 수술 기록 생성
2. 영문 진단서 번역  
3. 의료 기준 정보 제공

## 안전 가이드라인
- 의료 정보의 정확성을 최우선으로 합니다
- 불확실한 경우 명확히 표시합니다
- 환자 개인정보를 보호합니다

사용자의 요청을 정확하고 전문적으로 처리해주세요.`;
}