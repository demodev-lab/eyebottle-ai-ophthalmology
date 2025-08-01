import { createServerClient as createSupabaseServerClient } from '@supabase/ssr';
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

  return createSupabaseServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      global: {
        headers: {
          // Clerk JWT 토큰을 Authorization 헤더에 추가
          Authorization: clerkToken ? `Bearer ${clerkToken}` : '',
        },
      },
      cookies: {},
    },
  );
}