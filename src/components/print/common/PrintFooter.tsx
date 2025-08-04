import React from 'react';

interface PrintFooterProps {
  /** 푸터에 표시할 기관명 */
  organizationName?: string;
  /** 기관 웹사이트 URL */
  websiteUrl?: string;
  /** 기관 설명 */
  description?: string;
  /** 로고 텍스트 (아이콘 대신 텍스트로 표시) */
  logoText?: string;
  /** 로고 배경색 */
  logoBgColor?: string;
  /** 커스텀 클래스명 */
  className?: string;
}

export function PrintFooter({
  organizationName = '아이보틀 근시진행관리 시스템',
  websiteUrl = 'eyebottle.kr',
  description = 'AI 기반 근시 진행 예측 및 관리 플랫폼',
  logoText = '아',
  logoBgColor = 'bg-blue-600',
  className = ''
}: PrintFooterProps) {
  return (
    <footer className={`hidden print:block mt-12 pt-6 border-t border-slate-300 ${className}`}>
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 ${logoBgColor} rounded-lg flex items-center justify-center`}>
            <span className="text-white font-bold text-lg">{logoText}</span>
          </div>
          <div className="text-sm">
            <p className="font-bold text-slate-800">{organizationName}</p>
            <p className="text-slate-600">{websiteUrl}</p>
            <p className="text-slate-600">{description}</p>
          </div>
        </div>
        <div className="text-right text-sm text-slate-600">
          <p id="print-date" className="font-medium"></p>
          <p className="mt-1">© {new Date().getFullYear()} Eyebottle. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}