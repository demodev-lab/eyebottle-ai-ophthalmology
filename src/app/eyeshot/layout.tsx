import { StickyAppHeader } from '@/components/common/app-header';
import { EyeShotTabNavigation } from '@/components/eyeshot/common/tab-navigation';
import { Toaster } from '@/components/ui/sonner';

export default function EyeShotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="눈주사케어 차트"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/dQw4w9WgXcQ"
        demoVideoTitle="눈주사케어 차트 데모영상"
        customNavigation={<EyeShotTabNavigation />}
      />
      <main className="container mx-auto px-6 lg:px-8 py-4">
        {children}
      </main>
      <Toaster position="top-right" />
    </div>
  );
}