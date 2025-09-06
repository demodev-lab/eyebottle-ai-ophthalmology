// ==================== 환자 관련 타입 ====================
export interface EyeShotPatient {
  id: string;                    // UUID (crypto.randomUUID())
  user_id: string;               // 의사 ID (Clerk)
  name: string;
  gender: 'M' | 'F';
  birth_date: string;            // YYYY-MM-DD
  chart_number?: string;         // 선택적
  is_protected: boolean;         // 보호환자 여부 (비용 계산용)
  created_at: string;            // ISO string
  updated_at: string;
}

// ==================== 약물 타입 ====================
export enum DrugType {
  AVASTIN = 'AV',               // 아바스틴 (비급여)
  EYLEA = 'EY',                 // 아일리아 2mg
  EYLEA_8 = 'E8',               // 아일리아 8mg (특례)
  LUCENTIS = 'LT',              // 루센티스
  LUCENVIS = 'BS',              // 루센비에스 (바이오시밀러)
  BEOVU = 'BO',                 // 비오뷰 (특례)
  VABYSMO = 'VB',               // 바비스모 (특례)
  OZURDEX = 'OZ',               // 오저덱스 (스테로이드)
  TA = 'TA'                     // 트리암시놀론
}

// ==================== 질환 타입 ====================
export enum DiseaseType {
  AMD = 'AMD',                  // 황반변성 (습성)
  DME = 'DME',                  // 당뇨황반부종
  BRVO = 'BRVO',                // 망막분지정맥폐쇄
  CRVO = 'CRVO',                // 망막중심정맥폐쇄 (비급여)
  mCNV = 'mCNV',                // 근시성 맥락막신생혈관
  UVEITIS = 'UVEITIS'           // 포도막염
}

// ==================== 주사 기록 타입 ====================
export interface EyeShotInjection {
  id: string;
  patient_id: string;            // EyeShotPatient.id 참조
  injection_date: string;        // YYYY-MM-DD
  injection_eye: 'OD' | 'OS' | 'BOTH';  // 우안/좌안/양안
  drug_type: DrugType;          // 약물 종류
  disease: DiseaseType;         // 질환
  dose_number: number;          // 회차 (자동계산)
  interval_weeks?: number;      // 이전 주사와의 간격 (자동계산)
  
  // 검사 데이터 (질환별 선택 입력)
  visual_acuity?: number;       // 시력 (소수점)
  cmt?: number;                 // 중심황반두께 (μm)
  mnv_positive?: boolean;       // MNV 양성 여부
  hba1c?: number;               // 당화혈색소 (%)
  fluid_positive?: boolean;     // 망막내액 여부
  
  // 보험 검증 결과
  insurance_type: 'covered' | 'special' | 'uncovered';
  insurance_valid?: boolean;    // EyeShot 판단 결과
  insurance_reason?: string;    // 불가 사유
  estimated_cost?: number;      // 예상 비용 (원)
  
  notes?: string;               // 추가 메모
  created_at: string;
}

// ==================== 보험 관련 타입 ====================
export type InsuranceStatus = 'covered' | 'special' | 'uncovered';

export interface InsuranceRule {
  id: string;
  disease: DiseaseType;
  drug: DrugType;
  conditions: {
    cmt_min?: number;           // CMT ≥ 300μm
    va_max?: number;            // 시력 ≤ 0.5  
    va_min?: number;            // 시력 > 0.1
    max_doses_unilateral?: number;  // 단안 최대 횟수
    max_doses_bilateral?: number;   // 양안 합 최대 횟수
    interval_weeks?: number;    // 주사 간격 (주)
    time_limit_months?: number; // 발병 후 시간 제한 (월)
    special_conditions?: string[]; // 기타 조건
  };
  covered: boolean;             // 급여 대상 여부
  coverage_type: InsuranceStatus;
  updated_at: string;           // 기준 업데이트 날짜
}

export interface ValidationResult {
  isValid: boolean;
  coverage_type: InsuranceStatus;
  reasons: string[];
  estimated_cost: number;
  warnings?: string[];
}

