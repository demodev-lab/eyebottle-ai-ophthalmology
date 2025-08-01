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

  // 토큰이 있을 때만 헤더 설정
  const headers: Record<string, string> = {};
  if (clerkToken) {
    headers.Authorization = `Bearer ${clerkToken}`;
  }

  return createSupabaseServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      global: {
        headers,
      },
      cookies: {},
    },
  );
}