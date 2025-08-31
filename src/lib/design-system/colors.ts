/**
 * BrandPack Design System - Color System
 * 
 * 모든 색상은 이 파일에서 중앙 관리됩니다.
 * docs/ui-ux/rules.md의 디자인 시스템 가이드를 따릅니다.
 */

// BrandPack 디자인 시스템 색상 팔레트
export const colors = {
  // Gray 팔레트 (0-100)
  gray: {
    0: "#FFFFFF",    // 순수 흰색
    5: "#F6F6F6",    // 매우 연한 회색 배경
    20: "#E1DFDF",   // 연한 보더
    30: "#B3B3B3",   // 비활성 텍스트
    40: "#878787",   // 보조 텍스트
    50: "#757575",   // 설명 텍스트
    60: "#666666",   // 일반 텍스트
    70: "#4D4D4D",   // 강조 텍스트
    80: "#333333",   // 제목 텍스트
    100: "#000000",  // 순수 검정
  },
  
  // Beige 팔레트 (Primary 색상군)
  beige: {
    5: "#EEE9E5",    // 매우 연한 베이지 배경
    10: "#E8E2DD",   // 연한 베이지 배경
    20: "#E4D7CE",   // 베이지 배경
    30: "#D9C6B9",   // 연한 베이지
    40: "#C9AD99",   // 중간 베이지
    50: "#B49985",   // 베이지
    60: "#9E8573",   // Primary 베이지 (주 색상)
    70: "#7E6D60",   // 진한 베이지
    80: "#534840",   // 매우 진한 베이지
    90: "#3C332E",   // 거의 검정 베이지
  },
  
  // Navy 팔레트 (Secondary 색상군)
  navy: {
    5: "#EEF4FA",    // 매우 연한 네이비 배경
    10: "#DEE5ED",   // 연한 네이비 배경
    20: "#C3D1DE",   // 네이비 배경
    30: "#A8BCCF",   // 연한 네이비
    40: "#7292B1",   // 중간 네이비
    50: "#4A6886",   // 네이비
    60: "#364C62",   // Secondary 네이비 (보조 색상)
    70: "#2C3E50",   // 진한 네이비
    80: "#233445",   // 매우 진한 네이비
    90: "#15293D",   // 거의 검정 네이비
  },
  
  // Sky 팔레트 (아이보틀 브랜드 하늘색)
  sky: {
    5: "#F0F9FF",    // 매우 연한 하늘 배경
    10: "#E0F2FE",   // 연한 하늘 배경  
    20: "#BAE6FD",   // 하늘 배경
    30: "#7DD3FC",   // 연한 하늘
    40: "#38BDF8",   // 중간 하늘
    50: "#0EA5E9",   // 하늘
    60: "#0284C7",   // Primary 하늘 (주 색상)
    70: "#0369A1",   // 진한 하늘
    80: "#075985",   // 매우 진한 하늘
    90: "#0C4A6E",   // 거의 검정 하늘
  },

  // Accent 색상
  accent: {
    point: "#F44949",    // 강조/오류 빨강
    success: "#A3DA24",  // 성공 초록
    warning: "#F59E0B",  // 경고 주황
    info: "#3B82F6",     // 정보 파랑
  }
} as const;

// 용도별 색상 매핑 (의미론적 색상)
export const semanticColors = {
  // 주요 색상
  primary: colors.sky[60],
  secondary: colors.sky[70],
  
  // 배경 색상
  background: {
    primary: colors.gray[0],        // 메인 배경 (흰색)
    secondary: colors.gray[5],      // 보조 배경
    tertiary: colors.sky[5],        // 3차 배경 (하늘색)
    elevated: colors.gray[0],       // 카드/모달 배경
    overlay: "rgba(0, 0, 0, 0.5)",  // 오버레이
  },
  
  // 텍스트 색상
  text: {
    primary: colors.gray[100],      // 주 텍스트
    secondary: colors.gray[70],     // 보조 텍스트
    tertiary: colors.gray[50],      // 3차 텍스트
    muted: colors.gray[40],         // 비활성 텍스트
    inverse: colors.gray[0],        // 반전 텍스트 (어두운 배경용)
    brand: colors.sky[60],          // 브랜드 텍스트
  },
  
  // 보더 색상
  border: {
    default: colors.gray[20],       // 기본 보더
    light: colors.gray[5],          // 연한 보더
    strong: colors.gray[30],        // 강한 보더
    focus: colors.sky[60],          // 포커스 보더
  },
  
  // 상태 색상
  status: {
    error: colors.accent.point,     // 오류
    success: colors.accent.success, // 성공
    warning: colors.accent.warning, // 경고
    info: colors.accent.info,       // 정보
  },
  
  // 채팅 관련 색상
  chat: {
    userBubble: colors.sky[60],             // 사용자 메시지 버블
    userText: colors.gray[0],               // 사용자 메시지 텍스트
    assistantBubble: colors.sky[5],         // AI 메시지 버블
    assistantText: colors.gray[100],        // AI 메시지 텍스트
    inputBg: colors.gray[0],                // 입력창 배경
    inputBorder: colors.sky[20],            // 입력창 보더
    inputFocus: colors.sky[60],             // 입력창 포커스
  }
} as const;

// Type exports for TypeScript
export type ColorPalette = typeof colors;
export type SemanticColors = typeof semanticColors;
