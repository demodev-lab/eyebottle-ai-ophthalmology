import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// 안전한 Headers 처리를 위한 fetch wrapper
const safeFetch = (url: RequestInfo | URL, options?: RequestInit): Promise<Response> => {
  const safeOptions = { ...options };
  
  if (safeOptions.headers) {
    const safeHeaders = new Headers();
    
    try {
      if (safeOptions.headers instanceof Headers) {
        // Headers 객체인 경우
        safeOptions.headers.forEach((value, key) => {
          if (value && value !== 'undefined' && value !== 'null') {
            safeHeaders.append(key, String(value));
          }
        });
      } else if (typeof safeOptions.headers === 'object') {
        // 일반 객체인 경우
        Object.entries(safeOptions.headers).forEach(([key, value]) => {
          if (value && value !== 'undefined' && value !== 'null') {
            safeHeaders.append(key, String(value));
          }
        });
      }
      safeOptions.headers = safeHeaders;
    } catch (error) {
      console.warn('[SafeFetch] Headers processing error:', error);
      // 에러 발생 시 빈 Headers 사용
      safeOptions.headers = new Headers();
    }
  }
  
  return fetch(url, safeOptions);
};

export function createClient() {
  console.group('[Supabase Client] Creating browser client');
  console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase environment variables are missing');
    console.error('URL:', supabaseUrl);
    console.error('Key exists:', !!supabaseAnonKey);
    console.groupEnd();
    throw new Error('Supabase environment variables are not configured');
  }
  
  console.groupEnd();

  // Clerk로 인증을 처리하므로 Supabase Auth는 최소한으로 사용
  return createSupabaseClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        persistSession: false, // 세션 유지 비활성화
        autoRefreshToken: false, // 토큰 자동 갱신 비활성화
        detectSessionInUrl: false, // URL에서 세션 감지 비활성화
      },
      global: {
        fetch: safeFetch,
      },
    }
  );
}