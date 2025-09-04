/**
 * 클라이언트 측 챗봇 요청 준비 유틸리티
 * Supabase에서 활성 예시와 병원 프로필을 읽어 API 페이로드 구성
 */

import { examplesStorage } from '@/lib/chatbot-v2/storage';
import { getUserProfile } from '@/lib/supabase-storage';
import type { ChatbotRequest, ChatbotUserExample, HospitalProfile } from '@/lib/chatbot-v2/types';

/**
 * 병원 프로필 가져오기 (비동기)
 * Supabase에서 병원 정보를 가져와 HospitalProfile 형식으로 변환
 * 
 * @returns HospitalProfile 또는 undefined
 */
async function fetchHospitalProfile(): Promise<HospitalProfile | undefined> {
  if (typeof window === 'undefined') {
    return undefined;
  }
  
  try {
    const profile = await getUserProfile();
    if (!profile) {
      console.log('📋 병원 프로필 없음');
      return undefined;
    }
    
    // HospitalProfile 형식으로 변환
    const hospitalProfile: HospitalProfile = {
      doctor_name: profile.doctor_name || '',
      hospital_name: profile.hospital_name || '',
      hospital_address: profile.hospital_address || '',
      hospital_phone: profile.hospital_phone,
      license_number: profile.license_number,
      logo_url: profile.logo_url
    };
    
    console.log('🏥 병원 프로필 로드됨:', hospitalProfile.hospital_name);
    return hospitalProfile;
  } catch (error) {
    console.error('❌ 병원 프로필 로드 실패:', error);
    return undefined;
  }
}

/**
 * 챗봇 API 요청을 위한 페이로드 준비 (비동기 버전)
 * Supabase에서 활성 예시 + 병원 정보 포함
 * 
 * @param userId 사용자 ID
 * @param base 기본 요청 데이터 (메시지, 대화 기록 등)
 * @returns 완성된 ChatbotRequest 객체
 */
export async function prepareChatbotRequestAsync(
  userId: string,
  base: Pick<ChatbotRequest, 'message' | 'conversation_history' | 'provider_preference' | 'provider_settings' | 'systemConfig'>
): Promise<ChatbotRequest> {
  let userExamples: ChatbotUserExample[] = [];
  
  try {
    // Supabase에서 활성 예시 가져오기 (비동기)
    const examples = await examplesStorage.getActiveExamples(userId);
    userExamples = Array.isArray(examples) ? examples : [];
  } catch (error) {
    console.warn('⚠️ 사용자 예시 로드 실패, 빈 배열 사용:', error);
    userExamples = [];
  }
  
  // 병원 프로필 가져오기 (비동기)
  const hospitalProfile = await fetchHospitalProfile();
  
  // 완성된 요청 객체 반환
  return {
    user_id: userId,
    ...base,
    user_examples: userExamples,
    hospitalProfile
  };
}

/**
 * 챗봇 API 요청을 위한 페이로드 준비 (동기 버전 - 하위 호환성)
 * Supabase에서 활성 예시를 읽어 요청에 포함 (동기 호출)
 * 
 * @param userId 사용자 ID
 * @param base 기본 요청 데이터 (메시지, 대화 기록 등)
 * @returns 완성된 ChatbotRequest 객체
 */
export function prepareChatbotRequest(
  userId: string,
  base: Pick<ChatbotRequest, 'message' | 'conversation_history' | 'provider_preference' | 'provider_settings' | 'systemConfig'>
): ChatbotRequest {
  let userExamples: ChatbotUserExample[] = [];
  
  try {
    // Supabase에서 활성 예시 가져오기 (동기 호출 - 브라우저에서만)
    const examples = examplesStorage.getActiveExamples(userId);
    // Promise인 경우와 배열인 경우 모두 처리
    if (Array.isArray(examples)) {
      userExamples = examples;
    } else {
      // Promise인 경우 빈 배열 사용 (동기 호출에서는 처리 불가)
      console.warn('⚠️ 동기 호출에서 Promise 반환됨, 빈 배열 사용');
      userExamples = [];
    }
  } catch (error) {
    console.warn('⚠️ 사용자 예시 로드 실패, 빈 배열 사용:', error);
    userExamples = [];
  }
  
  // 완성된 요청 객체 반환 (병원 프로필은 비동기로만 가능)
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
