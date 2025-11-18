/**
 * 통합 에러 처리 유틸리티
 * 프로젝트 전체에서 일관된 에러 처리를 제공합니다
 */

export interface ErrorResult<T = null> {
  success: false;
  error: string;
  code?: string;
  data?: T;
}

export interface SuccessResult<T> {
  success: true;
  data: T;
  error?: never;
}

export type Result<T> = SuccessResult<T> | ErrorResult<T>;

/**
 * 에러 로깅 레벨
 */
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

/**
 * 에러를 로깅하고 사용자 친화적인 메시지를 반환합니다
 * @param error - 발생한 에러
 * @param context - 에러가 발생한 컨텍스트 (함수명, 모듈명 등)
 * @param level - 로깅 레벨
 * @returns 사용자 친화적인 에러 메시지
 */
export function logError(
  error: unknown,
  context: string,
  level: LogLevel = LogLevel.ERROR
): string {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const timestamp = new Date().toISOString();

  const logMessage = `[${timestamp}] [${context}] ${errorMessage}`;

  switch (level) {
    case LogLevel.ERROR:
      console.error(logMessage, error);
      break;
    case LogLevel.WARN:
      console.warn(logMessage, error);
      break;
    case LogLevel.INFO:
      console.info(logMessage);
      break;
    case LogLevel.DEBUG:
      console.debug(logMessage);
      break;
  }

  return getUserFriendlyMessage(error);
}

/**
 * 사용자 친화적인 에러 메시지로 변환합니다
 * @param error - 발생한 에러
 * @returns 사용자에게 표시할 메시지
 */
export function getUserFriendlyMessage(error: unknown): string {
  if (error instanceof Error) {
    // PostgreSQL/Supabase 에러 코드 처리
    const pgError = error as any;
    if (pgError.code) {
      switch (pgError.code) {
        case 'PGRST116':
          return '데이터를 찾을 수 없습니다.';
        case '23505':
          return '이미 존재하는 데이터입니다.';
        case '23503':
          return '관련된 데이터가 존재하여 삭제할 수 없습니다.';
        case '23502':
          return '필수 정보가 누락되었습니다.';
        case '42501':
          return '권한이 없습니다.';
        default:
          break;
      }
    }

    // 네트워크 에러
    if (error.message.includes('fetch')) {
      return '네트워크 연결을 확인해주세요.';
    }

    // 인증 에러
    if (error.message.includes('auth') || error.message.includes('Unauthorized')) {
      return '로그인이 필요합니다.';
    }

    return error.message;
  }

  return '알 수 없는 오류가 발생했습니다.';
}

/**
 * 비동기 함수를 실행하고 에러를 안전하게 처리합니다
 * @param fn - 실행할 비동기 함수
 * @param context - 컨텍스트 정보
 * @param fallback - 에러 발생 시 반환할 기본값
 * @returns Result 타입의 결과
 */
export async function withErrorHandler<T>(
  fn: () => Promise<T>,
  context: string,
  fallback?: T
): Promise<Result<T>> {
  try {
    const data = await fn();
    return { success: true, data };
  } catch (error) {
    const errorMessage = logError(error, context);
    const code = (error as any)?.code;

    return {
      success: false,
      error: errorMessage,
      code,
      data: fallback as T,
    };
  }
}

/**
 * 동기 함수를 실행하고 에러를 안전하게 처리합니다
 * @param fn - 실행할 함수
 * @param context - 컨텍스트 정보
 * @param fallback - 에러 발생 시 반환할 기본값
 * @returns Result 타입의 결과
 */
export function withErrorHandlerSync<T>(
  fn: () => T,
  context: string,
  fallback?: T
): Result<T> {
  try {
    const data = fn();
    return { success: true, data };
  } catch (error) {
    const errorMessage = logError(error, context);
    const code = (error as any)?.code;

    return {
      success: false,
      error: errorMessage,
      code,
      data: fallback as T,
    };
  }
}

/**
 * Supabase 에러를 체크하고 처리합니다
 * @param error - Supabase 에러 객체
 * @param context - 컨텍스트 정보
 * @param ignoreNotFound - PGRST116 (데이터 없음) 에러를 무시할지 여부
 * @returns 에러가 있으면 true, 없으면 false
 */
export function handleSupabaseError(
  error: any,
  context: string,
  ignoreNotFound = false
): boolean {
  if (!error) return false;

  // 데이터 없음 에러를 무시하는 경우
  if (ignoreNotFound && error.code === 'PGRST116') {
    return false;
  }

  logError(error, context);
  return true;
}

/**
 * API 라우트에서 에러를 처리하고 NextResponse를 반환합니다
 * @param error - 발생한 에러
 * @param context - 컨텍스트 정보
 * @returns NextResponse 객체
 */
export function handleApiError(error: unknown, context: string) {
  const errorMessage = logError(error, context);
  const code = (error as any)?.code;

  const status = getHttpStatusFromError(error);

  return {
    error: errorMessage,
    code,
    context,
    timestamp: new Date().toISOString(),
  };
}

/**
 * 에러로부터 적절한 HTTP 상태 코드를 추출합니다
 * @param error - 에러 객체
 * @returns HTTP 상태 코드
 */
export function getHttpStatusFromError(error: unknown): number {
  if (!(error instanceof Error)) return 500;

  const pgError = error as any;

  if (pgError.code) {
    switch (pgError.code) {
      case 'PGRST116':
        return 404;
      case '23505':
        return 409; // Conflict
      case '23503':
      case '23502':
        return 400; // Bad Request
      case '42501':
        return 403; // Forbidden
      default:
        break;
    }
  }

  if (error.message.includes('Unauthorized') || error.message.includes('auth')) {
    return 401;
  }

  if (error.message.includes('not found')) {
    return 404;
  }

  return 500;
}

/**
 * 에러를 던지되, 더 나은 에러 정보를 포함합니다
 * @param message - 에러 메시지
 * @param code - 에러 코드
 * @param originalError - 원본 에러
 */
export function throwError(
  message: string,
  code?: string,
  originalError?: unknown
): never {
  const error = new Error(message) as any;
  error.code = code;
  error.originalError = originalError;
  throw error;
}
