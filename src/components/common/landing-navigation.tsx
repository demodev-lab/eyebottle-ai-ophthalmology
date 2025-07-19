'use client';

interface LandingNavigationProps {
  onUpdateClick: () => void;
}

export function LandingNavigation({ onUpdateClick }: LandingNavigationProps) {
  return (
    <nav className="flex items-center space-x-8">
      <a 
        href="#features" 
        className="text-base font-medium text-slate-600 hover:text-blue-600 transition-colors"
      >
        주요 기능
      </a>
      <button 
        onClick={onUpdateClick} 
        className="text-base font-medium text-slate-600 hover:text-blue-600 transition-colors"
      >
        업데이트
      </button>
      <a 
        href="#footer-nav" 
        className="text-base font-medium text-slate-600 hover:text-blue-600 transition-colors"
      >
        소개
      </a>
      <a 
        href="#footer-nav" 
        className="text-base font-medium text-slate-600 hover:text-blue-600 transition-colors"
      >
        문의
      </a>
    </nav>
  );
}