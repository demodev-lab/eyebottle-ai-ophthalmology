import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// 공개 경로 설정
const isPublicRoute = createRouteMatcher([
  '/',
  '/about',
  '/sign-in(.*)',
  '/sign-up(.*)',
]);

// 보호된 경로 설정
const isProtectedRoute = createRouteMatcher([
  '/myocare/dashboard(.*)',
  '/exam-results(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  
  // 보호된 경로에 접근할 때 로그인하지 않은 경우
  if (isProtectedRoute(req) && !userId) {
    const { redirectToSignIn } = await auth();
    return redirectToSignIn();
  }
  
  // 로그인 상태에서 sign-in/sign-up 페이지 접근 시 대시보드로 리다이렉트
  if (userId && (req.nextUrl.pathname.startsWith('/sign-in') || req.nextUrl.pathname.startsWith('/sign-up'))) {
    const url = new URL('/myocare/dashboard', req.url);
    return Response.redirect(url);
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