// ==================== 대시보드 관련 타입 ====================
export interface RecentInjectionsFilter {
  period: '1w' | '2w' | '1m' | '3m' | '6m' | 'all';
  sortBy: 'date' | 'patient' | 'drug' | 'status';
  sortOrder: 'asc' | 'desc';
  filterBy?: {
    insuranceStatus?: InsuranceStatus[];
    drug?: DrugType[];
    disease?: DiseaseType[];
    eye?: ('OD' | 'OS')[];
  };
  itemsPerPage: number;
  currentPage: number;
}

export interface DashboardSettings {
  defaultPeriod: RecentInjectionsFilter['period'];
  defaultSort: RecentInjectionsFilter['sortBy'];
  defaultItemsPerPage: number;
  showInsuranceStatus: boolean;
  showCostEstimate: boolean;
  autoRefreshInterval?: number; // 분 단위 (0: 비활성)
}

export interface RecentInjectionsResponse {
  injections: EyeShotInjection[];
  patients: Map<string, EyeShotPatient>;
  totalCount: number;
  pageInfo: {
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// ==================== 사용자 설정 타입 ====================
export interface DrugCost {
  covered: number | null;    // 급여 환자 부담금 (null = 불가)
  special: number | null;    // 특례 환자 부담금 (null = 불가)
  uncovered: number | null;  // 비급여 총 비용 (null = 불가)
  protected: number | null;  // 보호환자 부담금 (null = 불가)
}

export interface EyeShotUserSettings {
  id: string;
  user_id: string;
  
  // 비용 설정 (병원별)
  drug_costs: Record<DrugType, DrugCost>;
  
  // 문서 템플릿
  templates: {
    emr: string;                // EMR 텍스트 템플릿
    insurance_ppt?: string;      // 보험청구 PPT 템플릿 (보류)
    referral_pdf?: string;       // 타원의뢰 PDF 템플릿
  };
  
  created_at: string;
  updated_at: string;
}

// ==================== EMR 관련 타입 ====================
export interface EMRTemplate {
  id: string;
  name: string;
  template_type: 'daily' | 'summary';
  template: string;
  variables: string[];
  is_default: boolean;
  disease_type?: DiseaseType;
  drug_type?: DrugType;
  created_at: string;
  updated_at: string;
}

export interface EMRVariableMap {
  // 과거 기준 (지난 주사 → 현재)
  '{{last_eye_kr}}': string;
  '{{last_drug_name}}': string;
  '{{last_dose_number}}': string;
  '{{last_interval}}': string;
  
  // 현재 기준 (오늘 검사/주사)
  '{{today_visual_acuity}}': string;
  '{{today_injection_code}}': string;
  '{{total_od_count}}': string;
  '{{total_os_count}}': string;
  
  // 미래 기준 (다음 계획)
  '{{next_plan}}': string;
  '{{next_exam}}': string;
  
  // 공통 변수
  '{{patient_name}}': string;
  '{{age}}': string;
  '{{diagnosis}}': string;
  '{{treatment_history}}': string;
  '{{oct_findings}}': string;
  '{{insurance_status}}': string;
  '{{custom_comment}}': string;
}

// ==================== 타원의뢰서 관련 타입 ====================
export interface ReferralTemplate {
  id: string;
  name: string;
  is_default: boolean;
  sections: {
    patient_info: boolean;
    diagnosis: boolean;
    injection_summary: boolean;
    injection_detail: boolean;
    exam_findings: boolean;
    referral_reason: boolean;
    notes: boolean;
    hospital_footer: boolean;
  };
  custom_fields?: {
    field_name: string;
    field_type: 'text' | 'textarea' | 'select';
    options?: string[];
  }[];
  created_at: string;
  updated_at: string;
}

// LocalStorage 키 상수는 src/lib/eyeshot/constants.ts에서 STORAGE_KEYS로 정의됨
// 중복 정의 제거하여 단일 소스 유지
