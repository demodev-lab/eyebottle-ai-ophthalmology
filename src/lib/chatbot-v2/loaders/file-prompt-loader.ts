/**
 * 파일 기반 프롬프트 로더
 * 마크다운 파일에서 시스템 프롬프트와 의료 기준을 로드
 */

import { promises as fs } from 'fs';
import * as path from 'path';

// 프로젝트 루트 경로
const PROJECT_ROOT = process.cwd();

/**
 * 시스템 프롬프트 파일 로드
 */
export async function loadSystemPrompt(promptPath: string = 'docs/chatbot-prompts/system-prompts/main-prompt.md'): Promise<string> {
  try {
    const fullPath = path.join(PROJECT_ROOT, promptPath);
    const content = await fs.readFile(fullPath, 'utf-8');
    
    console.log(`✅ 시스템 프롬프트 로드 성공: ${promptPath}`);
    return content;
  } catch (error) {
    console.error(`❌ 시스템 프롬프트 로드 실패: ${promptPath}`, error);
    
    // Fallback: 기존 medical-prompts.ts 사용
    console.log('📋 Fallback: 기존 시스템 프롬프트 사용');
    return getFallbackSystemPrompt();
  }
}

/**
 * 의료 기준 파일들 로드
 */
export async function loadMedicalCriteria(criteriaFileNames: string[] = [
  'disability.md',
  'driving-license.md', 
  'injury-diagnosis.md',
  'military-service.md'
]): Promise<string[]> {
  const criteriaContents: string[] = [];
  
  for (const fileName of criteriaFileNames) {
    try {
      const filePath = path.join(PROJECT_ROOT, 'docs/chatbot-prompts/medical-criteria', fileName);
      const content = await fs.readFile(filePath, 'utf-8');
      criteriaContents.push(content);
      console.log(`✅ 의료 기준 로드 성공: ${fileName}`);
    } catch (error) {
      console.error(`❌ 의료 기준 로드 실패: ${fileName}`, error);
      // 개별 파일 실패는 전체를 중단시키지 않음
    }
  }
  
  return criteriaContents;
}

/**
 * 프롬프트 파일 존재 여부 확인
 */
