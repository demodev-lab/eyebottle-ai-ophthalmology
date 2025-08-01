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
          const headers = new Headers(options.headers || {});
          if (clerkToken) {
            headers.set('Authorization', `Bearer ${clerkToken}`);
          }
          return fetch(url, { ...options, headers });
        },
      },
    },
  );
}