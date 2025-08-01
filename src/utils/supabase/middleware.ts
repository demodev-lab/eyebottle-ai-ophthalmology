import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  console.log('[Supabase Middleware] Updating session for URL:', request.url);
  
  let supabaseResponse = NextResponse.next({
    request,
  });

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            const cookies = request.cookies.getAll();
            console.log('[Supabase Middleware] Getting cookies:', cookies.length);
            return cookies;
          },
          setAll(cookiesToSet) {
            console.log('[Supabase Middleware] Setting cookies:', cookiesToSet.length);
            
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set(name, value);
            });
            
            supabaseResponse = NextResponse.next({
              request,
            });
            
            cookiesToSet.forEach(({ name, value, options }) => {
              // 프로덕션 환경에서 쿠키 설정 개선
              const cookieOptions = {
                ...options,
                // HTTPS 환경에서 필요한 설정
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax' as const,
                // 도메인 설정 (서브도메인 포함)
                domain: process.env.NODE_ENV === 'production' ? '.eyebottle.kr' : undefined,
              };
              
              supabaseResponse.cookies.set(name, value, cookieOptions);
            });
          },
        },
      }
    );

    // IMPORTANT: Avoid writing any logic between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    // IMPORTANT: DO NOT REMOVE auth.getUser()
    const {
      data: { user },
      error
    } = await supabase.auth.getUser();

    if (error) {
      console.error('[Supabase Middleware] Error getting user:', error);
    } else {
      console.log('[Supabase Middleware] User session updated:', user ? `User ID: ${user.id}` : 'No user');
    }

    return supabaseResponse;
  } catch (error) {
    console.error('[Supabase Middleware] Error updating session:', error);
    return supabaseResponse;
  }
}