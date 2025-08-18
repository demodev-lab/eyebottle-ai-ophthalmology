/**
 * 로컬스토리지 기반 챗봇 로깅 유틸리티
 * 나중에 Supabase로 마이그레이션할 수 있도록 데이터 구조 호환성 유지
 */

import type { Message, TokenUsage } from '@/types/chatbot';

// 로컬스토리지 키
const STORAGE_KEYS = {
  USAGE_LOGS: 'chatbot_usage_logs',
  POPULAR_QUERIES: 'popular_queries',
} as const;

// 타입 정의 (Supabase 스키마와 호환)
export interface ChatbotUsageLog {
  id: string;
  user_id: string;
  user_name: string;
  message_content: string;
  response_content: string;
  provider: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  processing_time_ms: number;
  created_at: string; // ISO 8601 string
}

export interface PopularQuery {
  id: string;
  query: string;
  count: number;
  last_asked: string; // ISO 8601 string
  created_at: string; // ISO 8601 string
}

/**
 * UUID v4 생성 (간단한 버전)
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * 로컬스토리지에서 데이터 가져오기
 */
function getFromLocalStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`로컬스토리지 읽기 실패 (${key}):`, error);
    return [];
  }
}

/**
 * 로컬스토리지에 데이터 저장하기
 */
function saveToLocalStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`로컬스토리지 저장 실패 (${key}):`, error);
  }
}

/**
 * 챗봇 사용 로그 저장
 */
export function logChatbotUsage(params: {
  userId: string;
  userName: string;
  messageContent: string;
  responseContent: string;
  provider: string;
  usage: TokenUsage;
  processingTime: number;
}): void {
  const {
    userId,
    userName,
    messageContent,
    responseContent,
    provider,
    usage,
    processingTime
  } = params;

  const log: ChatbotUsageLog = {
    id: generateUUID(),
    user_id: userId,
    user_name: userName,
    message_content: messageContent.substring(0, 500), // 처음 500자만 저장
    response_content: responseContent.substring(0, 1000), // 처음 1000자만 저장
    provider,
    prompt_tokens: usage.promptTokens,
    completion_tokens: usage.completionTokens,
    total_tokens: usage.totalTokens,
    processing_time_ms: processingTime,
    created_at: new Date().toISOString(),
  };

  const logs = getFromLocalStorage<ChatbotUsageLog>(STORAGE_KEYS.USAGE_LOGS);
  logs.push(log);

  // 최대 1000개 로그만 유지 (오래된 것부터 삭제)
  if (logs.length > 1000) {
    logs.splice(0, logs.length - 1000);
  }

  saveToLocalStorage(STORAGE_KEYS.USAGE_LOGS, logs);
  
  console.log('✅ 챗봇 사용 로그 저장 완료 (로컬스토리지)');
}

/**
 * 인기 검색어 업데이트
 */
export function updatePopularQuery(queryText: string): void {
  const query = queryText.substring(0, 200).trim();
  if (!query) return;

  const queries = getFromLocalStorage<PopularQuery>(STORAGE_KEYS.POPULAR_QUERIES);
  const existingQuery = queries.find(q => q.query === query);

  if (existingQuery) {
    // 기존 검색어 카운트 증가
    existingQuery.count += 1;
    existingQuery.last_asked = new Date().toISOString();
  } else {
    // 새로운 검색어 추가
    const newQuery: PopularQuery = {
      id: generateUUID(),
      query,
      count: 1,
      last_asked: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    queries.push(newQuery);
  }

  // 카운트 순으로 정렬하고 최대 100개만 유지
  queries.sort((a, b) => b.count - a.count);
  if (queries.length > 100) {
    queries.splice(100);
  }

  saveToLocalStorage(STORAGE_KEYS.POPULAR_QUERIES, queries);
  
  console.log('✅ 인기 검색어 업데이트 완료 (로컬스토리지)');
}

/**
 * 챗봇 사용 통계 가져오기
 */
export function getChatbotStats(): {
  totalUsage: number;
  totalTokens: number;
  popularQueries: PopularQuery[];
  recentUsage: ChatbotUsageLog[];
} {
  const logs = getFromLocalStorage<ChatbotUsageLog>(STORAGE_KEYS.USAGE_LOGS);
  const queries = getFromLocalStorage<PopularQuery>(STORAGE_KEYS.POPULAR_QUERIES);

  const totalTokens = logs.reduce((sum, log) => sum + log.total_tokens, 0);
  const recentUsage = logs.slice(-10).reverse(); // 최근 10개, 최신순

  return {
    totalUsage: logs.length,
    totalTokens,
    popularQueries: queries.slice(0, 10), // 상위 10개
    recentUsage,
  };
}

/**
 * 모든 로컬스토리지 데이터 가져오기 (마이그레이션용)
 */
export function getAllLocalStorageData(): {
  usageLogs: ChatbotUsageLog[];
  popularQueries: PopularQuery[];
} {
  return {
    usageLogs: getFromLocalStorage<ChatbotUsageLog>(STORAGE_KEYS.USAGE_LOGS),
    popularQueries: getFromLocalStorage<PopularQuery>(STORAGE_KEYS.POPULAR_QUERIES),
  };
}

/**
 * 로컬스토리지 데이터 초기화
 */
export function clearLocalStorageData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.USAGE_LOGS);
    localStorage.removeItem(STORAGE_KEYS.POPULAR_QUERIES);
    console.log('✅ 로컬스토리지 챗봇 데이터 초기화 완료');
  } catch (error) {
    console.error('❌ 로컬스토리지 초기화 실패:', error);
  }
}

/**
 * 로컬스토리지 용량 체크
 */
export function checkLocalStorageUsage(): {
  usageLogs: number;
  popularQueries: number;
  totalSize: string;
} {
  const usageLogs = getFromLocalStorage<ChatbotUsageLog>(STORAGE_KEYS.USAGE_LOGS);
  const popularQueries = getFromLocalStorage<PopularQuery>(STORAGE_KEYS.POPULAR_QUERIES);
  
  const usageLogsSize = JSON.stringify(usageLogs).length;
  const popularQueriesSize = JSON.stringify(popularQueries).length;
  const totalBytes = usageLogsSize + popularQueriesSize;

  return {
    usageLogs: usageLogs.length,
    popularQueries: popularQueries.length,
    totalSize: `${(totalBytes / 1024).toFixed(2)} KB`,
  };
}