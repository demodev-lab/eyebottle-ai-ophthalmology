/**
 * 챗봇 V2 타입 정의
 */

// 시스템 설정 (DB용)
export interface ChatbotSystemConfig {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  system_prompt_path: string;
  medical_criteria_paths: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

// 시스템 설정 (localStorage용, 간단한 버전)
export interface SystemConfig {
  id: string;
  name: string;
  description?: string;
  system_prompt_path: string;
  medical_criteria_paths: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// 사용자 예시
export interface ChatbotUserExample {
  id: string;
  user_id: string;
  category: string;
  input_example: string;
  output_example: string;
  is_active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

// AI 제공자 설정
export interface ChatbotProvider {
  id: string;
  provider_name: 'gemini' | 'openai' | 'anthropic';
  priority: number;
  is_active?: boolean;
  api_key_env: string;
  api_key?: string; // 런타임에 실제 API 키 (서버 사이드 전용)
  model_name: string;
  model?: string; // 모델명 별칭
  enabled?: boolean; // 활성화 상태 별칭
  fallbackModel?: string; // 폴백 모델명
  max_tokens: number;
  temperature: number;
  max_retries?: number;
  timeout_ms: number;
  created_at?: string;
  updated_at?: string;
}

// 메시지
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    provider?: string;
    tokens?: number;
    processing_time?: number;
  };
}

// 병원 프로필 타입 (의사 정보)
export interface HospitalProfile {
  doctor_name: string;
  hospital_name: string;
  hospital_address: string;
  hospital_phone?: string;
  license_number?: string;
  logo_url?: string | null;
}

// 챗봇 요청
export interface ChatbotRequest {
  message: string;
  user_id: string;
  conversation_history?: ChatMessage[];
  provider_preference?: string;
  provider_settings?: {
    primary_provider?: 'gemini' | 'openai';
    fallback_enabled?: boolean;
  };
  // 클라이언트에서 전달하는 시스템 설정 (localStorage에서 읽은 값)
  systemConfig?: {
    system_prompt?: string;
    medical_criteria?: {
      disability?: string;
      military?: string;
      driving?: string;
      injury?: string;
    };
  };
  // 클라이언트에서 전달하는 활성 사용자 예시 (localStorage에서 읽은 값)
  user_examples?: ChatbotUserExample[];
  // 클라이언트에서 전달하는 병원/의사 정보 (Supabase에서 읽은 값)
  hospitalProfile?: HospitalProfile;
}

// 챗봇 응답
export interface ChatbotResponse {
  message: ChatMessage;
  provider_used: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    processing_time: number;
  };
  error?: string;
}

// 프롬프트 컴포넌트
export interface PromptComponents {
  system_prompt: string;
  medical_criteria: string[];
  user_examples: ChatbotUserExample[];
}

// Provider 응답 인터페이스
export interface ProviderResponse {
  content: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
  provider: string;
}

// Provider 에러
export interface ProviderError extends Error {
  provider: string;
  model?: string;
  retryable: boolean;
}

// 설정 업데이트 요청
export interface ConfigUpdateRequest {
  name?: string;
  description?: string;
  system_prompt_path?: string;
  medical_criteria_paths?: string[];
}

// 사용자 예시 생성/업데이트 요청
export interface ExampleRequest {
  category: string;
  input_example: string;
  output_example: string;
  order_index?: number;
}

// 제공자 설정 업데이트 요청
export interface ProviderUpdateRequest {
  priority?: number;
  is_active?: boolean;
  model_name?: string;
  max_tokens?: number;
  temperature?: number;
  max_retries?: number;
  timeout_ms?: number;
}