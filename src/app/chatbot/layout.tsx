import { StickyAppHeader } from '@/components/common/app-header';
import { Toaster } from '@/components/ui/sonner';

export default function ChatbotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="AI 진료보조"
        showDemoVideo={false}
      />
      <main className="container mx-auto px-6 lg:px-8 py-4">
        {children}
      </main>
      <Toaster position="bottom-right" />
    </div>
  );
}