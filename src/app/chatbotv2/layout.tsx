"use client";

import { usePathname } from 'next/navigation';
import { StickyAppHeader } from '@/components/common/app-header';
import { DEMO_VIDEO_URLS, DEMO_VIDEO_TITLES } from '@/constants/demo-videos';
import { semanticColors, colors } from '@/lib/design-system/colors';
import { typography } from '@/lib/design-system/typography';

export default function ChatbotV2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(to bottom right, ${colors.gray[5]}, ${colors.beige[5]}, ${colors.navy[5]})`
      }}
    >
      <StickyAppHeader
        pageTitle="아이보틀 챗봇"
        showDemoVideo={true}
        demoVideoUrl={DEMO_VIDEO_URLS.CHATBOT || "https://www.youtube.com/watch?v=example"}
        demoVideoTitle={DEMO_VIDEO_TITLES.CHATBOT || "아이보틀 챗봇 사용법"}
        customNavigation={(
          <div className="flex gap-1">
            <a
              href="/chatbotv2"
              className="px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
              style={{
                ...typography.bodyBold[3],
                backgroundColor: pathname === '/chatbotv2' ? semanticColors.primary : semanticColors.background.elevated,
                color: pathname === '/chatbotv2' ? semanticColors.text.inverse : semanticColors.text.secondary,
                border: `1px solid ${pathname === '/chatbotv2' ? 'transparent' : semanticColors.border.light}`
              }}
            >
              💬 채팅
            </a>
            <a
              href="/chatbotv2/examples"
              className="px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
              style={{
                ...typography.bodyBold[3],
                backgroundColor: pathname === '/chatbotv2/examples' ? semanticColors.primary : semanticColors.background.elevated,
                color: pathname === '/chatbotv2/examples' ? semanticColors.text.inverse : semanticColors.text.secondary,
                border: `1px solid ${pathname === '/chatbotv2/examples' ? 'transparent' : semanticColors.border.light}`
              }}
            >
              📝 예시 관리
            </a>
            <a
              href="/chatbotv2/admin"
              className="px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
              style={{
                ...typography.bodyBold[3],
                backgroundColor: pathname === '/chatbotv2/admin' ? semanticColors.primary : semanticColors.background.elevated,
                color: pathname === '/chatbotv2/admin' ? semanticColors.text.inverse : semanticColors.text.secondary,
                border: `1px solid ${pathname === '/chatbotv2/admin' ? 'transparent' : semanticColors.border.light}`
              }}
            >
              ⚙️ 관리자
            </a>
          </div>
        )}
      />
      
      <main className="container mx-auto px-6 lg:px-8 py-8">
        {children}
      </main>
      
      {/* V2 표시 배지 */}
      <div className="fixed bottom-4 right-4 z-40">
        <div 
          className="px-3 py-1 rounded-full shadow-lg"
          style={{
            backgroundColor: semanticColors.secondary,
            color: semanticColors.text.inverse,
            ...typography.bodyBold[4]
          }}
        >
          아이보틀 챗봇
        </div>
      </div>
    </div>
  );
}