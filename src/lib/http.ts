/**
 * HTTP 유틸리티 - fetch API 래퍼
 * 타임아웃, 에러 처리, JSON 파싱을 일관성 있게 처리
 * 
 * @module http
 */

/**
 * 성공 응답 타입
 * @template T - 응답 데이터 타입
 */
type SuccessResponse<T> = {
  ok: true;
  data: T;
};

/**
 * 에러 응답 타입
 */
type ErrorResponse = {
  ok: false;
  error: string;
};

/**
 * HTTP 응답 타입 (성공 또는 실패)
 * @template T - 응답 데이터 타입
 */
export type HttpResponse<T> = SuccessResponse<T> | ErrorResponse;

/**
 * fetch 옵션 확장 인터페이스
 * @interface FetchOptions
 * @extends RequestInit
 */
interface FetchOptions extends RequestInit {
  /** 타임아웃 시간 (밀리초), 기본값: 10000ms (10초) */
  timeout?: number;
}

// 기본 타임아웃 10초
const DEFAULT_TIMEOUT = 10000;

/**
 * 타임아웃과 에러 처리가 포함된 fetch 래퍼 함수
 * 
 * @template T - 예상 응답 데이터 타입
 * @param {RequestInfo | URL} input - 요청 URL 또는 Request 객체
 * @param {FetchOptions} init - fetch 옵션 (타임아웃 포함)
 * @returns {Promise<HttpResponse<T>>} 타입 안전한 응답 객체
 * 
 * @example
 * ```typescript
 * // 성공 케이스
 * const response = await fetchWithTimeout<UserData>('/api/user');
 * if (response.ok) {
 *   console.log(response.data); // UserData 타입
 * } else {
 *   console.error(response.error); // string 타입
 * }
 * 
 * // 커스텀 타임아웃 설정
 * const response = await fetchWithTimeout<PostData>(
 *   '/api/posts',
 *   { 
 *     method: 'POST',
 *     body: JSON.stringify(data),
 *     timeout: 5000 // 5초
 *   }
 * );
 * ```
 */
export async function fetchWithTimeout<T = any>(
  input: RequestInfo | URL,
  init?: FetchOptions
): Promise<HttpResponse<T>> {
  // 타임아웃 값 추출 (기본값: 10초)
  const timeout = init?.timeout ?? DEFAULT_TIMEOUT;
  
  // AbortController 생성 (타임아웃 제어용)
  const controller = new AbortController();
  
  // 타임아웃 타이머 설정
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeout);
  
  try {
    // fetch 요청 실행
    const response = await fetch(input, {
      ...init,
      signal: controller.signal, // 타임아웃 시그널 연결
    });
    
    // 타이머 정리
    clearTimeout(timeoutId);
    
    // 응답 상태 체크
    if (!response.ok) {
      // HTTP 에러 상태 (4xx, 5xx)
      let errorMessage = `HTTP error! status: ${response.status}`;
      
      // 서버에서 에러 메시지를 JSON으로 제공하는 경우 파싱 시도
      try {
        const errorBody = await response.json();
        if (errorBody.message || errorBody.error) {
          errorMessage = errorBody.message || errorBody.error;
        }
      } catch {
        // JSON 파싱 실패 시 기본 메시지 사용
      }
      
      return {
        ok: false,
        error: errorMessage,
      };
    }
    
    // Content-Type 체크
    const contentType = response.headers.get('content-type');
    
    // JSON 응답 처리
    if (contentType && contentType.includes('application/json')) {
      try {
        const data = await response.json();
        return {
          ok: true,
          data: data as T,
        };
      } catch (error) {
        // JSON 파싱 에러
        return {
          ok: false,
          error: 'Invalid JSON response',
        };
      }
    }
    
    // 텍스트 응답 처리 (JSON이 아닌 경우)
    const text = await response.text();
    return {
      ok: true,
      data: text as unknown as T,
    };
    
  } catch (error) {
    // 타이머 정리
    clearTimeout(timeoutId);
    
    // 에러 타입별 처리
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        // 타임아웃 에러
        return {
          ok: false,
          error: `Request timeout after ${timeout}ms`,
        };
      }
      
      // 네트워크 에러 또는 기타 에러
      return {
        ok: false,
        error: error.message || 'Network error',
      };
    }
    
    // 알 수 없는 에러
    return {
      ok: false,
      error: 'Unknown error occurred',
    };
  }
}

/**
 * GET 요청 헬퍼 함수
 * 
 * @template T - 예상 응답 데이터 타입
 * @param {string} url - 요청 URL
 * @param {Omit<FetchOptions, 'method'>} options - fetch 옵션 (method 제외)
 * @returns {Promise<HttpResponse<T>>} 타입 안전한 응답 객체
 */
export async function httpGet<T = any>(
  url: string,
  options?: Omit<FetchOptions, 'method'>
): Promise<HttpResponse<T>> {
  return fetchWithTimeout<T>(url, {
    ...options,
    method: 'GET',
  });
}

/**
 * POST 요청 헬퍼 함수
 * 
 * @template T - 예상 응답 데이터 타입
 * @param {string} url - 요청 URL
 * @param {any} body - 요청 바디 데이터
 * @param {Omit<FetchOptions, 'method' | 'body'>} options - fetch 옵션
 * @returns {Promise<HttpResponse<T>>} 타입 안전한 응답 객체
 */
export async function httpPost<T = any>(
  url: string,
  body?: any,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<HttpResponse<T>> {
  return fetchWithTimeout<T>(url, {
    ...options,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * PUT 요청 헬퍼 함수
 * 
 * @template T - 예상 응답 데이터 타입
 * @param {string} url - 요청 URL
 * @param {any} body - 요청 바디 데이터
 * @param {Omit<FetchOptions, 'method' | 'body'>} options - fetch 옵션
 * @returns {Promise<HttpResponse<T>>} 타입 안전한 응답 객체
 */
export async function httpPut<T = any>(
  url: string,
  body?: any,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<HttpResponse<T>> {
  return fetchWithTimeout<T>(url, {
    ...options,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * DELETE 요청 헬퍼 함수
 * 
 * @template T - 예상 응답 데이터 타입
 * @param {string} url - 요청 URL
 * @param {Omit<FetchOptions, 'method'>} options - fetch 옵션
 * @returns {Promise<HttpResponse<T>>} 타입 안전한 응답 객체
 */
export async function httpDelete<T = any>(
  url: string,
  options?: Omit<FetchOptions, 'method'>
): Promise<HttpResponse<T>> {
  return fetchWithTimeout<T>(url, {
    ...options,
    method: 'DELETE',
  });
}
