/**
 * 아이보틀 AI 진료보조 챗봇 타입 정의
 * @version 2.0.0
 * @description 의료진의 업무를 돕는 AI 어시스턴트 타입 시스템
 */

// ============================================
// 기본 타입
// ============================================

/** AI 제공자 */
export type AIProvider = 'anthropic' | 'openai' | 'gemini';

/** 사용자 역할 */
export type UserRole = 'admin' | 'doctor' | 'nurse' | 'staff';

/** 메시지 역할 */
export type MessageRole = 'user' | 'assistant' | 'system';

/** 의료 기준 카테고리 */
export type MedicalCriteriaCategory = 
  | 'disability'      // 장애 진단
  | 'military'        // 병역 판정
  | 'injury'          // 상해 진단
  | 'driving';        // 운전면허

/** 눈 위치 */
export type EyePosition = 'OD' | 'OS' | 'OU';

/** 수술 종류 */
export type SurgeryType = 
  | 'PEA+PCL'         // 백내장 수술
  | 'PPV'             // 유리체절제술
  | 'Pterygium'       // 익상편 수술
  | 'PRP'             // 범망막광응고술
  | 'Barrier'         // 방벽레이저 광응고술
  | 'YAG'             // YAG 레이저 후낭절개술
  | 'Other';          // 기타 수술

/** 렌즈 타입 */
export type LensType = 'monofocal' | 'multifocal' | 'toric' | 'edof';

// ============================================
// 메시지 관련 타입
// ============================================

/** 메시지 인터페이스 */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;
}

/** 메시지 메타데이터 */
export interface MessageMetadata {
  provider?: AIProvider;
  model?: string;
  tokens?: number;
  processingTime?: number;
  surgeryParams?: SurgeryParams;
}

/** 빠른 템플릿 */
export interface QuickTemplate {
  id: string;
  label: string;
  value: string;
  icon?: string;
  category?: 'surgery' | 'diagnosis' | 'criteria' | 'custom';
  shortcut?: string;
}

// ============================================
// 수술 기록 관련 타입
// ============================================

/** 수술 파라미터 */
export interface SurgeryParams {
  date: string;                    // ISO 8601 형식
  eyePosition: EyePosition;
  surgeryType: SurgeryType;
  lensInfo?: LensInfo;
  additionalNotes?: string;
}

/** 렌즈 정보 */
export interface LensInfo {
  type: LensType;
  brand: string;
  model: string;
  isMultifocal: boolean;
  power?: number;
  astigmatism?: number;
}

/** 수술 기록 */
export interface SurgeryRecord {
  id: string;
  patientId?: string;
  params: SurgeryParams;
  generatedText: string;
  createdAt: Date;
  createdBy: string;
  verifiedBy?: string;
  verifiedAt?: Date;
}

// ============================================
// 의료 기준 관련 타입
// ============================================

/** 장애 진단 기준 */
export interface DisabilityCriteria {
  severe: {
    visualAcuity?: number;        // 시력 (예: 0.02)
    visualField?: number;         // 시야 (도)
  };
  mild: {
    visualAcuity?: number;        // 시력 (예: 0.1)
    visualField?: number;         // 시야 (도)
  };
}

/** 병역 판정 등급 */
export interface MilitaryGrade {
  grade: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  category: '현역' | '보충역' | '전시근로역' | '면제' | '재검';
  condition: string;
  details?: string;
}

/** 상해 진단 정보 */
export interface InjuryDiagnosis {
  code: string;                   // ICD-10 코드
  name: string;                   // 진단명
  treatmentWeeks: number;         // 치료 기간 (주)
  hospitalizationWeeks?: number;  // 입원 기간 (주)
  severity: 'mild' | 'moderate' | 'severe';
}

/** 운전면허 시력 기준 */
export interface DrivingLicenseCriteria {
  licenseType: '제1종' | '제2종';
  binocularVision?: number;       // 양안 시력
  monocularVision?: number;       // 단안 시력
  visualField?: {
    horizontal: number;            // 수평 시야 (도)
    vertical?: number;             // 수직 시야 (도)
  };
  colorVision: boolean;            // 색각 정상 여부
}

