/**
 * 사용량 제한 시스템 타입 정의
 * 사용자당 일일 사용량 추적 및 제한
 */

/**
 * 일일 사용량 데이터 구조
 */
export interface DailyUsageData {
  /** 사용자 ID (Clerk User ID) */
  userId: string;
  
  /** 날짜 (YYYY-MM-DD 형식, 한국 시간 기준) */
  date: string;
  
  /** 현재 사용량 */
  count: number;
  
  /** 마지막 사용 시간 (ISO timestamp) */
  lastUsed: string;
  
  /** 다음 초기화 시간 (ISO timestamp) */
  resetAt: string;
  
  /** 일일 제한량 */
  dailyLimit: number;
}

/**
 * 사용량 체크 결과
 */
export interface UsageCheckResult {
  /** 사용 가능 여부 */
  canUse: boolean;
  
  /** 현재 사용량 정보 */
  usage: DailyUsageData;
  
  /** 제한 사유 (사용 불가 시) */
  reason?: string;
  
  /** 남은 사용 가능 횟수 */
  remaining: number;
  
  /** 사용률 (0-1) */
  usageRate: number;
}

/**
 * 사용량 경고 레벨
 */
export enum UsageWarningLevel {
  SAFE = 'safe',        // 0-79%
  WARNING = 'warning',  // 80-94%
  CRITICAL = 'critical', // 95-99%
  EXCEEDED = 'exceeded' // 100%
}

/**
 * 사용량 통계
 */
export interface UsageStats {
  /** 현재 사용량 정보 */
  current: DailyUsageData;

  /** 경고 레벨 */
  warningLevel: UsageWarningLevel;

  /** 일일 평균 사용량 */
  averageDaily: number;

  /** 최대 사용량 */
  peakUsage: number;

  /** 총 사용량 */
  totalUsage: number;

  /** 다음 초기화 시간 */
  resetTime: string;
}

/**
 * localStorage 저장 키
 */
export const USAGE_STORAGE_KEYS = {
  DAILY_USAGE: 'chatbot-daily-usage',
  USAGE_HISTORY: 'chatbot-usage-history',
  USER_SETTINGS: 'chatbot-usage-settings'
} as const;

/**
 * 기본 설정값
 */
export const DEFAULT_USAGE_CONFIG = {
  DAILY_LIMIT: 50,
  WARNING_THRESHOLD: 0.8,  // 80%
  CRITICAL_THRESHOLD: 0.95, // 95%
  TIMEZONE: 'Asia/Seoul'
} as const;