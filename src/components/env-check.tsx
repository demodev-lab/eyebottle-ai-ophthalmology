'use client';

import { useEffect } from 'react';

export function EnvCheck() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.group('🔍 Runtime Environment Check');
      console.log('Current URL:', window.location.href);
      console.log('Time:', new Date().toISOString());
      console.log('');
      console.log('📌 Supabase Configuration:');
      console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || '[NOT SET]');
      console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '[SET]' : '[NOT SET]');
      console.log('');
      console.log('📌 Clerk Configuration:');
      console.log('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? '[SET]' : '[NOT SET]');
      
      // URL 검증
      if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (url.includes('iuacabgctbotwykvykqb')) {
          console.error('⚠️  WARNING: Old Supabase URL detected in runtime!');
          console.error('   Current:', url);
          console.error('   Expected: https://qcwczjxopjlbaeufcatn.supabase.co');
          console.error('   This indicates the build is using cached environment variables.');
        } else if (url.includes('qcwczjxopjlbaeufcatn')) {
          console.log('✅ Correct Supabase URL is being used in runtime');
        }
      }
      
      console.groupEnd();
    }
  }, []);

  return null;
}