/** 의료 기준 응답 */
export interface MedicalCriteriaResponse {
  category: MedicalCriteriaCategory;
  data: DisabilityCriteria | MilitaryGrade[] | InjuryDiagnosis[] | DrivingLicenseCriteria;
  source: string;                 // 출처 (예: "병역법 시행령 별표3")
  lastUpdated: string;             // 최종 업데이트 날짜
}

// ============================================
// 챗봇 설정 관련 타입
// ============================================

/** 챗봇 설정 */
export interface ChatbotConfig {
  provider: AIProvider;
  model: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  streamingEnabled?: boolean;
  features: ChatbotFeatures;
}

/** 챗봇 기능 설정 */
export interface ChatbotFeatures {
  surgeryRecord: boolean;          // 수술 기록 생성
  translation: boolean;            // 영문 번역
  medicalCriteria: boolean;        // 의료 기준 조회
  voiceInput?: boolean;            // 음성 입력
  imageAnalysis?: boolean;         // 이미지 분석
}

/** AI 모델 정보 */
export interface AIModel {
  provider: AIProvider;
  id: string;
  name: string;
  maxTokens: number;
  costPer1kTokens: {
    input: number;
    output: number;
  };
  capabilities: string[];
}

// ============================================
// API 관련 타입
// ============================================

/** 챗봇 요청 */
export interface ChatbotRequest {
  messages: Message[];
  config?: Partial<ChatbotConfig>;
  sessionId?: string;
  userId: string;
}

/** 챗봇 응답 */
export interface ChatbotResponse {
  message: Message;
  usage?: TokenUsage;
  error?: ChatbotError;
}

/** 토큰 사용량 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost?: number;
}

/** 챗봇 에러 */
export interface ChatbotError {
  code: string;
  message: string;
  details?: any;
}

// ============================================
// 세션 관리 타입
// ============================================

/** 챗봇 세션 */
export interface ChatbotSession {
  id: string;
  userId: string;
  messages: Message[];
  config: ChatbotConfig;
  createdAt: Date;
  updatedAt: Date;
  metadata?: SessionMetadata;
}

/** 세션 메타데이터 */
export interface SessionMetadata {
  title?: string;
  tags?: string[];
  totalTokens?: number;
  totalCost?: number;
  lastActivity?: Date;
}

// ============================================
// 프롬프트 관리 타입
// ============================================

