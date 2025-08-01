import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/supabase';

export function createClient() {
  const isProduction = process.env.NODE_ENV === 'production';
  
  console.group('[Supabase Client] Creating browser client');
  console.log('Environment:', process.env.NODE_ENV);
  console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  
  const client = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // 프로덕션 환경에서 쿠키 처리 개선
        getAll() {
          if (typeof document === 'undefined') {
            console.warn('Document is undefined, returning empty cookies');
            return [];
          }
          
          // document.cookie를 파싱하여 배열로 변환
          const cookies = document.cookie.split('; ').map(cookie => {
            const [name, value] = cookie.split('=');
            return { name, value: decodeURIComponent(value || '') };
          }).filter(cookie => cookie.name);
          
          console.log('Getting browser cookies:', cookies.length, 'cookies found');
          return cookies;
        },
        setAll(cookiesToSet) {
          if (typeof document === 'undefined') {
            console.warn('Document is undefined, cannot set cookies');
            return;
          }
          
          console.log('Setting browser cookies:', cookiesToSet.length, 'cookies to set');
          
          cookiesToSet.forEach(({ name, value, options }) => {
            let cookieString = `${name}=${encodeURIComponent(value || '')}`;
            
            // 프로덕션 환경에서 쿠키 옵션 설정
            if (options?.maxAge) {
              cookieString += `; Max-Age=${options.maxAge}`;
            }
            if (options?.expires) {
              cookieString += `; Expires=${options.expires.toUTCString()}`;
            }
            if (options?.path) {
              cookieString += `; Path=${options.path}`;
            }
            
            // 프로덕션 환경에서 추가 설정
            if (isProduction) {
              cookieString += '; Secure'; // HTTPS에서만 전송
              cookieString += '; SameSite=Lax'; // CSRF 보호
              cookieString += '; Domain=.eyebottle.kr'; // 서브도메인 포함
            }
            
            console.log(`Setting cookie: ${name}`, { options, isProduction });
            document.cookie = cookieString;
          });
        }
      }
    }
  );
  
  console.groupEnd();
  return client;
}