import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

/**
 * Service Role 클라이언트 생성 (RLS 우회)
 * API 라우트에서만 사용, 클라이언트 사이드에서는 절대 사용 금지!
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('[Admin Client Debug]', {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseServiceRoleKey,
    urlPrefix: supabaseUrl?.substring(0, 30),
    keyPrefix: supabaseServiceRoleKey?.substring(0, 20),
  });

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('Supabase admin client: environment variables are missing');
    throw new Error('Supabase admin client environment variables are not configured');
  }

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
