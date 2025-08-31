/**
 * BrandPack Design System - Typography System
 * 
 * 타이포그래피 시스템을 중앙에서 관리합니다.
 * docs/ui-ux/rules.md의 디자인 시스템 가이드를 따릅니다.
 */

// 타이포그래피 스케일 정의
export const typography = {
  // Display 텍스트 (대형 제목)
  display: {
    1: {
      fontSize: '60px',
      lineHeight: '1.3',
      letterSpacing: '1px',
      fontWeight: '700',
    },
    2: {
      fontSize: '44px',
      lineHeight: '1.3',
      letterSpacing: '1px',
      fontWeight: '700',
    },
    3: {
      fontSize: '36px',
      lineHeight: '1.3',
      letterSpacing: '1px',
      fontWeight: '500',
    },
  },
  
  // Heading 텍스트 (제목)
  heading: {
    h1: {
      fontSize: '40px',
      lineHeight: '1.4',
      letterSpacing: '1px',
      fontWeight: '700',
    },
    h2: {
      fontSize: '32px',
      lineHeight: '1.4',
      letterSpacing: '1px',
      fontWeight: '700',
    },
    h3: {
      fontSize: '24px',
      lineHeight: '1.4',
      letterSpacing: '0px',
      fontWeight: '700',
    },
    h4: {
      fontSize: '19px',
      lineHeight: '1.5',
      letterSpacing: '0px',
      fontWeight: '700',
    },
  },
  
  // Body 텍스트 (본문)
  body: {
    0: {
      fontSize: '24px',
      lineHeight: '1.5',
      fontWeight: '400',
    },
    1: {
      fontSize: '19px',
      lineHeight: '1.5',
      fontWeight: '400',
    },
    2: {
      fontSize: '17px',
      lineHeight: '1.5',
      fontWeight: '400',
    },
    3: {
      fontSize: '15px',
      lineHeight: '1.5',
      fontWeight: '400',
    },
    4: {
      fontSize: '13px',
      lineHeight: '1.5',
      fontWeight: '400',
    },
  },
  
  // Body Bold 텍스트 (강조 본문)
  bodyBold: {
    0: {
      fontSize: '24px',
      lineHeight: '1.5',
      fontWeight: '700',
    },
    1: {
      fontSize: '19px',
      lineHeight: '1.5',
      fontWeight: '700',
    },
    2: {
      fontSize: '17px',
      lineHeight: '1.5',
      fontWeight: '700',
    },
    3: {
      fontSize: '15px',
      lineHeight: '1.5',
      fontWeight: '700',
    },
    4: {
      fontSize: '13px',
      lineHeight: '1.5',
      fontWeight: '700',
    },
  },
} as const;

// Tailwind 클래스 매핑
export const typographyClasses = {
  // Display 클래스
  display: {
    1: 'text-display-1',
    2: 'text-display-2',
    3: 'text-display-3',
  },
  
  // Heading 클래스
  heading: {
    h1: 'text-h1',
    h2: 'text-h2',
    h3: 'text-h3',
    h4: 'text-h4',
  },
  
  // Body 클래스
  body: {
    0: 'text-body-0',
    1: 'text-body-1',
    2: 'text-body-2',
    3: 'text-body-3',
    4: 'text-body-4',
  },
  
  // Body Bold 클래스
  bodyBold: {
    0: 'text-body-0-bold',
    1: 'text-body-1-bold',
    2: 'text-body-2-bold',
    3: 'text-body-3-bold',
    4: 'text-body-4-bold',
  },
} as const;

// 반응형 타이포그래피 헬퍼
export const responsiveTypography = {
  // 모바일 우선 반응형 제목
  title: 'text-h3 md:text-h2 lg:text-h1',
  subtitle: 'text-h4 md:text-h3',
  
  // 모바일 우선 반응형 본문
  body: 'text-body-3 md:text-body-2',
  small: 'text-body-4 md:text-body-3',
  
  // 채팅 UI 전용 (더 작은 글자)
  chatMessage: 'text-body-4 md:text-body-3',
  chatInput: 'text-body-3',
  chatTimestamp: 'text-body-4',
  chatProvider: 'text-body-4-bold',
} as const;

// 타이포그래피 유틸리티 함수
export const typographyUtils = {
  // 스타일 객체 가져오기
  getStyle: (type: 'display' | 'heading' | 'body' | 'bodyBold', level: string) => {
    const styles = typography[type];
    return styles[level as keyof typeof styles] || {};
  },
  
  // 클래스명 가져오기
  getClass: (type: 'display' | 'heading' | 'body' | 'bodyBold', level: string) => {
    const classes = typographyClasses[type];
    return classes[level as keyof typeof classes] || '';
  },
  
  // 반응형 클래스 조합
  responsive: (mobile: string, tablet?: string, desktop?: string) => {
    let className = mobile;
    if (tablet) className += ` md:${tablet}`;
    if (desktop) className += ` lg:${desktop}`;
    return className;
  },
};

// Type exports
export type Typography = typeof typography;
export type TypographyClasses = typeof typographyClasses;
export type ResponsiveTypography = typeof responsiveTypography;
