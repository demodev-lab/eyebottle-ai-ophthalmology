// 날짜 관련 상수
export const DATE_CONSTANTS = {
  MIN_EXAM_INTERVAL_DAYS: 30,      // 최소 검사 간격 (진행률 계산을 위한 최소 일수)
  ACTIVE_PATIENT_DAYS: 180,        // 활성 환자 기준
  RECENT_PATIENT_DAYS: 30,         // 최근 환자 기준
  DAYS_IN_YEAR: 365.25,           // 연간 일수 (윤년 고려)
  WEEK_DAYS: 7,                   // 주간 일수
} as const;

// 차트 관련 상수
export const CHART_CONSTANTS = {
  HEIGHT: 400,
  MARGINS: { top: 5, right: 30, left: 20, bottom: 5 },
  TICK_PADDING: 10,
  LEGEND_ICON_SIZE: 14,
} as const;

// 위험도 색상 상수
export const RISK_COLORS = {
  RED: '#ef4444',        // red-500
  YELLOW: '#eab308',     // yellow-500
  GREEN: '#22c55e',      // green-500
  RED_BG: '#fee2e2',     // red-100
  YELLOW_BG: '#fef3c7',  // yellow-100
  GREEN_BG: '#dcfce7',   // green-100
} as const;

// 위험도 텍스트
export const RISK_TEXT = {
  RED: '고위험',
  YELLOW: '중위험',
  GREEN: '정상',
} as const;

// 치료방법별 색상 (차트 배경용 - 30% 투명도)
export const TREATMENT_COLORS: Record<string, string> = {
  'atropine_0.042': 'rgba(200, 230, 201, 0.5)',    // 연한 민트그린 50% opacity
  'atropine_0.05': 'rgba(187, 222, 251, 0.5)',     // 연한 스카이블루 50% opacity
  'atropine_0.063': 'rgba(225, 190, 231, 0.5)',    // 연한 라벤더 50% opacity
  'atropine_0.125': 'rgba(248, 187, 208, 0.5)',    // 연한 핑크 50% opacity
  'dream_lens': 'rgba(255, 224, 178, 0.5)',        // 연한 피치 50% opacity
  'myosight': 'rgba(178, 235, 242, 0.5)',          // 연한 시안 50% opacity
  'dims_glasses': 'rgba(255, 245, 157, 0.5)',      // 연한 레몬 50% opacity
  'combined': 'rgba(220, 237, 200, 0.5)',          // 연한 라임 50% opacity
};

// 치료방법별 진한 색상 (범례용)
export const TREATMENT_COLORS_SOLID: Record<string, string> = {
  'atropine_0.042': '#66BB6A',  // 민트그린
  'atropine_0.05': '#42A5F5',   // 스카이블루
  'atropine_0.063': '#AB47BC',  // 라벤더
  'atropine_0.125': '#EC407A',  // 핑크
  'dream_lens': '#FFB74D',      // 피치
  'myosight': '#26C6DA',        // 시안
  'dims_glasses': '#FFEE58',    // 레몬
  'combined': '#9CCC65',        // 라임
};

// 진행률 계산 관련 상수
export const PROGRESSION_CONSTANTS = {
  MAX_VISITS_FOR_CALCULATION: 10,  // 최대 검사 횟수
  MIN_VISITS_FOR_PROGRESSION: 2,   // 진행률 계산을 위한 최소 검사 횟수
  HIGH_RELIABILITY_DAYS: 90,       // 높은 신뢰도 기준 (일)
  MEDIUM_RELIABILITY_DAYS: 60,     // 중간 신뢰도 기준 (일)
} as const;

// 차트 Y축 범위 상수
export const CHART_Y_RANGES = {
  SE: { min: -20, max: 5 },
  AL: { min: 20, max: 30 },
} as const;

// 인쇄 관련 상수
export const PRINT_CONSTANTS = {
  DELAY_BEFORE_PRINT: 1000,   // 인쇄 전 대기 시간 (ms) - SVG 렌더링 여유시간
  DELAY_AFTER_PRINT: 1000,    // 인쇄 후 대기 시간 (ms)
} as const;