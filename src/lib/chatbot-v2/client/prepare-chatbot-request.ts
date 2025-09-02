/**
 * 클라이언트 측 챗봇 요청 준비 유틸리티
 * localStorage에서 활성 예시를 읽어 API 페이로드 구성
 */

import { examplesStorage } from '@/lib/chatbot-v2/storage';
import type { ChatbotRequest, ChatbotUserExample } from '@/lib/chatbot-v2/types';

/**
 * 챗봇 API 요청을 위한 페이로드 준비
 * localStorage에서 활성 예시를 읽어 요청에 포함
 * 
 * @param userId 사용자 ID
 * @param base 기본 요청 데이터 (메시지, 대화 기록 등)
 * @returns 완성된 ChatbotRequest 객체
 */
export function prepareChatbotRequest(
  userId: string,
  base: Pick<ChatbotRequest, 'message' | 'conversation_history' | 'provider_preference' | 'provider_settings' | 'systemConfig'>
): ChatbotRequest {
  // 클라이언트 환경에서만 localStorage 접근
  let userExamples: ChatbotUserExample[] = [];
  
  if (typeof window !== 'undefined') {
    try {
      // localStorage에서 활성 예시 가져오기
      userExamples = examplesStorage.getActiveExamples(userId);
    } catch (error) {
      // 에러 발생 시 빈 배열 사용 (기본값)
      userExamples = [];
    }
  }
  
  // 완성된 요청 객체 반환
  return {
    user_id: userId,
    ...base,
    user_examples: userExamples
  };
}

/**
 * 간편한 챗봇 요청 준비 (메시지만 사용)
 * 
 * @param userId 사용자 ID
 * @param message 사용자 메시지
 * @returns 완성된 ChatbotRequest 객체
 */
export function prepareSimpleChatbotRequest(
  userId: string,
  message: string
): ChatbotRequest {
  return prepareChatbotRequest(userId, {
    message,
    conversation_history: []
  });
}
