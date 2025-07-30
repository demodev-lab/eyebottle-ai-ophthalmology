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

  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
  );
}