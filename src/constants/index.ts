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

// 치료방법별 색상 (database.ts의 DEFAULT_SETTINGS.treatmentColors와 동일하게 유지)
// 파스텔톤 색상 (설정 및 UI용)
export const TREATMENT_COLORS_PASTEL: Record<string, string> = {
  'none': '#FAF5F0',            // 매우 연한 아이보리
  'atropine_0.042': '#E8F5E9',  // 연한 민트그린
  'atropine_0.05': '#E3F2FD',   // 연한 스카이블루
  'atropine_0.063': '#F3E5F5',  // 연한 라벤더
  'atropine_0.125': '#FCE4EC',  // 연한 핑크
  'dream_lens': '#FFF3E0',      // 연한 피치
  'myosight': '#E0F2F1',        // 연한 시안
  'dims_glasses': '#FFF9C4',    // 연한 레몬
  'combined': '#F1F8E9',        // 연한 라임
};

// 치료방법별 색상 (차트 배경용 - 더 높은 투명도)
export const TREATMENT_COLORS: Record<string, string> = {
  'none': 'rgba(250, 245, 240, 0.4)',              // 매우 연한 아이보리
  'atropine_0.042': 'rgba(129, 199, 132, 0.4)',    // 민트그린
  'atropine_0.05': 'rgba(100, 181, 246, 0.4)',     // 스카이블루
  'atropine_0.063': 'rgba(186, 104, 200, 0.4)',    // 라벤더
  'atropine_0.125': 'rgba(240, 98, 146, 0.4)',     // 핑크
  'dream_lens': 'rgba(255, 183, 77, 0.4)',         // 피치
  'myosight': 'rgba(77, 182, 172, 0.4)',           // 시안
  'dims_glasses': 'rgba(255, 241, 118, 0.4)',      // 레몬
  'combined': 'rgba(174, 213, 129, 0.4)',          // 라임
};

// 치료방법별 진한 색상 (범례용) - 파스텔톤보다 약간 진한 색상
export const TREATMENT_COLORS_SOLID: Record<string, string> = {
  'none': '#F5E6D3',            // 연한 아이보리
  'atropine_0.042': '#81C784',  // 민트그린
  'atropine_0.05': '#64B5F6',   // 스카이블루
  'atropine_0.063': '#BA68C8',  // 라벤더
  'atropine_0.125': '#F06292',  // 핑크
  'dream_lens': '#FFB74D',      // 피치
  'myosight': '#4DB6AC',        // 시안
  'dims_glasses': '#FFF176',    // 레몬
  'combined': '#AED581',        // 라임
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

// MyoCare 차트 특정 상수
export const MYOCARE_CHART_CONSTANTS = {
  // SVG 렌더링 대기
  SVG_RENDER_MAX_ATTEMPTS: 30,        // 최대 렌더링 확인 시도 횟수
  SVG_RENDER_CHECK_INTERVAL: 100,     // 렌더링 확인 간격 (ms)
  SVG_RENDER_SAFETY_DELAY: 200,       // 추가 안전 여유 시간 (ms)
  
  // EMR 복사
  EMR_COPY_SUCCESS_DURATION: 2000,    // 복사 성공 메시지 표시 시간 (ms)
  
  // 차트 Y축 도메인
  SE_Y_DOMAIN: [-20, 2] as [number, number],  // 등가구면 굴절력: +2D ~ -20D
  AL_Y_DOMAIN: [20, 30] as [number, number],  // 안축장: 20mm ~ 30mm
  
  // 근시 기준선 (의학적 기준)
  MYOPIA_REFERENCE_LINES: {
    SE_HIGH_MYOPIA: -6,        // 고도근시 (SE ≤ -6.00 D)
    SE_EXTREME_MYOPIA: -10,    // 초고도근시 (SE ≤ -10.00 D)
    AL_HIGH_MYOPIA: 25.5,      // 고도근시 (AL ≥ 25.5 mm)
    AL_EXTREME_MYOPIA: 27.5,     // 초고도근시 (AL ≥ 27.5 mm)
  },
  
  // 차트 마진
  DEFAULT_CHART_MARGIN: { 
    top: 20, 
    right: 50, 
    left: 50, 
    bottom: 60 
  },
  
  // 치료 구간 투명도
  TREATMENT_AREA_OPACITY: 0.15,       // 과거 치료 구간
  CURRENT_TREATMENT_OPACITY: 0.25,    // 현재 치료 구간
  
  // 차트 애니메이션
  CHART_ANIMATION_DISABLED: false,    // 인쇄 시 애니메이션 비활성화
  
  // 테이블 스크롤
  EXAM_HISTORY_MAX_HEIGHT: 500,       // 검사 이력 테이블 최대 높이 (px)
} as const;