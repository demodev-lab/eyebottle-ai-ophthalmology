import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/supabase';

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
  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        persistSession: false, // 세션 유지 비활성화
        autoRefreshToken: false, // 토큰 자동 갱신 비활성화
        detectSessionInUrl: false, // URL에서 세션 감지 비활성화
      },
      cookies: {
        getAll() {
          // 브라우저에서는 빈 쿠키 반환
          return [];
        },
        setAll() {
          // 쿠키 설정 무시
        },
      },
    }
  );
}