import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest } from 'next/server';
import { clerkClient } from '@clerk/nextjs/server';
import { updateSession } from '@/utils/supabase/middleware';

// Admin 전용 경로 매처
const isAdminRoute = createRouteMatcher(['/cartoons/admin(.*)']);

// Supabase 세션 업데이트가 필요한 경로 (근시케어차트 등)
const needsSupabaseAuth = createRouteMatcher([
  '/myocare(.*)',
  '/exam-results(.*)',
  '/patient-guides(.*)',
]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  console.log('[Middleware] Processing request for path:', req.nextUrl.pathname);
  
  // 1. Supabase 세션 업데이트가 필요한 경로인 경우
  if (needsSupabaseAuth(req)) {
    console.log('[Middleware] Updating Supabase session for path:', req.nextUrl.pathname);
    const supabaseResponse = await updateSession(req);
    
    // Supabase 응답이 리다이렉트인 경우 즉시 반환
    if (supabaseResponse.status === 307 || supabaseResponse.status === 302) {
      console.log('[Middleware] Supabase redirect response');
      return supabaseResponse;
    }
    
    // 계속해서 Clerk 인증 처리
  }
  
  // 2. Admin 경로에 대한 Clerk 접근 체크
  if (isAdminRoute(req)) {
    const authObj = await auth();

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

  console.log('[Middleware] Processing complete');
  
  // Supabase 세션이 업데이트된 경우 해당 응답 반환
  if (needsSupabaseAuth(req)) {
    return await updateSession(req);
  }
  
  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
