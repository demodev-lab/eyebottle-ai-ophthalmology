"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { QuickNavMenu } from "@/components/common/quick-nav-menu";
import { DemoVideoButton } from "@/components/common/demo-video-button";

interface AppHeaderProps {
  // 페이지별 커스터마이징 옵션
  pageTitle?: string;
  showDemoVideo?: boolean;
  demoVideoUrl?: string;
  demoVideoTitle?: string;
  transparentOnTop?: boolean;
  className?: string;
  customNavigation?: React.ReactNode; // 페이지별 커스텀 네비게이션 (예: 탭)
  showHomeText?: boolean; // 홈에서 아이보틀 텍스트 표시 여부
}

export function AppHeader({
  pageTitle,
  showDemoVideo = false,
  demoVideoUrl,
  demoVideoTitle,
  transparentOnTop = false,
  className = "",
  customNavigation,
  showHomeText = false,
}: AppHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header 
      className={`
        fixed top-0 left-0 right-0 z-50 
        ${transparentOnTop ? 'bg-transparent' : 'bg-white/90 backdrop-blur-md shadow-sm'}
        transition-all duration-300
        ${className}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 왼쪽: 로고 + 홈 링크 */}
          <div className="flex items-center">
            <Link 
              href="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Image
                src="/assets/logos/eyebottle-logo.png"
                alt="아이보틀"
                width={40}
                height={40}
                className="w-10 h-10 rounded-xl"
              />
              {(showHomeText || !isHome) && (
                <span className="hidden sm:block text-lg font-semibold text-slate-800">
                  아이보틀
                </span>
              )}
            </Link>
            
            {/* 페이지 제목 (선택적) */}
            {pageTitle && !isHome && (
              <>
                <span className="mx-4 text-slate-300">|</span>
                <h1 className="text-lg font-medium text-slate-700">{pageTitle}</h1>
              </>
            )}
          </div>
          
          {/* 커스텀 네비게이션 (예: 탭) */}
          {customNavigation && (
            <div className="hidden lg:flex items-center ml-8">
              {customNavigation}
            </div>
          )}

          {/* 오른쪽: 네비게이션 요소들 */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* 데모영상 버튼 (필요한 경우에만) */}
            {showDemoVideo && demoVideoUrl && (
              <div className="hidden sm:block">
                <DemoVideoButton 
                  url={demoVideoUrl}
                  title={demoVideoTitle}
                />
              </div>
            )}
            
            {/* 로그인/유저 버튼 */}
            <div className="flex items-center">
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 font-medium text-sm">
                    로그인
                  </button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      avatarBox: "w-9 h-9",
                      userButtonTrigger: "hover:opacity-80 transition-opacity"
                    },
                  }}
                />
              </SignedIn>
            </div>
            
            {/* QuickNavMenu (햄버거 메뉴) */}
            <QuickNavMenu />
          </div>
        </div>
      </div>
    </header>
  );
}

// Sticky 헤더를 위한 래퍼 컴포넌트
export function StickyAppHeader(props: AppHeaderProps) {
  return (
    <>
      <AppHeader {...props} className={`${props.className || ''} print:hidden`} />
      {/* 헤더 높이만큼 상단 여백 추가 - 인쇄 시에는 숨김 */}
      <div className="h-16 print:hidden" />
    </>
  );
}