import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest } from 'next/server';
import { clerkClient } from '@clerk/nextjs/server';

// Admin 전용 경로 매처
const isAdminRoute = createRouteMatcher(['/cartoons/admin(.*)']);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  console.log('[Middleware] Processing request for path:', req.nextUrl.pathname);
  
  // Admin 경로에 대한 Clerk 접근 체크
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
