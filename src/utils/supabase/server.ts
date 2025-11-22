import { createBrowserClient } from '@supabase/ssr';
import { auth } from '@clerk/nextjs/server';
import type { Database } from '@/types/supabase';

export async function createClient() {
  // Clerk에서 JWT 토큰 가져오기
  const { getToken } = await auth();
  const clerkToken = await getToken();

  console.log('[Supabase Server] Creating server client with Third Party Auth');
  console.log('Clerk token available:', !!clerkToken);
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase environment variables are missing');
    throw new Error('Supabase environment variables are not configured');
  }

  // Third Party Auth 사용 시 fetch를 오버라이드하여 JWT 토큰 전달
  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      global: {
        fetch: async (url, options = {}) => {
          // Headers 객체를 더 안전하게 생성
          let headers: Headers;
          const opts = options as any;
          if (opts.headers instanceof Headers) {
            // 이미 Headers 객체인 경우 복사
            headers = new Headers(opts.headers);
          } else if (opts.headers && typeof opts.headers === 'object') {
            // 일반 객체인 경우
            headers = new Headers(opts.headers as HeadersInit);
          } else {
            // headers가 없는 경우
            headers = new Headers();
          }
          
          if (clerkToken) {
            headers.set('Authorization', `Bearer ${clerkToken}`);
          }
          return fetch(url, { ...options, headers });
        },
      },
    },
  );
}