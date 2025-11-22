'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useAuth } from '@clerk/nextjs';
import type { Database } from '@/types/supabase';

// React 컴포넌트에서 사용할 수 있는 Supabase 클라이언트 생성 함수
export function useSupabaseClient() {
  const { getToken } = useAuth();
  
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        fetch: async (url, options = {}) => {
          try {
            // Clerk의 getToken을 사용하여 JWT 토큰 가져오기
            const token = await getToken();
            
            if (token) {
              console.log('[Supabase Client with Clerk] Using JWT token for authentication');
              
              // Headers 객체를 안전하게 생성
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
            console.error('[Supabase Client with Clerk] Error getting token:', error);
          }
          
          // 토큰이 없으면 일반 fetch 사용
          return fetch(url, options);
        },
      },
    }
  );
}