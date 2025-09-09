import { StickyAppHeader } from '@/components/common/app-header';
import { MyoCareTabNavigation } from '@/components/myocare/common/tab-navigation';
import { Toaster } from '@/components/ui/sonner';

export default function MyoCareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="근시케어 차트"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/pgTEwTZTKlk?si=vHAW42IClD6Q2Nvx"
        demoVideoTitle="근시케어 차트 데모영상"
        customNavigation={<MyoCareTabNavigation />}
      />
      <main className="container mx-auto px-6 lg:px-8 h-[calc(100vh-64px)] overflow-hidden flex flex-col min-h-0">
        {children}
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
