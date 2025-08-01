import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/supabase';

export function createClient() {
  console.log('[Supabase Client] Creating browser client with Third Party Auth');
  
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        fetch: async (url, options = {}) => {
          // Clerk에서 JWT 토큰 가져오기 (브라우저 환경)
          if (typeof window !== 'undefined' && window.Clerk) {
            try {
              // Clerk의 getToken을 직접 호출
              const token = await window.Clerk.session?.getToken();
              if (token) {
                console.log('[Supabase Client] Using Clerk JWT token for authentication');
                // options.headers가 undefined일 수 있으므로 안전하게 처리
                const headers = new Headers(options.headers || {});
                headers.set('Authorization', `Bearer ${token}`);
                return fetch(url, { ...options, headers });
              }
            } catch (error) {
              console.error('[Supabase Client] Error getting Clerk token:', error);
            }
          }
          // 토큰이 없으면 일반 fetch 사용
          return fetch(url, options);
        },
      },
    }
  );
}