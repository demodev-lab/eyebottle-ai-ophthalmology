import { DrugType, DrugCost } from '@/types/eyeshot-database';

// ==================== LocalStorage 키 ====================
export const STORAGE_KEYS = {
  // 전역 키 (사용자 무관)
  CURRENT_USER: 'eyeshot_current_user',
  PATIENTS: 'eyeshot_patients',
  INJECTIONS: 'eyeshot_injections',
  INSURANCE_RULES: 'eyeshot_insurance_rules',       // 전역 보험 규칙 데이터
  
  // 사용자별 키 (userId 접미사 필요)
  USER_SETTINGS: 'eyeshot_user_settings_',          // 사용자별 설정
  COST_SETTINGS: 'eyeshot_cost_settings_',          // 사용자별 비용 설정
  DASHBOARD_SETTINGS: 'eyeshot_dashboard_settings_', // 사용자별 대시보드 설정
  EMR_TEMPLATES: 'eyeshot_emr_templates_',          // 사용자별 EMR 템플릿
  EMR_SETTINGS: 'eyeshot_emr_settings_',            // 사용자별 EMR 설정
  REFERRAL_TEMPLATES: 'eyeshot_referral_templates_', // 사용자별 의뢰서 템플릿
  RECENT_FILTER: 'eyeshot_recent_filter_',          // 사용자별 최근 필터 설정
  CLAIM_HISTORY: 'eyeshot_claim_history_',          // 사용자별 청구 내역
  INSURANCE_RULE_SETTINGS: 'eyeshot_insurance_rule_settings_' // 사용자별 보험 설정 (전역 INSURANCE_RULES와 별개)
} as const;

// ==================== 기본 비용 설정 ====================
export const DEFAULT_DRUG_COSTS: Record<DrugType, DrugCost> = {
  [DrugType.AVASTIN]: {
    covered: null,       // 급여 불가
    special: null,       // 특례 불가
    uncovered: 155000,   // 아바스틴 비급여
    protected: 120000
  },
  [DrugType.EYLEA]: {
    covered: 77050,      // 아일리아 급여 부담금
    special: 119250,     // 아일리아 8mg 특례 부담금  
    uncovered: 374400,   // 아일리아 비급여 전액
    protected: 120000    // 보호환자 부담금
  },
  [DrugType.EYLEA_8]: {
    covered: null,       // 급여 불가
    special: 119250,
    uncovered: 450000,
    protected: 120000
  },
  [DrugType.LUCENTIS]: {
    covered: 65300,
    special: 95200,
    uncovered: 320000,
    protected: 120000
  },
  [DrugType.LUCENVIS]: {
    covered: 58770,
    special: 85680,
    uncovered: 288000,
    protected: 120000
  },
  [DrugType.BEOVU]: {
    covered: null,       // 급여 불가
    special: 110000,
    uncovered: 400000,
    protected: 120000
  },
  [DrugType.VABYSMO]: {
    covered: null,       // 급여 불가
    special: 125000,
    uncovered: 480000,
    protected: 120000
  },
  [DrugType.OZURDEX]: {
    covered: 85000,
    special: null,       // 특례 불가
    uncovered: 350000,
    protected: 120000
  },
  [DrugType.TA]: {
    covered: 5000,
    special: null,       // 특례 불가
    uncovered: 50000,
    protected: 5000
  }
};

// ==================== 색상 테마 ====================
export const COLORS = {
  // 우안 색상 (빨간색 계열)
  OD: {
    primary: '#EF4444',
    secondary: '#FEF2F2',
    border: '#FCA5A5',
    text: '#991B1B'
  },
  // 좌안 색상 (초록색 계열)
  OS: {
    primary: '#10B981',
    secondary: '#ECFDF5',
    border: '#6EE7B7',
    text: '#065F46'
  },
  // 보험 상태 색상
  insurance: {
    covered: '#3B82F6',    // 파란색 (급여)
    special: '#F59E0B',    // 주황색 (특례)
    uncovered: '#EF4444'   // 빨간색 (비급여)
  }
} as const;

// ==================== 약물명 한글 매핑 ====================
export const DRUG_NAMES: Record<DrugType, string> = {
  [DrugType.AVASTIN]: '아바스틴',
  [DrugType.EYLEA]: '아일리아',
  [DrugType.EYLEA_8]: '아일리아 8mg',
  [DrugType.LUCENTIS]: '루센티스',
  [DrugType.LUCENVIS]: '루센비에스',
  [DrugType.BEOVU]: '비오뷰',
  [DrugType.VABYSMO]: '바비스모',
  [DrugType.OZURDEX]: '오저덱스',
  [DrugType.TA]: '트리암시놀론'
};

