'use client';

import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { SignIn } from '@clerk/nextjs';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignUpClick?: () => void;
}

export default function LoginModal({ isOpen, onClose, onSignUpClick }: LoginModalProps) {
  if (!isOpen) return null;

  // Clerk의 회원가입 링크 클릭을 감지하여 커스텀 핸들러 호출
  React.useEffect(() => {
    if (!isOpen || !onSignUpClick) return;

    const handleSignUpClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a[href="#/sign-up"]') || 
          target.closest('button')?.textContent?.includes('회원가입') ||
          target.closest('a')?.textContent?.includes('Sign up')) {
        e.preventDefault();
        onSignUpClick();
      }
    };

    document.addEventListener('click', handleSignUpClick);
    return () => document.removeEventListener('click', handleSignUpClick);
  }, [isOpen, onSignUpClick]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-start justify-center p-2 sm:p-4 pt-4 sm:pt-8 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl my-auto min-h-0 max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden">
        {/* 모달 헤더 - 고정 */}
        <div className="flex items-center justify-between p-4 sm:p-6 flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-lg transition-colors z-10"
          >
            <XMarkIcon className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Clerk SignIn 컴포넌트 */}
        <div className="flex-1 overflow-y-auto">
          <SignIn 
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none bg-transparent",
                header: "hidden",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                socialButtonsBlockButton: "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all duration-200",
                formButtonPrimary: "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-[1.02]",
                footerActionLink: "text-blue-600 hover:text-blue-700 font-semibold hover:underline",
                formFieldInput: "rounded-xl border-slate-200 bg-white/80 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                formFieldLabel: "text-sm font-semibold text-slate-700",
                dividerLine: "bg-slate-200",
                dividerText: "text-slate-500 bg-white",
              }
            }}
            routing="hash"
            signUpUrl={onSignUpClick ? "#" : undefined}
          />
        </div>
      </div>
    </div>
  );
}