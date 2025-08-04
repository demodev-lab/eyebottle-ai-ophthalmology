'use client';

import { useEffect } from 'react';

/**
 * 스크롤바 스타일을 동적으로 로드하는 훅
 * 커스텀 스크롤바가 필요한 컴포넌트에서만 CSS를 로드하여 성능 최적화
 */
export function useScrollbarStyles() {
  useEffect(() => {
    // 이미 로드된 경우 중복 로드 방지
    if (document.getElementById('scrollbar-styles')) {
      return;
    }

    const link = document.createElement('link');
    link.id = 'scrollbar-styles';
    link.rel = 'stylesheet';
    link.href = '/styles/scrollbar.css';
    
    document.head.appendChild(link);

    // 컴포넌트 언마운트 시 스타일 제거
    return () => {
      const existingLink = document.getElementById('scrollbar-styles');
      if (existingLink) {
        document.head.removeChild(existingLink);
      }
    };
  }, []);
}