/** 프롬프트 템플릿 */
export interface PromptTemplate {
  id: string;
  name: string;
  category: 'system' | 'surgery' | 'criteria' | 'translation' | 'custom';
  content: string;
  variables?: PromptVariable[];
  version: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

/** 프롬프트 변수 */
export interface PromptVariable {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'select';
  required: boolean;
  defaultValue?: any;
  options?: string[];              // select 타입일 때 사용
  description?: string;
}

/** 프롬프트 버전 */
export interface PromptVersion {
  id: string;
  templateId: string;
  version: string;
  content: string;
  changelog: string;
  createdAt: Date;
  createdBy: string;
  isActive: boolean;
}

// ============================================
// 자연어 처리 타입
// ============================================

/** 날짜 파싱 결과 */
export interface ParsedDate {
  original: string;                // 원본 입력
  parsed: string;                  // ISO 8601 형식
  confidence: number;              // 파싱 신뢰도 (0-1)
}

/** 눈 위치 파싱 결과 */
export interface ParsedEyePosition {
  original: string;
  parsed: EyePosition;
  confidence: number;
}

/** 수술 정보 파싱 결과 */
export interface ParsedSurgeryInfo {
  date: ParsedDate;
  eyePosition: ParsedEyePosition;
  surgeryType: SurgeryType;
  lensInfo?: LensInfo;
  confidence: number;
  rawInput: string;
}

// ============================================
// 통계 및 분석 타입
// ============================================

/** 사용 통계 */
export interface UsageStatistics {
  period: 'daily' | 'weekly' | 'monthly';
  startDate: Date;
  endDate: Date;
  totalSessions: number;
  totalMessages: number;
  totalTokens: number;
  totalCost: number;
  averageSessionLength: number;
  mostUsedFeatures: FeatureUsage[];
  userActivity: UserActivity[];
}

/** 기능 사용량 */
export interface FeatureUsage {
  feature: keyof ChatbotFeatures;
  count: number;
  percentage: number;
}

/** 사용자 활동 */
export interface UserActivity {
  userId: string;
  userName?: string;
  sessionCount: number;
  messageCount: number;
  lastActive: Date;
}

// ============================================
// 관리자 타입
// ============================================

/** 관리자 설정 */
export interface AdminSettings {
  allowedProviders: AIProvider[];
  defaultProvider: AIProvider;
  maxTokensPerSession: number;
  maxSessionsPerUser: number;
  promptEditingEnabled: boolean;
  auditLoggingEnabled: boolean;
}

/** 감사 로그 */
export interface AuditLog {
  id: string;
  userId: string;
  action: 'create' | 'update' | 'delete' | 'view';
  resource: string;
  resourceId: string;
  changes?: any;
  timestamp: Date;
  ipAddress?: string;
}

// ============================================
// 유틸리티 타입
// ============================================

/** 페이지네이션 파라미터 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/** 페이지네이션 응답 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** API 응답 래퍼 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: Date;
}

// ============================================
// 상수 내보내기
// ============================================

/** 기본 시스템 프롬프트 경로 */
export const SYSTEM_PROMPT_PATH = '/docs/chatbot-prompts/system-prompt.md';

/** 의료 기준 파일 경로 */
export const MEDICAL_CRITERIA_PATHS = {
  disability: '/docs/chatbot-prompts/medical-criteria/disability.md',
  military: '/docs/chatbot-prompts/medical-criteria/military-service.md',
  injury: '/docs/chatbot-prompts/medical-criteria/injury-diagnosis.md',
  driving: '/docs/chatbot-prompts/medical-criteria/driving-license.md',
} as const;

/** 지원되는 AI 모델 */
export const SUPPORTED_MODELS: Record<AIProvider, AIModel[]> = {
  anthropic: [
    {
      provider: 'anthropic',
      id: 'claude-3-opus-20240229',
      name: 'Claude 3 Opus',
      maxTokens: 200000,
      costPer1kTokens: { input: 0.015, output: 0.075 },
      capabilities: ['text', 'vision', 'function-calling'],
    },
    {
      provider: 'anthropic',
      id: 'claude-3-sonnet-20240229',
      name: 'Claude 3 Sonnet',
      maxTokens: 200000,
      costPer1kTokens: { input: 0.003, output: 0.015 },
      capabilities: ['text', 'vision', 'function-calling'],
    },
  ],
  openai: [
    {
      provider: 'openai',
      id: 'gpt-4-turbo-preview',
      name: 'GPT-4 Turbo',
      maxTokens: 128000,
      costPer1kTokens: { input: 0.01, output: 0.03 },
      capabilities: ['text', 'vision', 'function-calling'],
    },
    {
      provider: 'openai',
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      maxTokens: 16000,
      costPer1kTokens: { input: 0.0005, output: 0.0015 },
      capabilities: ['text', 'function-calling'],
    },
  ],
  gemini: [
    {
      provider: 'gemini',
      id: 'gemini-pro',
      name: 'Gemini Pro',
      maxTokens: 32000,
      costPer1kTokens: { input: 0.00025, output: 0.0005 },
      capabilities: ['text', 'vision'],
    },
  ],
};

/** 기본 빠른 템플릿 */
export const DEFAULT_QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'surgery-cataract',
    label: '백내장 수술',
    value: '오늘 우안 백내장 수술',
    icon: 'Eye',
    category: 'surgery',
    shortcut: 'Ctrl+1',
  },
  {
    id: 'surgery-vitrectomy',
    label: '유리체 수술',
    value: '오늘 좌안 유리체 수술',
    icon: 'Eye',
    category: 'surgery',
    shortcut: 'Ctrl+2',
  },
  {
    id: 'criteria-disability',
    label: '장애 진단 기준',
    value: '시각 장애 진단 기준을 알려주세요',
    icon: 'FileText',
    category: 'criteria',
    shortcut: 'Ctrl+3',
  },
  {
    id: 'criteria-military',
    label: '병역 판정 기준',
    value: '안과 병역 판정 기준을 알려주세요',
    icon: 'AlertCircle',
    category: 'criteria',
    shortcut: 'Ctrl+4',
  },
];