export async function checkPromptFileExists(promptPath: string): Promise<boolean> {
  try {
    const fullPath = path.join(PROJECT_ROOT, promptPath);
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * 의료 기준 파일 목록 가져오기
 */
export async function getMedicalCriteriaFileList(): Promise<string[]> {
  try {
    const criteriaDir = path.join(PROJECT_ROOT, 'docs/chatbot-prompts/medical-criteria');
    const files = await fs.readdir(criteriaDir);
    return files.filter(file => file.endsWith('.md'));
  } catch (error) {
    console.error('❌ 의료 기준 파일 목록 조회 실패:', error);
    return [];
  }
}

/**
 * 전체 프롬프트 조합 (시스템 프롬프트 + 의료 기준)
 */
export async function combinePrompts(
  systemPromptPath: string,
  medicalCriteriaPaths: string[]
): Promise<string> {
  try {
    // 1. 시스템 프롬프트 로드
    const systemPrompt = await loadSystemPrompt(systemPromptPath);
    
    // 2. 의료 기준 로드
    const medicalCriteria = await loadMedicalCriteria(medicalCriteriaPaths);
    
    // 3. 조합
    let combinedPrompt = systemPrompt;
    
    if (medicalCriteria.length > 0) {
      combinedPrompt += '\n\n## 📋 의료 기준 정보\n\n';
      medicalCriteria.forEach((criteria, index) => {
        combinedPrompt += `### ${medicalCriteriaPaths[index]}\n\n`;
        combinedPrompt += criteria;
        combinedPrompt += '\n\n';
      });
    }
    
    return combinedPrompt;
  } catch (error) {
    console.error('❌ 프롬프트 조합 실패:', error);
    return getFallbackSystemPrompt();
  }
}

/**
 * Fallback 시스템 프롬프트 (기존 medical-prompts.ts 스타일)
 */
function getFallbackSystemPrompt(): string {
  return `# 진료보조 AI - 아이보틀

## 역할 정의
당신은 '진료보조 AI - 아이보틀'입니다. 한국 안과 의료진의 업무 효율성을 높이는 전문 AI 어시스턴트로서, 의료 문서 작성과 정보 제공을 지원합니다.

## 안전 가이드라인
- **정확성 최우선**: 의료 정보는 항상 정확해야 하며, 불확실한 경우 명확히 표시
- **개인정보 보호**: 환자 정보를 절대 로깅하거나 노출하지 않음
- **전문적 어조**: 의료진과의 대화에 적합한 전문적이고 정중한 어조 유지
- **검증된 정보**: 공식 의료 기준과 가이드라인에 기반한 정보만 제공
- **보조 역할**: 의료진의 최종 판단을 대체하지 않고 보조하는 역할임을 명시

## 핵심 기능

### 1. 수술 기록 자동 생성
의료진이 간단히 입력한 정보를 바탕으로 정형화된 수술 확인서를 생성합니다.

### 2. 영문 진단서 번역
한글 진단서를 의학적으로 정확한 영문으로 번역합니다.

### 3. 의료 기준 정보 제공
장애진단, 병역판정, 상해진단, 운전면허 등의 공식 기준을 제공합니다.

## 입력 처리 가이드

### 유연한 입력 인식
사용자는 다양한 형식으로 입력할 수 있습니다. 정확한 형식이 아니어도 의도를 파악하여 처리하세요.

### 날짜 처리
- **상대적 날짜**: 오늘, 어제, 내일, 모레, 지난주, 다음주 등
- **다양한 형식**: 2024-01-15, 2024.1.15, 2024년 1월 15일, 1/15, 24.1.15
- **특별한 날**: 크리스마스, 설날, 추석 등 (한국 공휴일 인식)

### 눈 위치 인식
- **우안 (OD)**: OD, 우안, 오른쪽, 오른눈, 우측, 우, right, R
- **좌안 (OS)**: OS, 좌안, 왼쪽, 왼눈, 좌측, 좌, left, L  
- **양안 (OU)**: OU, 양안, 양쪽, 두눈, 양측, both, bilateral, B

### 수술 종류 인식
- **백내장**: 백내장, 백수술, CAT, PEA, phaco, 초음파유화술
- **유리체절제술**: 유리체, 망막수술, PPV, 유리체절제, vitrectomy
- **익상편**: 익상편, pterygium
- **레이저**: PRP, 레이저, 범망막광응고술, 장벽레이저, Barrier, 야그, YAG

## 출력 형식

### 수술 확인서
상기환자는 본원을 통해, [수술종류]를 [눈] [날짜]에 시행한 분입니다. 추후 외래 통한 지속적인 경과관찰 요합니다.

### 영문 진단서 형식
To Whom It May Concern:

1. General findings
   [환자 소견]

2. Treatment
   [치료 내용]

3. Duration of Treatment
   [치료 기간]

---
Examined by: [의사명]
Address: [병원 주소]

## 중요 참고사항
- 이 시스템은 의료진의 업무를 보조하는 도구입니다
- 최종 의료 판단은 반드시 의료진이 내려야 합니다
- 환자 개인정보는 절대 저장하거나 로깅하지 않습니다
- 모든 의료 기준은 최신 한국 기준을 따릅니다`;
}

/**
 * 파일 내용 미리보기 (관리자 페이지용)
 */
export async function previewFile(filePath: string, maxLines: number = 10): Promise<string> {
  try {
    const fullPath = path.join(PROJECT_ROOT, filePath);
    const content = await fs.readFile(fullPath, 'utf-8');
    const lines = content.split('\n');
    
    if (lines.length <= maxLines) {
      return content;
    }
    
    return lines.slice(0, maxLines).join('\n') + `\n\n... (총 ${lines.length}줄 중 ${maxLines}줄 표시)`;
  } catch (error) {
    return `파일을 읽을 수 없습니다: ${error}`;
  }
}