/**
 * 프롬프트 로더
 * medical-prompts.ts와 연동하여 시스템 프롬프트 관리
 */

import { getFullSystemPrompt } from './medical-prompts';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * 메인 시스템 프롬프트 파일 로드 시도
 * 성공하면 파일 내용 반환, 실패하면 null 반환
 */
export async function loadMainPromptFile(): Promise<string | null> {
  try {
    const promptPath = path.join(process.cwd(), 'docs/chatbot-prompts/system-prompts/main-prompt.md');
    const content = await fs.readFile(promptPath, 'utf-8');
    return content;
  } catch (error) {
    console.log('메인 프롬프트 파일을 찾을 수 없어 내장 프롬프트를 사용합니다.');
    return null;
  }
}

/**
 * 전체 시스템 프롬프트 구성
 * 우선순위:
 * 1. 파일 시스템의 main-prompt.md 파일
 * 2. medical-prompts.ts의 getFullSystemPrompt() 함수
 */
export async function buildFullSystemPrompt(): Promise<string> {
  // 먼저 파일 시스템에서 메인 프롬프트 파일을 로드 시도
  const filePrompt = await loadMainPromptFile();
  
  if (filePrompt) {
    // 파일이 있으면 파일 내용 사용
    return filePrompt;
  }
  
  // 파일이 없으면 medical-prompts.ts의 함수 사용
  // 이 함수는 의료 기준과 localStorage 템플릿을 모두 포함
  return getFullSystemPrompt();
}

