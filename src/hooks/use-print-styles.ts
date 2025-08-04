'use client';

import { useEffect } from 'react';

/**
 * 인쇄 스타일을 동적으로 로드하는 훅
 * 인쇄 기능이 필요한 페이지에서만 CSS를 로드하여 성능 최적화
 */
export function usePrintStyles() {
  useEffect(() => {
    // 이미 로드된 경우 중복 로드 방지
    if (document.getElementById('print-styles')) {
      return;
    }

    const link = document.createElement('link');
    link.id = 'print-styles';
    link.rel = 'stylesheet';
    link.href = '/styles/print.css';
    link.media = 'print';
    
    document.head.appendChild(link);

    // 컴포넌트 언마운트 시 스타일 제거
    return () => {
      const existingLink = document.getElementById('print-styles');
      if (existingLink) {
        document.head.removeChild(existingLink);
      }
    };
  }, []);
}