// ==================== 약물별 색상 정의 ====================
export const DRUG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'AV': { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300' },     // 아바스틴 - 녹색
  'EY': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },           // 아일리아 - 파란색
  'E8': { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-300' },     // 아일리아 8mg - 남색
  'LT': { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },     // 루센티스 - 보라색
  'BS': { bg: 'bg-violet-100', text: 'text-violet-700', border: 'border-violet-300' },     // 루센비에스 - 연보라
  'BO': { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300' },        // 비오뷰 - 주황색
  'VB': { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-300' },           // 바비스모 - 장미색
  'OZ': { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' },     // 오저덱스 - 노란색
  'TA': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' }            // 트리암시놀론 - 회색
};

/**
 * 약물 코드에 따른 색상 클래스 반환
 */
export function getDrugColorClass(drugValue: any): { bg: string; text: string; border: string } {
  if (!drugValue) return { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-300' };
  
  const value = drugValue.toString().toUpperCase();
  
  // enum 값으로 직접 조회
  if (DRUG_COLORS[value]) {
    return DRUG_COLORS[value];
  }
  
  // DrugType enum의 값 찾기
  const enumEntry = Object.entries(DrugType).find(
    ([key, val]) => key === value || val === value
  );
  
  if (enumEntry && DRUG_COLORS[enumEntry[1]]) {
    return DRUG_COLORS[enumEntry[1]];
  }
  
  // 기본 회색
  return { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-300' };
}

// ==================== 약물명 조회 함수 ====================
/**
 * 약물 코드/이름을 한글명으로 변환
 * 다양한 형식을 지원하여 레거시 데이터와 호환
 */
export function getDrugName(drugValue: any): string {
  if (!drugValue) return '-';
  
  const value = drugValue.toString();
  
  // 1. enum 값으로 직접 조회 (예: 'AV', 'EY')
  if (DRUG_NAMES[value as DrugType]) {
    return DRUG_NAMES[value as DrugType];
  }
  
  // 2. DrugType enum의 키로 조회 (예: 'AVASTIN', 'EYLEA')
  const enumKey = Object.keys(DrugType).find(
    key => DrugType[key as keyof typeof DrugType] === value || 
           key === value || 
           key === value.toUpperCase()
  );
  
  if (enumKey && DRUG_NAMES[DrugType[enumKey as keyof typeof DrugType]]) {
    return DRUG_NAMES[DrugType[enumKey as keyof typeof DrugType]];
  }
  
  // 3. 기본 매핑 테이블
  const directMap: Record<string, string> = {
    'AV': '아바스틴',
    'EY': '아일리아',
    'E8': '아일리아 8mg',
    'LT': '루센티스',
    'BS': '루센비에스',
    'BO': '비오뷰',
    'VB': '바비스모',
    'OZ': '오저덱스',
    'TA': '트리암시놀론'
  };
  
  if (directMap[value] || directMap[value.toUpperCase()]) {
    return directMap[value] || directMap[value.toUpperCase()];
  }
  
  // 4. 원본 값 반환
  return value;
}

/**
 * 질환 코드/이름을 한글명으로 변환
 */
export function getDiseaseName(diseaseValue: any): string {
  if (!diseaseValue) return '-';
  
  const value = diseaseValue.toString();
  
  // DISEASE_NAMES 객체에서 직접 조회
  if (DISEASE_NAMES[value as keyof typeof DISEASE_NAMES]) {
    return DISEASE_NAMES[value as keyof typeof DISEASE_NAMES];
  }
  
  // 대소문자 변환 후 재시도
  const upperValue = value.toUpperCase();
  if (DISEASE_NAMES[upperValue as keyof typeof DISEASE_NAMES]) {
    return DISEASE_NAMES[upperValue as keyof typeof DISEASE_NAMES];
  }
  
  // 원본 값 반환
  return value;
}

// ==================== 질환명 한글 매핑 ====================
export const DISEASE_NAMES = {
  AMD: '황반변성',
  DME: '당뇨황반부종',
  BRVO: '망막분지정맥폐쇄',
  CRVO: '망막중심정맥폐쇄',
  mCNV: '근시성 맥락막신생혈관',
  UVEITIS: '포도막염'
} as const;

// ==================== 주사 코드 매핑 ====================
export const INJECTION_CODES: Record<DrugType, string> = {
  [DrugType.AVASTIN]: 'IVAV',
  [DrugType.EYLEA]: 'IVEY',
  [DrugType.EYLEA_8]: 'IVE8',
  [DrugType.LUCENTIS]: 'IVLT',
  [DrugType.LUCENVIS]: 'IVBS',
  [DrugType.BEOVU]: 'IVBO',
  [DrugType.VABYSMO]: 'IVVB',
  [DrugType.OZURDEX]: 'IVOZ',
  [DrugType.TA]: 'IVTA'
};
