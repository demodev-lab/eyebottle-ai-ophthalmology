import type { Database } from '@/types/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

// Apply Headers patch before any Supabase initialization
import '@/utils/patch-headers';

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

// Client singleton to avoid recreating on every call
let supabaseClient: SupabaseClient<Database> | null = null;

export function createClient(): SupabaseClient<Database> {
  // Return existing client if already created
  if (supabaseClient) {
    return supabaseClient;
  }

  console.group('[Supabase Client] Creating browser client');
  console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  
  // Check if Headers polyfill is applied
  if (typeof window !== 'undefined' && window.Headers) {
    console.log('Headers API available:', window.Headers.name || 'Unknown');
  }
  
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

  // For initial synchronous usage, use require as a fallback
  // This will be replaced by async initialization in the future
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const supabaseModule = require('@supabase/supabase-js');
    const createSupabaseClient = supabaseModule.createClient as typeof import('@supabase/supabase-js').createClient;

    // Create and cache the client
    supabaseClient = createSupabaseClient<Database>(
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

    return supabaseClient;
  } catch (error) {
    console.error('[Supabase Client] Failed to create client:', error);
    throw error;
  }
}