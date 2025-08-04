'use client';

import { useEffect } from 'react';

/**
 * 애니메이션 스타일을 동적으로 로드하는 훅
 * 애니메이션이 필요한 페이지에서만 CSS를 로드하여 성능 최적화
 */
export function useAnimationStyles() {
  useEffect(() => {
    // 이미 로드된 경우 중복 로드 방지
    if (document.getElementById('animation-styles')) {
      return;
    }

    const link = document.createElement('link');
    link.id = 'animation-styles';
    link.rel = 'stylesheet';
    link.href = '/styles/animations.css';
    
    document.head.appendChild(link);

    // 컴포넌트 언마운트 시 스타일 제거
    return () => {
      const existingLink = document.getElementById('animation-styles');
      if (existingLink) {
        document.head.removeChild(existingLink);
      }
    };
  }, []);
}