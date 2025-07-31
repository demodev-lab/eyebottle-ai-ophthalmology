import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// Headers polyfill for production environment
if (typeof window !== 'undefined' && (!window.Headers || !window.Headers.prototype.append)) {
  console.warn('[Supabase Client] Headers API not fully supported, applying polyfill');
  
  // Simple Headers polyfill
  class HeadersPolyfill {
    private headers: Record<string, string> = {};
    
    append(key: string, value: string) {
      if (key && value && value !== 'undefined' && value !== 'null') {
        this.headers[key.toLowerCase()] = String(value);
      }
    }
    
    set(key: string, value: string) {
      if (key && value && value !== 'undefined' && value !== 'null') {
        this.headers[key.toLowerCase()] = String(value);
      }
    }
    
    get(key: string) {
      return this.headers[key.toLowerCase()] || null;
    }
    
    has(key: string) {
      return key.toLowerCase() in this.headers;
    }
    
    delete(key: string) {
      delete this.headers[key.toLowerCase()];
    }
    
    forEach(callback: (value: string, key: string) => void) {
      Object.entries(this.headers).forEach(([key, value]) => {
        callback(value, key);
      });
    }
    
    entries() {
      return Object.entries(this.headers);
    }
    
    keys() {
      return Object.keys(this.headers);
    }
    
    values() {
      return Object.values(this.headers);
    }
  }
  
  // Override global Headers if needed
  (window as any).Headers = HeadersPolyfill;
}

// 안전한 Headers 처리를 위한 fetch wrapper
const safeFetch = async (url: RequestInfo | URL, options?: RequestInit): Promise<Response> => {
  const safeOptions = { ...options };
  
  if (safeOptions.headers) {
    const safeHeaders = new Headers();
    
    try {
      if (safeOptions.headers instanceof Headers) {
        // Headers 객체인 경우
        safeOptions.headers.forEach((value, key) => {
          if (value && value !== 'undefined' && value !== 'null') {
            try {
              safeHeaders.set(key, String(value));
            } catch (e) {
              console.warn(`[SafeFetch] Failed to set header ${key}:`, e);
            }
          }
        });
      } else if (typeof safeOptions.headers === 'object') {
        // 일반 객체인 경우
        Object.entries(safeOptions.headers).forEach(([key, value]) => {
          if (value && value !== 'undefined' && value !== 'null') {
            try {
              safeHeaders.set(key, String(value));
            } catch (e) {
              console.warn(`[SafeFetch] Failed to set header ${key}:`, e);
            }
          }
        });
      }
      safeOptions.headers = safeHeaders;
    } catch (error) {
      console.warn('[SafeFetch] Headers processing error:', error);
      // 에러 발생 시 객체 형태로 전달
      const headerObj: Record<string, string> = {};
      
      if (safeOptions.headers instanceof Headers) {
        safeOptions.headers.forEach((value, key) => {
          if (value && value !== 'undefined' && value !== 'null') {
            headerObj[key] = String(value);
          }
        });
      } else if (typeof safeOptions.headers === 'object') {
        Object.entries(safeOptions.headers).forEach(([key, value]) => {
          if (value && value !== 'undefined' && value !== 'null') {
            headerObj[key] = String(value);
          }
        });
      }
      
      safeOptions.headers = headerObj as any;
    }
  }
  
  try {
    return await fetch(url, safeOptions);
  } catch (error) {
    console.error('[SafeFetch] Fetch error:', error);
    throw error;
  }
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