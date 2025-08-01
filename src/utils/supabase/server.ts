import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/supabase';

export async function createClient() {
  const cookieStore = await cookies();

  console.group('[Supabase Server] Creating server client');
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

  return createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              // 쿠키 값 검증 및 필터링
              if (name && value !== undefined && value !== null) {
                // value를 문자열로 변환
                const safeValue = String(value);
                
                // 유효하지 않은 값 필터링
                if (safeValue && safeValue !== 'undefined' && safeValue !== 'null') {
                  cookieStore.set(name, safeValue, options);
                }
              }
            });
          } catch (error) {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
            console.warn('[Supabase Server] Cookie set error (expected in Server Components):', error);
          }
        },
      },
    },
  );
}