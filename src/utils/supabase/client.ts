import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/supabase';

// Clerk session 타입 정의
interface ClerkSession {
  getToken: (options?: { template?: string }) => Promise<string | null>;
}

export function createClient() {
  console.log('[Supabase Client] Creating browser client with Third Party Auth');
  
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        fetch: async (url, options = {}) => {
          try {
            // Clerk session 확인
            let token: string | null = null;
            
            if (typeof window !== 'undefined' && window.Clerk) {
              // window.Clerk가 있는 경우
              const session = window.Clerk.session as ClerkSession | null;
              if (session && typeof session.getToken === 'function') {
                token = await session.getToken();
              }
            } else if (typeof window !== 'undefined') {
              // @clerk/clerk-react의 전역 객체 확인
              const clerk = (window as any).__clerk;
              if (clerk?.session && typeof clerk.session.getToken === 'function') {
                token = await clerk.session.getToken();
              }
            }
            
            if (token) {
              console.log('[Supabase Client] Using Clerk JWT token for authentication');
              
              // Headers 객체를 더 안전하게 생성
              let headers: Headers;
              const opts = options as any;
              if (opts.headers instanceof Headers) {
                headers = new Headers(opts.headers);
              } else if (opts.headers && typeof opts.headers === 'object') {
                headers = new Headers(opts.headers as HeadersInit);
              } else {
                headers = new Headers();
              }
              
              headers.set('Authorization', `Bearer ${token}`);
              return fetch(url, { ...options, headers });
            }
          } catch (error) {
            console.error('[Supabase Client] Error getting Clerk token:', error);
          }
          
          // 토큰이 없으면 일반 fetch 사용
          return fetch(url, options);
        },
      },
    }
  );
}