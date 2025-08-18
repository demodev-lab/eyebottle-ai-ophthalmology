"use client";

import { usePathname } from 'next/navigation';
import { StickyAppHeader } from '@/components/common/app-header';
import { DEMO_VIDEO_URLS, DEMO_VIDEO_TITLES } from '@/constants/demo-videos';

export default function ChatbotV2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader
        pageTitle="챗봇 V2"
        showDemoVideo={true}
        demoVideoUrl={DEMO_VIDEO_URLS.CHATBOT || "https://www.youtube.com/watch?v=example"}
        demoVideoTitle={DEMO_VIDEO_TITLES.CHATBOT || "챗봇 V2 사용법"}
        customNavigation={(
          <div className="flex space-x-1">
            <a
              href="/chatbotv2"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === '/chatbotv2'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-white/50'
              }`}
            >
              💬 채팅
            </a>
            <a
              href="/chatbotv2/examples"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === '/chatbotv2/examples'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-white/50'
              }`}
            >
              📝 예시 관리
            </a>
            <a
              href="/chatbotv2/admin"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === '/chatbotv2/admin'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-white/50'
              }`}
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
        <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
          V2 Beta
        </div>
      </div>
    </div>
  );
}