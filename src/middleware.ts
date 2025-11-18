import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest } from 'next/server';
import { clerkClient } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';

// Admin 전용 경로 매처
const isAdminRoute = createRouteMatcher(['/cartoons/admin(.*)']);

// 승인 필요 경로 매처 (로그인 및 공개 페이지 제외)
const isProtectedRoute = createRouteMatcher([
  '/myocare(.*)',
  '/exam-results(.*)',
  '/profile(.*)',
  '/settings(.*)',
  '/patients(.*)',
]);

// 대기 페이지 경로
const isPendingRoute = createRouteMatcher(['/pending-approval']);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  console.log('[Middleware] Processing request for path:', req.nextUrl.pathname);
  
  const authObj = await auth();
  
  // Admin 경로에 대한 Clerk 접근 체크
  if (isAdminRoute(req)) {
    // 로그인하지 않은 경우 로그인 페이지로 리다이렉트
    if (!authObj.userId) {
      console.log('[Middleware] No Clerk user, redirecting to sign in');
      return authObj.redirectToSignIn();
    }

    // clerkClient를 통해 사용자의 Private Metadata 확인
    const client = await clerkClient();
    const user = await client.users.getUser(authObj.userId);
    const role = user.privateMetadata?.role as string | undefined;

    // Admin이 아닌 경우 접근 거부
    if (role !== 'admin') {
      console.log('[Middleware] User is not admin, redirecting');
      return NextResponse.redirect(new URL('/cartoons', req.url));
    }
  }
  
  // 보호된 경로에 대한 승인 체크
  if (isProtectedRoute(req) && !isPendingRoute(req)) {
    // 로그인하지 않은 경우 로그인 페이지로
    if (!authObj.userId) {
      console.log('[Middleware] No user for protected route, redirecting to sign in');
      return authObj.redirectToSignIn();
    }
    
    try {
      // Supabase에서 사용자 승인 상태 확인
      const supabase = await createClient();
      const { data: userData, error } = await supabase
        .from('users')
        .select('is_approved')
        .eq('clerk_user_id', authObj.userId)
        .maybeSingle();
      
      if (error) {
        console.error('[Middleware] Error checking user approval:', error);
        // 에러 발생 시 안전하게 대기 페이지로 리다이렉트 (보안 우선)
        return NextResponse.redirect(new URL('/pending-approval', req.url));
      }
      
      // 사용자 데이터가 없거나 승인되지 않은 경우
      if (!userData || !userData.is_approved) {
        console.log('[Middleware] User not approved, redirecting to pending page');
        return NextResponse.redirect(new URL('/pending-approval', req.url));
      }
    } catch (error) {
      console.error('[Middleware] Unexpected error:', error);
      // 예상치 못한 에러 발생 시 통과
      return NextResponse.next();
    }
  }

  console.log('[Middleware] Processing complete');
  return NextResponse.next();
}, {
  // 커스텀 도메인 무시 옵션 추가
  domain: undefined,
  isSatellite: false,
  signInUrl: '/sign-in',
  signUpUrl: '/sign-up'
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
