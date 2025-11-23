/**
 * 프롬프트 조합기
 * 파일 기반 시스템 프롬프트 + DB 사용자 예시 = Few-shot Learning 프롬프트
 */

import { examplesStorage } from '../storage';
import { getDefaultSystemPrompt, getDefaultMedicalCriteria } from '../config/server-config';
import type { PromptComponents, ChatbotUserExample, ChatbotRequest, HospitalProfile } from '../types';

/**
 * 전체 프롬프트 조합 (시스템 프롬프트 + 의료 기준 + Few-shot 예시 + 병원 정보)
 * @param userId 사용자 ID
 * @param passedSystemConfig 클라이언트에서 전달받은 시스템 설정 (optional)
 * @param passedExamples 클라이언트에서 전달받은 활성 사용자 예시 (optional)
 * @param hospitalProfile 클라이언트에서 전달받은 병원 프로필 (optional)
 */
export async function assembleFullPrompt(
  userId: string,
  passedSystemConfig?: ChatbotRequest['systemConfig'],
  passedExamples?: ChatbotUserExample[],
  hospitalProfile?: HospitalProfile
): Promise<string> {
  try {
    console.log(`🔧 프롬프트 조합 시작: ${userId}`);
    
    // 0. 시스템 프롬프트 결정 (전달값 우선)
    const systemPrompt = passedSystemConfig?.system_prompt || getDefaultSystemPrompt();
    console.log('🧩 시스템 프롬프트 사용:', {
      from: passedSystemConfig?.system_prompt ? 'client' : 'default',
      length: systemPrompt.length,
      head: systemPrompt.slice(0, 80)
    });
    
    // 1. 시스템 프롬프트를 최상단에 배치
    let fullPrompt = '## 세부 지침\n' + systemPrompt + '\n\n';
    
    // 2. 병원 정보 섹션 (있는 경우) - 최우선 지시사항
    if (hospitalProfile) {
      console.log('🏥 병원 프로필 정보 추가');
      fullPrompt += '## 🏥 병원 정보 (문서 작성 시 반드시 사용)\n\n';
      fullPrompt += `다음은 이 병원의 실제 정보입니다. 모든 의료 문서 작성 시 반드시 이 정보를 사용하세요:\n\n`;
      fullPrompt += `- **의사명**: ${hospitalProfile.doctor_name}\n`;
      fullPrompt += `- **병원명**: ${hospitalProfile.hospital_name}\n`;
      fullPrompt += `- **병원 주소**: ${hospitalProfile.hospital_address}\n`;
      if (hospitalProfile.hospital_phone) {
        fullPrompt += `- **전화번호**: ${hospitalProfile.hospital_phone}\n`;
      }
      if (hospitalProfile.license_number) {
        fullPrompt += `- **의사 면허번호**: ${hospitalProfile.license_number}\n`;
      }
      fullPrompt += '\n';
      fullPrompt += '🚨 **절대 규칙**: \n';
      fullPrompt += '- 문서 작성 시 위의 실제 병원 정보를 반드시 사용하세요\n';
      fullPrompt += '- [의사명], [병원명], [병원 주소] 같은 플레이스홀더를 절대 사용하지 마세요\n';
      fullPrompt += '- 영문 문서의 경우에도 위 정보를 영어로 번역해서 사용하세요\n\n';
    }
    
    // 3. 의료 기준 (전달값 우선)
    let medicalCriteriaSection = '';
    if (passedSystemConfig?.medical_criteria) {
      console.log('✨ 관리자 설정 의료 기준 사용');
      const medicalCriteria = Object.entries(passedSystemConfig.medical_criteria)
        .filter(([_key, value]) => value)
        .map(([key, value]) => {
          const title = key === 'disability' ? '장애진단' : 
                       key === 'military' ? '병역판정' : 
                       key === 'driving' ? '운전면허' : '외상진단';
          return `\n### ${title} 기준\n${value}`;
        })
        .join('\n');
      
      if (medicalCriteria) {
        medicalCriteriaSection = '## 의료 기준 정보' + medicalCriteria + '\n\n';
      }
    } else {
      console.log('📋 서버 기본 의료 기준 사용');
      medicalCriteriaSection = getDefaultMedicalCriteria() + '\n\n';
    }
    fullPrompt += medicalCriteriaSection;
    
    // 4. Few-shot 예시 (전달 예시 우선, 최대 3개) - 병원 정보로 플레이스홀더 치환
    const userExamples = (passedExamples && passedExamples.length > 0) 
      ? passedExamples 
      : await examplesStorage.getActiveExamples(userId);
    
    if (passedExamples?.length) {
      console.log(`📱 클라이언트 전달 예시 사용: ${passedExamples.length}개`);
    }
    
    if (userExamples.length > 0) {
      const limited = userExamples
        .sort((a, b) => a.order_index - b.order_index)
        .slice(0, 3);
      
      // 병원 정보로 플레이스홀더 치환
      const processedExamples = hospitalProfile ? replacePlaceholdersInExamples(limited, hospitalProfile) : limited;
      
      fullPrompt += buildFewShotSection(processedExamples) + '\n\n';
      console.log(`📚 활성 Few-shot 예시 ${limited.length}개 추가됨`);

      // 예시가 있는 경우 강조 문구 추가
      fullPrompt += '💡 **예시 활용 지침**:\n';
      fullPrompt += '- 위 예시들의 **문체, 형식, 구조**를 따라주세요\n';
      fullPrompt += '- 단, 예시에 플레이스홀더([의사명], [병원명] 등)가 있다면 **반드시 위의 실제 병원 정보**로 대체하세요\n';
      fullPrompt += '- 예시는 참고용이며, 실제 병원 정보가 최우선입니다\n';
    } else {
      console.log('📝 활성화된 사용자 예시 없음');
    }
    
    console.log(`✅ 프롬프트 조합 완료: ${fullPrompt.length}자`);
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
    
    // 1. 기본 시스템 프롬프트
    const basePrompt = getDefaultSystemPrompt() + '\n\n' + getDefaultMedicalCriteria();
    
    // 2. 특정 카테고리 예시만 가져오기 (Supabase 기반)
    const allExamples = await examplesStorage.getActiveExamples(userId);
    const categoryExamples = allExamples.filter(example => 
      example.category === category || (category === 'general' && !example.category)
    );
    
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
    // 1. 기본 시스템 프롬프트
    const systemPrompt = getBaseSystemPrompt();
    
    // 2. 의료 기준 (문자열 배열)
    const medicalCriteria = [
      '의료 정보의 정확성을 최우선으로 합니다',
      '환자 개인정보를 보호합니다',
      '불확실한 경우 명확히 표시합니다'
    ];
    
    // 3. 사용자 예시 (Supabase 기반)
    const userExamples = await examplesStorage.getActiveExamples(userId);
    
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
 * 플레이스홀더를 병원 정보로 치환
 */
function replacePlaceholdersInExamples(
  examples: ChatbotUserExample[], 
  hospitalProfile: HospitalProfile
): ChatbotUserExample[] {
  return examples.map(example => ({
    ...example,
    input_example: replacePlaceholders(example.input_example, hospitalProfile),
    output_example: replacePlaceholders(example.output_example, hospitalProfile)
  }));
}

/**
 * 텍스트 내 플레이스홀더 치환 (한글 + 영문 + 설명형)
 */
function replacePlaceholders(text: string, hospitalProfile: HospitalProfile): string {
  let result = text;

  // 의사명 관련 플레이스홀더
  result = result
    .replace(/\[의사명을 입력해주세요\]/g, hospitalProfile.doctor_name)
    .replace(/\[의사명\]/g, hospitalProfile.doctor_name)
    .replace(/\[Doctor's Name\]/gi, hospitalProfile.doctor_name)
    .replace(/\[Doctor Name\]/gi, hospitalProfile.doctor_name)
    .replace(/\[Physician Name\]/gi, hospitalProfile.doctor_name);

  // 병원명 관련 플레이스홀더
  result = result
    .replace(/\[병원명을 입력해주세요\]/g, hospitalProfile.hospital_name)
    .replace(/\[병원명\]/g, hospitalProfile.hospital_name)
    .replace(/\[Hospital Name\]/gi, hospitalProfile.hospital_name)
    .replace(/\[Clinic Name\]/gi, hospitalProfile.hospital_name);

  // 병원 주소 관련 플레이스홀더
  result = result
    .replace(/\[병원 영문 주소를 입력해주세요\]/g, hospitalProfile.hospital_address)
    .replace(/\[병원 주소를 입력해주세요\]/g, hospitalProfile.hospital_address)
    .replace(/\[병원 주소\]/g, hospitalProfile.hospital_address)
    .replace(/\[병원주소\]/g, hospitalProfile.hospital_address)
    .replace(/\[Hospital Address\]/gi, hospitalProfile.hospital_address)
    .replace(/\[Address\]/gi, hospitalProfile.hospital_address);

  // 전화번호 관련 플레이스홀더
  if (hospitalProfile.hospital_phone) {
    result = result
      .replace(/\[전화번호를 입력해주세요\]/g, hospitalProfile.hospital_phone)
      .replace(/\[전화번호\]/g, hospitalProfile.hospital_phone)
      .replace(/\[Phone Number\]/gi, hospitalProfile.hospital_phone)
      .replace(/\[Tel\]/gi, hospitalProfile.hospital_phone);
  }

  // 면허번호 관련 플레이스홀더
  if (hospitalProfile.license_number) {
    result = result
      .replace(/\[의사 면허번호를 입력해주세요\]/g, hospitalProfile.license_number)
      .replace(/\[의사 면허번호\]/g, hospitalProfile.license_number)
      .replace(/\[면허번호\]/g, hospitalProfile.license_number)
      .replace(/\[License Number\]/gi, hospitalProfile.license_number);
  }

  return result;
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