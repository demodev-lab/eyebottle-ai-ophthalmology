# EyeShot (눈주사케어 차트) PRD

**버전**: 1.0  
**작성일**: 2025-08-21  
**최종 수정**: 2025-08-21  
**상태**: 초안 작성 중

---

## 1. 개요

### 1.1 목적 및 배경
- **목적**: 안과 의사가 유리체강내주사(IVI) 치료를 체계적으로 관리하고, 복잡한 보험 급여 기준을 자동 검증하여 효율적인 진료를 지원
- **배경**: 
  - 유리체강내주사는 AMD, DME, RVO 등 다양한 질환에서 핵심 치료법
  - 보험 급여 기준이 질환별, 약물별로 복잡하고 까다로움
  - 기존 MyoCare 시스템의 성공적인 아키텍처를 기반으로 확장

### 1.2 핵심 가치
- **보험 기준 자동 검증**: 복잡한 급여 조건을 실시간으로 체크
- **시각적 타임라인**: 양안 주사 이력을 직관적으로 파악
- **문서 자동화**: 보험청구, 타원의뢰, EMR 텍스트 자동 생성
- **데이터 기반 의사결정**: 치료 패턴 분석 및 최적화

### 1.3 예상 사용자
- **주 사용자**: 안과 전문의 (개원의, 병원 근무의)
- **부 사용자**: 안과 전공의, 간호사 (데이터 입력 보조)
- **관리자**: 보험 기준 업데이트 담당자

### 1.4 성공 지표
- **사용자 만족도**: 월 평균 5회 이상 능동적 사용
- **시간 절약**: 주사 기록 및 서류 작성 시간 50% 단축
- **정확도 향상**: 보험 청구 오류율 80% 감소
- **데이터 품질**: 누락 데이터 20% 이하 유지

---

## 2. 기능 요구사항

### 2.1 핵심 기능

#### 2.1.1 환자 관리
- **환자 등록**: 기본정보 + 보호환자 여부 체크
- **환자 목록**: 검색, 필터링, 정렬 (최근 방문일 기준)
- **환자별 통계**: 총 주사 횟수, 사용 약물, 마지막 방문일

#### 2.1.2 주사 기록 관리
- **주사 추가**: 단계적 입력 플로우 (기본정보 → 검사데이터 → 보험검증)
- **타임라인 뷰**: 
  - 상단: 주사 통계 카드 (총합, 우안/좌안별)
  - 중앙: 시각적 타임라인 (우안 왼쪽, 좌안 오른쪽)
  - 하단: 상세 테이블 (편집/삭제 가능)
- **데이터 검증**: 입력값 범위 체크, 논리적 일관성 확인

#### 2.1.3 보험 검증 시스템
- **실시간 검증**: 주사 추가 시 급여/비급여 자동 판단
- **기준 체크**: 질환별, 약물별 세부 조건 확인
- **결과 표시**: ✅ 급여가능 / ⚠️ 조건부 / ❌ 급여불가
- **예상 비용**: 급여/특례/비급여별 환자 부담금 계산

#### 2.1.4 문서 출력
- **보험청구 양식**: PPT 형태 템플릿
- **타원의뢰서**: PDF 형태 요약 자료
- **EMR 텍스트**: 클립보드 복사 가능한 진료 기록

### 2.2 부가 기능

#### 2.2.1 대시보드 통계
- **환자 현황**: 총 환자수, 활성환자수 (6개월 기준)
- **약물 분포**: 최근 주사 기준 약물별 환자 비율
- **보험 현황**: 급여/비급여 비율
- **공지사항**: 보험 기준 업데이트 알림

#### 2.2.2 최근 주사 리스트
- **기본 기간**: 최근 1개월 (설정 가능한 기간: 1주, 2주, 1개월, 3개월, 6개월, 전체)
- **표시 정보**: 
  - 환자명, 주사일, 눈(OD/OS), 약물, 질환
  - 보험상태 (급여/특례/비급여), 예상비용
  - 회차 정보, 이전 주사와의 간격
- **정렬 옵션**: 최신순(기본), 환자명순, 약물별, 보험상태별
- **필터링**: 보험상태, 약물 종류, 질환별 필터 지원
- **액션 버튼**: 각 주사 기록별 보험청구서 생성, 상세보기, 수정 버튼

#### 2.2.3 보험 청구 기능 (보류)
> **🚧 현재 보류**: 샘플 부재로 인한 구현 연기, 버튼 UI만 구현

- **일괄 청구**: 선택된 여러 주사 기록의 통합 청구서 생성 (보류)
- **개별 청구**: 각 주사 기록별 개별 청구서 생성 (PPT/PDF) (보류)
- **EMR 연동**: 청구 정보를 EMR 텍스트로 복사 (보류)
- **청구 이력**: 생성된 청구서 목록 및 재다운로드 기능 (보류)
- **자동 검증**: 청구 전 보험 적용 규칙 재검증 (보류)
- **현재 구현**: 보험청구 버튼 UI만 구현, 클릭 시 "준비 중" 메시지 표시

#### 2.2.4 설정 관리
- **개인 설정**: 
  - 약물별 비용 설정 (급여/특례/비급여/보호환자)
  - 문서 템플릿 커스터마이징
  - EMR 텍스트 양식 수정
- **관리자 설정**: 
  - 보험 급여 기준 업데이트
  - 신규 약물/질환 추가

### 2.3 제외 사항
- **통계 분석**: 시력 변화 그래프, 약물 효과 비교 (향후 고려)
- **알림 기능**: 다음 주사 예정일 알림 (향후 고려)
- **다기관 연동**: 병원간 데이터 공유 (보안상 제외)

### 2.4 제약 사항
- **데이터 격리**: 의사별 독립적인 환자 데이터베이스
- **보안**: 의료진만 접근 가능 (Clerk 인증 필수)
- **브라우저 지원**: Chrome, Safari, Edge (IE 제외)
- **반응형**: 태블릿 이상 화면 최적화 (모바일 제한적 지원)

---

## 3. 사용자 시나리오

### 3.1 주요 사용 플로우

#### 시나리오 A: 신규 환자 주사 추가
1. 환자 등록 (이름, 생년월일, 성별, 보호환자 여부)
2. 첫 주사 추가 버튼 클릭
3. 기본 정보 입력 (날짜, 눈, 약물, 질환)
4. 질환별 추가 데이터 입력 (VA, CMT, HbA1c 등)
5. 보험 검증 결과 확인 (급여가능 여부 + 예상비용)
6. 저장 완료

#### 시나리오 B: 기존 환자 추적 주사
1. 환자 목록에서 대상 환자 검색
2. 타임라인 진입
3. 이전 주사 이력 확인 (간격, 효과, 부작용)
4. 주사 추가 → 자동 회차 계산
5. 보험 검증 (간격/횟수 제한 자동 체크)
6. 문서 출력 (EMR 복사 또는 보험청구서)

#### 시나리오 C: 대시보드에서 보험 청구 처리
1. 대시보드 접속 → 최근 주사 리스트 확인
2. 기간 설정 (1개월/3개월 등) 및 필터 적용
3. 청구할 주사 기록들 선택 (체크박스)
4. [보험 청구] 버튼 클릭 → 청구 모달 오픈
5. 자동 입력된 환자/주사 정보 확인
6. 추가 소견 입력 (선택사항)
7. 청구서 형식 선택 (PPT/PDF/EMR 텍스트)
8. 청구서 생성 및 다운로드

#### 시나리오 D: 개별 환자 보험 청구
1. 환자 상세 페이지 또는 타임라인 진입
2. 특정 주사 기록의 [청구] 버튼 클릭
3. 청구 정보 모달에서 내용 확인/수정
4. 보험 검증 상태 재확인
5. 청구서 생성 (즉시 다운로드 또는 임시 저장)
6. 청구 이력에 자동 기록

### 3.2 엣지 케이스

#### Case 1: 보험 기준 애매한 상황
- **상황**: CMT 299 (기준: ≥300)
- **시스템 반응**: ⚠️ 조건부 표시, 사유 명시
- **사용자 액션**: 의사가 최종 판단 후 저장

#### Case 2: 약물 전환
- **상황**: 아일리아 3회 후 효과 제한적 → 루센티스 전환
- **시스템 반응**: 전환 가능 여부 체크, 새로운 급여 조건 적용
- **사용자 액션**: 전환 사유 입력 권장

---

## 4. 기술 명세

### 4.1 데이터 저장 전략

#### 4.1.1 LocalStorage 우선 개발 전략
**MyoCare 성공 사례 적용**: MyoCare Chart의 입증된 개발 방식을 따라 LocalStorage 기반으로 시작하여 향후 Supabase로 마이그레이션

```typescript
// LocalStorage 키 구조
const EYESHOT_KEYS = {
  CURRENT_USER: 'eyeshot_current_user',
  USERS: 'eyeshot_users', 
  PATIENTS: 'eyeshot_patients',
  INJECTIONS: 'eyeshot_injections',
  INSURANCE_RULES: 'eyeshot_insurance_rules',
  USER_SETTINGS: 'eyeshot_user_settings_',
  COST_SETTINGS: 'eyeshot_cost_settings_',
  DASHBOARD_SETTINGS: 'eyeshot_dashboard_settings_',
  RECENT_FILTER: 'eyeshot_recent_filter_',
  CLAIM_HISTORY: 'eyeshot_claim_history_'
};
```

#### 4.1.2 데이터 구조 설계 (LocalStorage + 향후 Supabase)

**핵심 전략**: 
- 각 "테이블"은 고유한 접두사를 가진 키로 LocalStorage에 JSON 배열 형태 저장
- 데이터 간 관계는 클라이언트 생성 UUID로 유지 (향후 Supabase Foreign Key와 일치)
- 모든 CRUD는 `src/lib/eyeshot-storage.ts` 유틸리티를 통해 추상화

### 4.2 데이터 모델

#### 4.2.1 환자 테이블 (eyeshot_patients)
```typescript
interface EyeShotPatient {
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
```

**LocalStorage 구현**:
```javascript
// localStorage.getItem('eyeshot_patients')
[
  {
    "id": "uuid-1234",
    "user_id": "doctor-uuid", 
    "name": "김환자",
    "gender": "M",
    "birth_date": "1980-01-01",
    "chart_number": "12345",
    "is_protected": false,
    "created_at": "2025-08-21T10:00:00Z",
    "updated_at": "2025-08-21T10:00:00Z"
  }
]
```

#### 4.2.2 주사 기록 테이블 (eyeshot_injections)
```typescript
interface EyeShotInjection {
  id: string;
  patient_id: string;            // EyeShotPatient.id 참조
  injection_date: string;        // YYYY-MM-DD
  eye: 'OD' | 'OS';             // 우안/좌안
  drug: DrugType;               // 약물 종류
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
```

#### 4.2.3 약물 및 질환 타입
```typescript
enum DrugType {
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

enum DiseaseType {
  AMD = 'AMD',                  // 황반변성 (습성)
  DME = 'DME',                  // 당뇨황반부종
  BRVO = 'BRVO',                // 망막분지정맥폐쇄
  CRVO = 'CRVO',                // 망막중심정맥폐쇄 (비급여)
  mCNV = 'mCNV',                // 근시성 맥락막신생혈관
  UVEITIS = 'UVEITIS'           // 포도막염
}
```

#### 4.2.4 보험 기준 설정 (eyeshot_insurance_rules)
```typescript
interface InsuranceRule {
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
  coverage_type: 'covered' | 'special' | 'uncovered';
  updated_at: string;           // 기준 업데이트 날짜
}
```

#### 4.2.5 대시보드 필터 설정
```typescript
interface RecentInjectionsFilter {
  period: '1w' | '2w' | '1m' | '3m' | '6m' | 'all';
  sortBy: 'date' | 'patient' | 'drug' | 'status';
  sortOrder: 'asc' | 'desc';
  filterBy?: {
    insuranceStatus?: ('covered' | 'special' | 'uncovered')[];
    drug?: DrugType[];
    disease?: DiseaseType[];
    eye?: ('OD' | 'OS')[];
  };
  itemsPerPage: number;
  currentPage: number;
}

interface DashboardSettings {
  defaultPeriod: RecentInjectionsFilter['period'];
  defaultSort: RecentInjectionsFilter['sortBy'];
  defaultItemsPerPage: number;
  showInsuranceStatus: boolean;
  showCostEstimate: boolean;
  autoRefreshInterval?: number; // 분 단위 (0: 비활성)
}

interface RecentInjectionsResponse {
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
```

#### 4.2.6 개인 설정 (eyeshot_user_settings)
```typescript
interface EyeShotUserSettings {
  id: string;
  user_id: string;
  
  // 비용 설정 (병원별)
  drug_costs: {
    [key in DrugType]: {
      covered: number;          // 급여 환자 부담금
      special: number;          // 특례 환자 부담금  
      uncovered: number;        // 비급여 총 비용
      protected: number;        // 보호환자 부담금
    }
  };
  
  // 문서 템플릿
  templates: {
    emr: string;                // EMR 텍스트 템플릿
    insurance_ppt: string;      // 보험청구 PPT 템플릿
    referral_pdf: string;       // 타원의뢰 PDF 템플릿
  };
  
  created_at: string;
  updated_at: string;
}
```

### 4.3 LocalStorage 유틸리티 설계

#### 4.3.1 추상화 레이어 (`src/lib/eyeshot-storage.ts`)
```typescript
// MyoCare storage.ts 패턴 적용
import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

// 환자 CRUD
export const getPatients = async (userId?: string): Promise<EyeShotPatient[]> => {
  // LocalStorage에서 데이터 조회 + 사용자별 필터링
};

export const createPatient = async (data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at'>): Promise<EyeShotPatient> => {
  // UUID 생성 + 타임스탬프 추가 + LocalStorage 저장
};

// 주사 기록 CRUD  
export const getInjections = async (patientId?: string): Promise<EyeShotInjection[]> => {
  // 환자별 주사 기록 조회 + 날짜순 정렬
};

export const createInjection = async (data: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'>): Promise<EyeShotInjection> => {
  // 회차/간격 자동계산 + 보험검증 + 저장
};

// 대시보드 최근 주사 조회 (새로 추가)
export const getRecentInjections = async (
  userId: string,
  filter: RecentInjectionsFilter
): Promise<RecentInjectionsResponse> => {
  // 1. 사용자별 주사 기록 조회
  // 2. 기간별 필터링 (1w, 2w, 1m, 3m, 6m, all)
  // 3. 추가 필터 적용 (보험상태, 약물, 질환, 눈)
  // 4. 정렬 처리 (날짜, 환자명, 약물, 보험상태)
  // 5. 페이지네이션 처리
  // 6. 연관 환자 정보 매핑
};

// 대시보드 설정 관리
export const getDashboardSettings = async (userId: string): Promise<DashboardSettings> => {
  // LocalStorage에서 사용자별 대시보드 설정 조회
};

export const saveDashboardSettings = async (userId: string, settings: DashboardSettings): Promise<void> => {
  // LocalStorage에 사용자별 대시보드 설정 저장
};

// 보험 청구 이력 관리
export const saveClaimHistory = async (userId: string, claimData: any): Promise<void> => {
  // 생성된 청구서 정보를 이력에 저장
};

export const getClaimHistory = async (userId: string): Promise<any[]> => {
  // 사용자별 청구 이력 조회
};
```

#### 4.3.2 향후 Supabase 마이그레이션 준비
- 동일한 함수 시그니처 유지
- `eyeshot-storage.ts`만 교체하면 마이그레이션 완료
- 데이터 구조는 Supabase 테이블 스키마와 1:1 대응

### 4.4 보험 검증 로직

#### 4.4.1 핵심 검증 엔진 (`src/lib/eyeshot-insurance.ts`)
```typescript
interface ValidationResult {
  isValid: boolean;
  coverage_type: 'covered' | 'special' | 'uncovered';
  reasons: string[];
  estimated_cost: number;
  warnings?: string[];
}

export const validateInjection = (
  injection: Partial<EyeShotInjection>,
  patientHistory: EyeShotInjection[],
  insuranceRules: InsuranceRule[],
  costSettings: EyeShotUserSettings['drug_costs'],
  isProtectedPatient: boolean
): ValidationResult => {
  // 1. 해당 질환+약물 조합의 기준 찾기
  const rule = findInsuranceRule(injection.disease, injection.drug, insuranceRules);
  
  // 2. 기본 급여 여부 확인
  if (!rule || !rule.covered) {
    return {
      isValid: false,
      coverage_type: 'uncovered',
      reasons: ['해당 질환에서 이 약물은 급여 대상이 아닙니다.'],
      estimated_cost: calculateCost(injection.drug, 'uncovered', costSettings, isProtectedPatient)
    };
  }
  
  // 3. 상세 조건 검증
  return validateDetailedConditions(injection, patientHistory, rule, costSettings, isProtectedPatient);
};
```

#### 4.4.2 질환별 검증 규칙

**AMD (황반변성) - 아일리아 급여 기준**
```typescript
const AMD_EYLEA_RULE: InsuranceRule = {
  disease: DiseaseType.AMD,
  drug: DrugType.EYLEA,
  conditions: {
    cmt_min: 300,              // CMT ≥ 300μm
    va_min: 0.1,               // 시력 > 0.1
    // 중심와하 맥락막신생혈관 확인 필요 (수동 체크)
    // foveal atrophy 없어야 함 (수동 체크)
    special_conditions: [
      'subfoveal CNV 확인 필요',
      'foveal atrophy 제외 조건 확인'
    ]
  },
  covered: true,
  coverage_type: 'covered'
};

// 주사 간격 검증
const validateAMDInterval = (injection: EyeShotInjection, history: EyeShotInjection[]): boolean => {
  if (injection.dose_number <= 3) {
    // 첫 3회: 4주 간격
    return injection.interval_weeks === 4;
  } else {
    // 유지: 8주 간격 (fluid 재발시 4주로 단축 가능)
    return injection.interval_weeks >= 8;
  }
};
```

**DME (당뇨황반부종) - 바비스모 급여 기준**
```typescript
const DME_VABYSMO_RULE: InsuranceRule = {
  disease: DiseaseType.DME,
  drug: DrugType.VABYSMO,
  conditions: {
    cmt_min: 300,              
    va_min: 0.1,               
    max_doses_bilateral: 14,   // 양안 합 14회 제한
    special_conditions: [
      'HbA1c ≤ 10% 권장',
      '당뇨 조절 상태 확인'
    ]
  },
  covered: true,
  coverage_type: 'special'     // 특례
};

// 누적 횟수 검증
const validateDMEDoseCount = (patientId: string, history: EyeShotInjection[]): boolean => {
  const dmeBothEyes = history.filter(h => 
    h.patient_id === patientId && 
    h.disease === DiseaseType.DME &&
    h.drug === DrugType.VABYSMO
  );
  return dmeBothEyes.length < 14; // 양안 합 14회
};
```

**RVO (망막정맥폐쇄) - 분지형만 급여**
```typescript
const BRVO_EYLEA_RULE: InsuranceRule = {
  disease: DiseaseType.BRVO,
  drug: DrugType.EYLEA,
  conditions: {
    cmt_min: 300,
    va_max: 0.5,               // 시력 ≤ 0.5
    max_doses_unilateral: 5,   // 단안 5회
    max_doses_bilateral: 14,   // 양안 합 14회
    time_limit_months: 3,      // 발병 후 2-3개월 내
    special_conditions: [
      '발병일로부터 2-3개월 내 시작 권장'
    ]
  },
  covered: true,
  coverage_type: 'covered'
};

// CRVO는 급여 불가
const CRVO_RULE: InsuranceRule = {
  disease: DiseaseType.CRVO,
  drug: DrugType.EYLEA,
  covered: false,
  coverage_type: 'uncovered'
};
```

#### 4.4.3 비용 계산 시스템
```typescript
export const calculateInjectionCost = (
  drug: DrugType,
  coverageType: 'covered' | 'special' | 'uncovered',
  costSettings: EyeShotUserSettings['drug_costs'],
  isProtectedPatient: boolean
): number => {
  const drugCost = costSettings[drug];
  
  if (isProtectedPatient) {
    return drugCost.protected; // 보호환자는 별도 부담금
  }
  
  switch (coverageType) {
    case 'covered':
      return drugCost.covered;   // 일반 급여 환자 부담금
    case 'special':
      return drugCost.special;   // 특례 환자 부담금
    case 'uncovered':
      return drugCost.uncovered; // 비급여 전액
    default:
      return drugCost.uncovered;
  }
};

// 기본 비용 설정 예시
const DEFAULT_DRUG_COSTS = {
  [DrugType.EYLEA]: {
    covered: 77050,      // 아일리아 급여 부담금
    special: 119250,     // 아일리아 8mg 특례 부담금  
    uncovered: 374400,   // 아일리아 비급여 전액
    protected: 120000    // 보호환자 부담금
  },
  [DrugType.AVASTIN]: {
    covered: 0,          // 급여 없음
    special: 0,
    uncovered: 155000,   // 아바스틴 비급여
    protected: 120000
  }
  // ... 기타 약물
};
```

#### 4.4.4 실시간 검증 플로우
```typescript
// 주사 추가 모달에서 호출
export const performRealTimeValidation = async (
  formData: Partial<EyeShotInjection>,
  patientId: string
): Promise<ValidationResult> => {
  // 1. 기존 주사 이력 조회
  const history = await getInjections(patientId);
  const patient = await getPatientById(patientId);
  
  // 2. 회차 및 간격 자동 계산
  const calculatedData = calculateDoseAndInterval(formData, history);
  
  // 3. 보험 기준 조회
  const rules = await getInsuranceRules();
  const settings = await getUserSettings();
  
  // 4. 검증 수행
  return validateInjection(
    { ...formData, ...calculatedData },
    history,
    rules,
    settings.drug_costs,
    patient.is_protected
  );
};
```

### 4.5 상태 관리
- **환자 데이터**: React Context + useReducer
- **주사 기록**: 로컬 상태 + Supabase 동기화
- **설정**: LocalStorage + Supabase (개인설정)
- **보험 기준**: 전역 Context (관리자 설정)

### 4.6 문서 템플릿 시스템

#### 4.6.1 타원의뢰서 템플릿
```typescript
interface ReferralTemplate {
  id: string;
  name: string;                    // 템플릿 이름
  is_default: boolean;            // 기본 템플릿 여부
  sections: {
    patient_info: boolean;        // 환자 정보 섹션
    diagnosis: boolean;           // 진단명 섹션
    injection_summary: boolean;   // 주사 요약 테이블
    injection_detail: boolean;    // 상세 주사 이력
    exam_findings: boolean;       // 검사 소견
    referral_reason: boolean;     // 의뢰 사유
    notes: boolean;              // 참고사항
    hospital_footer: boolean;     // 병원 푸터 (/settings/hospital 연동)
  };
  custom_fields?: {              // 커스텀 필드
    field_name: string;
    field_type: 'text' | 'textarea' | 'select';
    options?: string[];
  }[];
  created_at: string;
  updated_at: string;
}

interface ReferralDocument {
  patient_id: string;
  template_id: string;
  
  // 자동 입력 데이터 (시스템에서 채움)
  auto_filled: {
    patient_name: string;
    birth_date: string;
    age: number;
    gender: string;
    chart_number?: string;
    protection_status: string;
    
    injection_summary: {
      drug: string;
      eye: 'OD' | 'OS';
      total_count: number;
      period: string;
      last_date: string;
      insurance_status: string;
      remaining_covered?: number;
    }[];
    
    detailed_history: string;      // 포맷된 주사 이력
    special_expiry?: string;        // 산정특례 만료일
  };
  
  // 수동 입력 데이터 (의사가 입력)
  manual_input: {
    primary_diagnosis: string;
    secondary_diagnosis?: string;
    va_od?: string;
    va_os?: string;
    oct_findings?: string;
    other_findings?: string;
    referral_reason: string;
    special_notes?: string;
  };
  
  // 병원 정보 (user_profiles 테이블에서 자동 로드)
  hospital_info: {
    hospital_name: string;        // UserProfile.hospital_name
    logo_url?: string | null;     // UserProfile.logo_url (Supabase Storage)
    doctor_name: string;          // UserProfile.doctor_name
    license_number: string;       // UserProfile.license_number
    hospital_phone: string;       // UserProfile.hospital_phone
    hospital_address: string;     // UserProfile.hospital_address
    referral_date: string;        // 의뢰서 생성일자 (자동)
  };
  
  created_at: string;
}
```

#### 4.6.2 병원 설정 연동 (기존 시스템 활용)
```typescript
// 실제 구현된 user_profiles 테이블 구조 (Supabase)
interface UserProfile {
  id: string;
  user_id: string;              // Clerk user ID
  doctor_name: string;          // 의사명 (필수)
  hospital_name: string;        // 병원명 (필수)
  hospital_address: string;     // 병원 주소
  hospital_phone: string;       // 병원 전화번호
  license_number: string;       // 의사 면허번호
  logo_url: string | null;      // 병원 로고 URL (Supabase Storage)
  created_at: string;
  updated_at: string;
}

// 기존 구현된 함수들 활용
import { getUserProfile, saveUserProfile } from '@/lib/supabase-storage';

// 의뢰서 생성 시 병원 정보 자동 로드
const loadHospitalInfo = async (): Promise<ReferralDocument['hospital_info']> => {
  const profile = await getUserProfile();
  
  if (!profile) {
    throw new Error('병원 정보가 설정되지 않았습니다. /settings/hospital에서 설정해주세요.');
  }

  // 필수 정보 검증
  if (!profile.doctor_name || !profile.hospital_name) {
    throw new Error('의사명과 병원명은 필수입니다. /settings/hospital에서 설정해주세요.');
  }

  return {
    hospital_name: profile.hospital_name,
    hospital_logo: profile.logo_url,
    doctor_name: profile.doctor_name,
    doctor_license: profile.license_number,
    doctor_phone: profile.hospital_phone, // 개인 전화번호가 없으므로 병원 번호 사용
    hospital_phone: profile.hospital_phone,
    hospital_address: profile.hospital_address,
    referral_date: new Date().toISOString().split('T')[0]
  };
};
```

#### 4.6.2.1 데이터 플로우
```
1. 의뢰서 생성 버튼 클릭
2. loadHospitalInfo() 함수 호출
3. getUserProfile()로 user_profiles 테이블에서 병원 정보 조회
4. 필수 정보 검증 (doctor_name, hospital_name)
5. 검증 실패 시 → /settings/hospital로 리다이렉트
6. 검증 성공 시 → ReferralDocument.hospital_info에 매핑
7. 템플릿 렌더링 시 병원 정보 자동 삽입
```

#### 4.6.2.2 에러 처리
```typescript
// 병원 정보 미설정 시 처리
try {
  const hospitalInfo = await loadHospitalInfo();
  // 의뢰서 생성 계속...
} catch (error) {
  toast.error(error.message);
  router.push('/settings/hospital');
  return;
}
```

#### 4.6.3 EMR 텍스트 템플릿
```typescript
interface EMRTemplate {
  id: string;
  name: string;
  format: string;                   // 템플릿 포맷
  variables: {                     // 치환 변수
    patient: string[];              // {{patient_name}}, {{age}} 등
    injection: string[];            // {{drug}}, {{dose_number}} 등
    exam: string[];                 // {{va}}, {{cmt}} 등
    insurance: string[];            // {{insurance_status}} 등
  };
  example: string;                  // 예시 텍스트
}

// EMR 텍스트 생성 예시
const emr_output = `
{{eye_kr}} {{drug_name}} #{{dose_number}} 경과 {{interval}} {{visual_acuity}}
{{diagnosis}}
{{treatment_history}}
{{oct_findings}}
rec) {{next_plan}}
{{next_exam}}
{{injection_code}} ({{eye}} - {{dose_number}}회) [{{insurance_status}}]
`;
```

#### 4.6.4 의뢰서 템플릿 예시
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                    진료의뢰서
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

■ 환자 정보
성명: {{patient_name}}     생년월일: {{birth_date}} ({{age}}세/{{gender}})
차트번호: {{chart_number}}  보호구분: {{protection_status}}

■ 진단명
{{primary_diagnosis}}
{{secondary_diagnosis}}

■ 유리체강내 주사 치료 이력
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
약물   | 눈 | 총횟수 | 치료기간         | 최근주사   | 보험상태
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{injection_summary_table}}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

■ 상세 주사 이력
{{detailed_injection_history}}

■ 최근 검사 소견 ({{last_exam_date}})
• 시력: OD {{va_od}} / OS {{va_os}}
• OCT: {{oct_findings}}
• 기타: {{other_findings}}

■ 의뢰 사유
{{referral_reason}}

■ 참고사항
• 산정특례: {{special_status}}
• 현재 보험: {{current_insurance}}
• 특이사항: {{special_notes}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{logo_url}}                    // 로고 이미지 (있는 경우)
{{hospital_name}}
의뢰의사: {{doctor_name}} (면허번호: {{license_number}})
주소: {{hospital_address}}
전화: {{hospital_phone}}
의뢰일자: {{referral_date}}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// 실제 적용 예시:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[로고 이미지]
아이보틀 안과의원
의뢰의사: 홍길동 (면허번호: 12345)
주소: 서울시 강남구 테헤란로 123
전화: 02-1234-5678
의뢰일자: 2025.08.22
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 4.7 EMR 복사 시스템 (당일 차트용)

#### 4.7.1 EMR 템플릿 인터페이스
```typescript
interface EMRTemplate {
  id: string;
  name: string;                      // 템플릿 이름
  template_type: 'daily' | 'summary';// 당일 차트용 vs 참고사항용
  template: string;                  // 실제 템플릿 텍스트
  variables: string[];               // 사용된 변수 목록
  is_default: boolean;              // 기본 템플릿 여부
  disease_type?: DiseaseType;       // 질환별 특화 (선택)
  drug_type?: DrugType;             // 약물별 특화 (선택)
  created_at: string;
  updated_at: string;
}

interface EMRDocument {
  patient_id: string;
  template_id: string;
  injection_id: string;              // 오늘 추가한 주사 기록
  
  // 자동 변수 매핑
  auto_variables: {
    // 과거 주사 기준 (상단부)
    last_eye_kr: string;             // '좌' | '우' | '양'
    last_drug_name: string;          // 'Eylea' | 'Lucentis' 등
    last_dose_number: number;        // 지난 주사 회차
    last_interval: string;           // '8주5일' 등
    
    // 오늘 검사/주사 기준
    today_visual_acuity: string;     // '0.15/0.5' 등
    today_injection_code: string;    // 'IVEY' | 'IVLT' 등
    total_od_count?: number;         // 우안 총 회차 (오늘 포함)
    total_os_count?: number;         // 좌안 총 회차 (오늘 포함)
    
    // 환자 기본 정보
    patient_name: string;
    age: number;
    chart_number?: string;
    
    // 보험 정보
    insurance_status: string;        // '급여' | '특례' | '비급여'
    insurance_note?: string;         // '급여초과', '특례만료' 등
  };
  
  // 수동 입력 변수
  manual_variables: {
    diagnosis?: string;              // 진단명
    treatment_history?: string;      // 과거 치료 이력
    oct_findings?: string;           // OCT 소견
    cmt?: string;                   // 중심황반두께
    next_plan?: string;             // 다음 치료 계획
    next_exam?: string;             // 다음 검사 계획
    custom_comment?: string;        // 커스텀 코멘트
  };
  
  generated_text: string;           // 최종 생성된 EMR 텍스트
  created_at: string;
}
```

#### 4.7.2 변수 매핑 시스템
```typescript
interface EMRVariableMap {
  // 시점별 구분 변수
  
  // === 과거 기준 (지난 주사 → 현재) ===
  '{{last_eye_kr}}': string;        // 지난 주사한 눈 ('좌', '우', '양')
  '{{last_drug_name}}': string;     // 지난 주사 약물명
  '{{last_dose_number}}': string;   // 지난 주사 회차
  '{{last_interval}}': string;      // 지난 주사로부터 경과 시간
  
  // === 현재 기준 (오늘 검사/주사) ===
  '{{today_visual_acuity}}': string; // 오늘 측정 시력
  '{{today_injection_code}}': string; // 오늘 주사 코드
  '{{total_od_count}}': string;     // 우안 총 누적 회차 (오늘 포함)
  '{{total_os_count}}': string;     // 좌안 총 누적 회차 (오늘 포함)
  
  // === 미래 기준 (다음 계획) ===
  '{{next_plan}}': string;          // 다음 치료 계획
  '{{next_exam}}': string;          // 다음 검사 계획
  '{{follow_up_interval}}': string; // 추적 관찰 간격
  
  // === 공통 변수 ===
  '{{patient_name}}': string;       // 환자명
  '{{age}}': string;               // 나이
  '{{diagnosis}}': string;         // 진단명
  '{{treatment_history}}': string; // 과거 치료 이력
  '{{oct_findings}}': string;      // OCT 소견
  '{{insurance_status}}': string;  // 보험 상태
  '{{custom_comment}}': string;    // 사용자 정의 코멘트
}
```

#### 4.7.3 양안 처리 로직
```typescript
// 양안 주사 시 마지막 줄 생성 로직
const generateInjectionSummary = (
  todayInjections: EyeShotInjection[],
  allInjections: EyeShotInjection[]
): string => {
  const summaries: string[] = [];
  
  // 오늘 추가된 주사별로 총 누적 회차 계산
  todayInjections.forEach(injection => {
    const drugCode = getDrugCode(injection.drug);
    const totalCount = calculateTotalCount(
      injection.patient_id, 
      injection.eye, 
      injection.drug, 
      allInjections
    );
    
    summaries.push(`${drugCode} (${injection.eye} - ${totalCount}회)`);
  });
  
  // 한 줄로 조합
  return summaries.join(' ');
};

// 예시: IVEY (OD - 15회) IVEY (OS - 35회)
// 또는: IVEY (OS - 35회) (단안인 경우)
```

#### 4.7.4 템플릿 예시 (표준 형식)
```typescript
const standardTemplate = `{{last_eye_kr}} {{last_drug_name}} #{{last_dose_number}} 경과 {{last_interval}} {{today_visual_acuity}}

{{diagnosis}}
{{treatment_history}}

{{oct_findings}}

rec) {{next_plan}}
{{next_exam}}

{{today_injection_code}}`;

// 생성 결과 예시:
// 좌 Eylea #34 경과 8주5일 0.15/0.5
// 
// 양 vitelliform, 좌 wet ARMD
// 좌 2015~ Lucentis x17, Eylea x34(2m)
// 
// OS FVPED (+), SRF(-), DA(-)
// 
// rec) OS Eylea #35 then 10w
// 다음 양 교 wf octA
// 
// IVEY (OS - 35회)
```

#### 4.7.5 EMR 생성 함수
```typescript
export function generateEMRText(
  injection: EyeShotInjection,
  patient: EyeShotPatient,
  allInjections: EyeShotInjection[],
  template: EMRTemplate,
  manualInputs?: Partial<EMRDocument['manual_variables']>
): string {
  // 1. 과거 주사 정보 계산
  const lastInjection = getLastInjection(injection.patient_id, injection.eye, allInjections);
  const interval = calculateInterval(lastInjection?.injection_date, injection.injection_date);
  
  // 2. 자동 변수 매핑
  const autoVariables = createAutoVariableMap(injection, patient, lastInjection, interval);
  
  // 3. 수동 입력과 병합
  const allVariables = { ...autoVariables, ...manualInputs };
  
  // 4. 템플릿 변수 치환
  let emrText = template.template;
  for (const [variable, value] of Object.entries(allVariables)) {
    emrText = emrText.replace(new RegExp(escapeRegExp(variable), 'g'), value || '');
  }
  
  return emrText;
}
```

### 4.4 성능 요구사항
- **초기 로딩**: 3초 이내
- **타임라인 렌더링**: 100개 기록까지 1초 이내
- **보험 검증**: 0.5초 이내 응답
- **문서 생성**: 5초 이내 완료

---

## 5. UI/UX 설계

### 5.1 와이어프레임

#### 5.1.1 대시보드 레이아웃
```
┌─────────────────────────────────────────────────────────┐
│ 📊 EyeShot 대시보드                                    │
├─────────────────────────────────────────────────────────┤
│ 통계 카드 섹션                                          │
│ [📊 총 환자: 45] [📅 이번 달: 23] [💰 급여율: 78%]     │
├─────────────────────────────────────────────────────────┤
│ 최근 주사 기록                                          │
│ [기간: 1개월 ▼] [정렬: 최신순 ▼] [필터 🔍] [새로고침 ↻]│
├─────────────────────────────────────────────────────────┤
│환자명│주사일│눈│약물│질환│회차│보험│예상비용│액션         │
│김○○│08-21│OD│EY │AMD│#5 │✅급여│77,050│[청구][상세]  │
│이○○│08-20│OS│LT │DME│#3 │⚠️특례│95,200│[청구][상세]  │
│박○○│08-19│OD│AV │RVO│#2 │❌비급│165,000│[청구][상세] │
│최○○│08-18│OS│EY │AMD│#4 │✅급여│77,050│[청구][상세]  │
│정○○│08-17│OD│BS │DME│#6 │✅급여│65,300│[청구][상세]  │
├─────────────────────────────────────────────────────────┤
│ [◀ 이전] 1 / 5 페이지 [다음 ▶] 총 23건 중 5건 표시    │
└─────────────────────────────────────────────────────────┘

📋 보험 청구 일괄 처리 섹션:
┌─────────────────────────────────────────────────────────┐
│ ☑️ 선택된 항목: 3건 (급여 2건, 특례 1건)               │
│ [📄 통합 청구서 생성] [📋 EMR 일괄 복사] [💾 내보내기] │
└─────────────────────────────────────────────────────────┘
```

#### 5.1.2 타임라인 레이아웃
```
┌─────────────────────────────────────────────────────────┐
│ Header: [주사추가] [EMR복사] [보험청구] [타원의뢰]      │
├─────────────────────────────────────────────────────────┤
│ 통계 카드                                               │
│ [양안 합계: 10] [우안(OD): 5] [좌안(OS): 5]            │
├─────────────────────────────────────────────────────────┤
│              우안(OD)    │    좌안(OS)                  │
│                          │                              │
│ 2024.05.01 AMD EY #5 ────●──── EY #5 DME 2024.05.15   │
│                          │                              │
│ 2024.03.06 AMD EY #4 ────●──── EY #4 DME 2024.03.20   │
│                          │                              │
│           [2024년 1분기] │                              │
│                          │                              │
│ 2023.12.01 AMD EY #3 ────●──── EY #3 DME 2023.12.15   │
├─────────────────────────────────────────────────────────┤
│ 상세 테이블 (편집/삭제 가능)                           │
└─────────────────────────────────────────────────────────┘
```

#### 5.1.3 주사 추가 모달 플로우 (MyoCare 패턴 적용)
```
단계 1: 기본 정보
┌─────────────────────────────┐
│ 📅 주사일: [2025-08-21]     │
│ 👁️  눈: ◉ OD(우안) ○ OS(좌안) │
│ 💊 약물: [아일리아 ▼]        │
│ 🏥 질환: [AMD ▼]            │
│              [다음 →] ────────┤
└─────────────────────────────┘

단계 2: 검사 데이터 (질환별 동적 필드)
┌─────────────────────────────┐
│ AMD 선택 시:                │
│ 👁️  시력(VA): [0.7]         │
│ 📊 CMT: [320] μm            │
│ 🩸 MNV: ◉ 양성 ○ 음성     │
│ 📝 메모: [선택사항]         │
│              [다음 →] ────────┤
└─────────────────────────────┘

단계 3: 보험 검증 결과
┌─────────────────────────────┐
│ ✅ 급여 승인 가능            │
│ 💰 예상비용: 77,050원        │
│ 📋 검증내역:                │
│   • CMT ≥300μm ✓           │
│   • VA >0.1 ✓              │ 
│   • 4회차 - 8주간격 ✓      │
│                             │
│ [💾 저장] [❌ 취소]         │
└─────────────────────────────┘

⚠️ 조건부 승인 예시:
┌─────────────────────────────┐
│ ⚠️ 조건부 승인               │
│ 💰 예상비용: 119,250원       │
│ ⚠️  주의사항:                │
│   • CMT 299μm (기준:≥300)  │
│   • 의사 판단하에 진행 가능 │
│                             │
│ [💾 저장] [❌ 취소]         │
└─────────────────────────────┘
```

#### 5.1.4 타임라인 상호작용
```
주사 카드 클릭 시 상세 정보 팝업:
┌─────────────────────────────┐
│ 📅 2025-08-21              │
│ 👁️  우안(OD) | AMD 5회차   │
│ 💊 아일리아 (8주 간격)      │
│ 📊 VA:0.7 CMT:320μm       │
│ 💰 급여승인 (77,050원)      │
│                             │
│ [✏️ 수정] [🗑️ 삭제] [📋 복사] │
└─────────────────────────────┘
```

#### 5.1.5 의뢰서 생성 UI
```
┌─────────────────────────────────────────────────────┐
│ 📄 타원의뢰서 생성                                  │
├─────────────────────────────────────────────────────┤
│ 템플릿 선택: [표준 템플릿 ▼]           [커스터마이징]│
├─────────────────────────────────────────────────────┤
│ ✅ 환자 정보 (자동)                                 │
│ ✅ 주사 이력 (자동)                                 │
│ ⬜ 진단명: [_____________________] [ICD 검색]      │
│ ⬜ 검사 소견:                                      │
│    시력: OD [___] OS [___]                         │
│    OCT: [________________________]                 │
│ ⬜ 의뢰 사유:                                      │
│    [________________________________]               │
│    [________________________________]               │
│ ✅ 병원 정보 (/settings/hospital 연동)             │
├─────────────────────────────────────────────────────┤
│ 섹션 관리: [+ 추가] [- 삭제] [↑↓ 순서변경]         │
├─────────────────────────────────────────────────────┤
│ [👁️ 미리보기] [🖨️ 인쇄] [📋 클립보드 복사]          │
└─────────────────────────────────────────────────────┘

미리보기 모달:
┌─────────────────────────────────────────────────────┐
│ 의뢰서 미리보기                              [X]    │
├─────────────────────────────────────────────────────┤
│ [실제 의뢰서 내용 표시]                             │
│                                                     │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                 │
│                     진료의뢰서                      │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                 │
│                                                     │
│ ■ 환자 정보                                         │
│ 성명: 김○○    생년월일: 1965-03-15 (59세/남)      │
│                                                     │
│ ■ 유리체강내 주사 치료 이력                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                 │
│ 약물 | 눈 | 총횟수 | 치료기간 | 보험상태           │
│ Eylea| OD | 30회   | 2020~25  | 급여초과           │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                 │
│                                                     │
├─────────────────────────────────────────────────────┤
│          [🖨️ 인쇄] [📋 클립보드 복사] [닫기]          │
└─────────────────────────────────────────────────────┘
```

#### 5.1.6 EMR 복사 UI
```
┌─────────────────────────────────────────────────────┐
│ 📋 EMR 복사 (당일 차트용)                           │
├─────────────────────────────────────────────────────┤
│ 템플릿 선택: [표준 아일리아 ▼]        [템플릿 편집] │
├─────────────────────────────────────────────────────┤
│ 🔄 자동 변수 (시스템 생성)                          │
│   ✅ 지난 주사: 좌 Eylea #34 (8주5일 전)           │
│   ✅ 오늘 시력: 0.15/0.5                           │
│   ✅ 총 회차: OS 35회 (오늘 포함)                  │
│                                                     │
│ ✏️ 수동 입력 변수                                   │
│   진단명: [양 vitelliform, 좌 wet ARMD______]      │
│   과거 치료력: [좌 2015~ Lucentis x17, Eylea...]   │
│   OCT 소견: [OS FVPED (+), SRF(-), DA(-)____]     │
│   다음 계획: [OS Eylea #35 then 10w________]       │
│   다음 검사: [다음 양 교 wf octA___________]       │
│   커스텀 코멘트: [_________________________]        │
├─────────────────────────────────────────────────────┤
│ [👁️ 미리보기] [📋 클립보드 복사] [💾 템플릿 저장]   │
└─────────────────────────────────────────────────────┘

템플릿 편집 모달:
┌─────────────────────────────────────────────────────┐
│ 📝 EMR 템플릿 편집                            [X]   │
├─────────────────────────────────────────────────────┤
│ 템플릿명: [아일리아 표준 템플릿____________]        │
│                                                     │
│ {{last_eye_kr}} {{last_drug_name}} #{{last_dose_}} │
│ number}} 경과 {{last_interval}} {{today_visual_}} │
│ acuity}}                                            │
│                                                     │
│ {{diagnosis}}                                       │
│ {{treatment_history}}                               │
│                                                     │
│ {{oct_findings}}                                    │
│                                                     │
│ rec) {{next_plan}}                                  │
│ {{next_exam}}                                       │
│                                                     │
│ {{today_injection_code}}                            │
├─────────────────────────────────────────────────────┤
│ 📋 사용 가능한 변수                                 │
│ [과거 기준] [현재 기준] [미래 기준] [공통 변수]     │
│                                                     │
│ 🔙 과거 기준 (지난 주사 → 현재)                    │
│   {{last_eye_kr}} - 지난 주사한 눈 (좌/우/양)      │
│   {{last_drug_name}} - 지난 주사 약물명            │
│   {{last_dose_number}} - 지난 주사 회차            │
│   {{last_interval}} - 경과 시간 (8주5일)           │
│                                                     │
│ 🔄 현재 기준 (오늘 검사/주사)                      │
│   {{today_visual_acuity}} - 오늘 시력              │
│   {{today_injection_code}} - 오늘 주사 코드        │
│   {{total_od_count}} - 우안 총 회차                │
│   {{total_os_count}} - 좌안 총 회차                │
├─────────────────────────────────────────────────────┤
│ [변수 삽입] [미리보기] [저장] [취소]                │
└─────────────────────────────────────────────────────┘

미리보기 결과:
┌─────────────────────────────────────────────────────┐
│ EMR 텍스트 미리보기                           [X]   │
├─────────────────────────────────────────────────────┤
│ 좌 Eylea #34 경과 8주5일 0.15/0.5                  │
│                                                     │
│ 양 vitelliform, 좌 wet ARMD                        │
│ 좌 2015~ Lucentis x17, Eylea x34(2m)               │
│                                                     │
│ OS FVPED (+), SRF(-), DA(-)                        │
│ OD MNV-, depigmentation, cRORA+                    │
│                                                     │
│ rec) OS Eylea #35 then 10w                         │
│ 다음 양 교 wf octA                                 │
│                                                     │
│ IVEY (OS - 35회)                                   │
├─────────────────────────────────────────────────────┤
│ [📋 클립보드 복사] [수정] [닫기]                    │
└─────────────────────────────────────────────────────┘
```

### 5.2 디자인 시스템
- **베이스**: MyoCare와 동일한 Tailwind CSS + Shadcn/ui
- **색상 체계**:
  - 우안(OD): Red 계열 (#EF4444, #FEF2F2)
  - 좌안(OS): Green 계열 (#10B981, #ECFDF5)
  - 급여 상태: Blue(급여), Orange(조건부), Red(불가)
- **타이포그래피**: Noto Sans KR
- **아이콘**: Lucide React

### 5.3 반응형 고려사항
- **데스크탑 (≥1024px)**: 타임라인 좌우 분할
- **태블릿 (768-1023px)**: 타임라인 세로 정렬
- **모바일 (<768px)**: 테이블 뷰 우선, 타임라인 간소화

### 5.4 접근성
- **키보드 탐색**: Tab 순서 최적화
- **스크린 리더**: aria-label, role 속성
- **색상 대비**: WCAG AA 기준 준수
- **포커스 인디케이터**: 명확한 시각적 피드백

---

## 6. 개발 계획

### 6.1 마일스톤 (MyoCare 경험 기반 7주 계획)

#### Phase 1: 기반 구축 + 기본 CRUD (2주)
**MyoCare 성공 패턴 적용**: LocalStorage 기반 프로토타입 빠른 구축

- **Week 1**: 프로젝트 기본 구조 + 대시보드 기능
  - [x] `/eyeshot` 라우트 구조 생성 (dashboard/patients/settings)
  - [x] MyoCare 기반 공통 컴포넌트 복사/수정 (Header, Navigation)
  - [x] LocalStorage 유틸리티 (`src/lib/eyeshot-storage.ts`)
  - [x] TypeScript 타입 정의 (`src/types/eyeshot-database.ts`)
  - [ ] 대시보드 최근 주사 리스트 UI 구현
  - [ ] 기간 선택 및 필터링 기능

- **Week 2**: 환자 관리 기본 기능
  - [ ] 환자 등록/수정/삭제 (LocalStorage CRUD)
  - [ ] 환자 목록 (검색/필터링/정렬)
  - [ ] 기본 주사 기록 입력 폼

#### Phase 2: 타임라인 UI + 기본 검증 (2주)
**핵심 차별화 기능 구현**: 양안 분할 타임라인 + 보험 검증

- **Week 3**: 타임라인 시각화
  - [ ] 양안 분할 레이아웃 (우안 왼쪽, 좌안 오른쪽)
  - [ ] 시간순 정렬 + 분기별 마커
  - [ ] 주사 카드 컴포넌트 (약물/질환/회차 표시)

- **Week 4**: 상호작용 + 기본 검증
  - [ ] 상세 정보 팝업
  - [ ] 주사 추가 모달 (3단계: 기본정보 → 검사데이터 → 검증결과)
  - [ ] 기본 보험 검증 로직 (AMD/DME/RVO 핵심 조건)

#### Phase 3: 고급 검증 + 문서 출력 (2주)
**의료진 워크플로우 완성**: 복잡한 보험 규칙 + 실무 문서

- **Week 5**: 고급 보험 검증
  - [ ] 약물별 세부 조건 (간격/횟수/특례 규칙)
  - [ ] 약물 전환 시 급여 처리
  - [ ] 예상 비용 계산 (보호환자 구분)

- **Week 6**: 문서 출력 시스템 + 대시보드 보험 청구 통합
  - [ ] EMR 텍스트 복사 (템플릿 기반)
  - [ ] ~~보험청구 양식 생성~~ (보류 - 버튼 UI만 구현)
  - [ ] 타원의뢰서 생성
  - [ ] 대시보드 연동 보험 청구 워크플로우
  - [ ] 일괄 청구 기능 (체크박스 선택)
  - [ ] 청구 이력 관리 시스템

#### Phase 4: 설정 + 마무리 (1주)
**사용자 맞춤화 + 품질 보장**

- **Week 7**: 설정 시스템 + 마무리
  - [ ] 개인 설정 (비용/템플릿)
  - [ ] 관리자 설정 (보험 기준 업데이트)
  - [ ] UI/UX 개선 (반응형, 접근성)
  - [ ] 전체 통합 테스트

### 6.2 개발 체크리스트 (MyoCare 참조)

#### 프론트엔드 (Next.js + TypeScript)
- [ ] `/eyeshot` 라우트 구조 (`/dashboard`, `/patients`, `/settings`)
- [ ] MyoCare 기반 레이아웃 컴포넌트 복사/수정
- [ ] LocalStorage 기반 데이터 레이어 (`src/lib/eyeshot-storage.ts`)
- [ ] 타입 안전성 확보 (`src/types/eyeshot-database.ts`)
- [ ] 타임라인 시각화 컴포넌트
- [ ] 보험 검증 엔진 (`src/lib/eyeshot-insurance.ts`)
- [ ] 문서 출력 기능 (EMR/PPT/PDF)
- [ ] 대시보드 최근 주사 리스트 컴포넌트
- [ ] 기간 선택 및 필터링 UI
- [ ] 정렬 옵션 구현 (날짜, 환자명, 약물, 보험상태)
- [ ] 보험 청구 버튼 UI만 구현 (기능은 보류)
- [ ] ~~일괄 청구 기능~~ (보류)
- [ ] ~~청구서 생성 템플릿~~ (보류)
- [ ] 대시보드 설정 저장/불러오기
- [ ] ~~청구 이력 관리 기능~~ (보류)

#### 문서 출력 시스템
- [ ] 타원의뢰서 템플릿 관리 시스템
- [ ] 자동 데이터 채움 기능 (주사 이력, 보험 정보)
- [ ] 수동 입력 필드 (진단명, 검사 소견, 의뢰 사유)
- [ ] 템플릿 커스터마이징 (섹션 추가/삭제/순서변경)
- [ ] /settings/hospital 연동 (병원 정보 자동 로드)
  - [ ] getUserProfile() 함수를 이용한 user_profiles 테이블 조회
  - [ ] 필수 정보 검증 (doctor_name, hospital_name)
  - [ ] 미설정 시 /settings/hospital로 리다이렉트
  - [ ] logo_url 처리 (Supabase Storage 연동)
  - [ ] 에러 처리 및 사용자 안내
- [ ] EMR 텍스트 템플릿 및 변수 치환
- [ ] 미리보기 기능
- [ ] 인쇄 기능 (브라우저 인쇄 API 활용)
- [ ] 클립보드 복사 기능
- [ ] 템플릿 저장 및 공유 기능

#### EMR 복사 시스템
- [ ] EMR 템플릿 편집기 구현
  - [ ] 템플릿 편집 모달 UI
  - [ ] 실시간 미리보기 패널
  - [ ] 변수 선택 드롭다운 메뉴
  - [ ] 템플릿 저장/불러오기 기능
- [ ] 변수 치환 엔진 개발
  - [ ] {{variable}} 패턴 파싱
  - [ ] 시점별 데이터 구분 (과거/현재/미래)
  - [ ] 양안 주사 단일 라인 처리
  - [ ] 안전한 변수 치환 (존재하지 않는 변수 처리)
- [ ] EMR 텍스트 생성 로직
  - [ ] 당일 차트용 EMR 생성
  - [ ] 환자별 주사 이력 데이터 매핑
  - [ ] 시점 구분: 지난 주사 (상단부) vs 오늘 주사 (하단부)
  - [ ] 양안 표기법: "IVEY (OD - 15회) IVEY (OS - 25회)"
- [ ] UI/UX 구현
  - [ ] EMR 복사 버튼 (환자 상세 페이지)
  - [ ] 템플릿 선택 드롭다운
  - [ ] 생성된 EMR 텍스트 프리뷰 모달
  - [ ] 클립보드 복사 기능
  - [ ] 복사 완료 알림 토스트
- [ ] 템플릿 관리 시스템
  - [ ] 기본 템플릿 제공
  - [ ] 사용자 커스텀 템플릿 저장
  - [ ] 템플릿 가져오기/내보내기
  - [ ] 템플릿 백업 및 복구
- [ ] 데이터 검증 및 오류 처리
  - [ ] 필수 변수 누락 검증
  - [ ] 데이터 타입 검증
  - [ ] 오류 메시지 표시
  - [ ] 대체 텍스트 처리

#### 데이터 모델 (LocalStorage → Supabase 마이그레이션 준비)
- [ ] EyeShotPatient 인터페이스 및 CRUD
- [ ] EyeShotInjection 인터페이스 및 관계 설정
- [ ] InsuranceRule 관리 시스템
- [ ] EyeShotUserSettings 개인화
- [ ] UUID 기반 관계 설정 (향후 FK 호환)

#### 보험 검증 시스템
- [ ] 질환별 검증 규칙 (AMD/DME/RVO/mCNV/UVEITIS)
- [ ] 약물별 세부 조건 (간격/횟수/특례)
- [ ] 실시간 검증 + 비용 계산
- [ ] 관리자 기준 업데이트 인터페이스

#### 테스트
- [ ] 단위 테스트 (보험 검증 로직)
- [ ] 통합 테스트 (CRUD 작업)
- [ ] E2E 테스트 (주요 사용 플로우)
- [ ] 성능 테스트 (대용량 데이터)

### 6.3 테스트 계획
- **단위 테스트**: Jest + Testing Library
- **통합 테스트**: Playwright
- **성능 테스트**: Lighthouse
- **사용자 테스트**: 안과 의사 베타 테스트

---

## 7. 리스크 및 대응방안

### 7.1 기술적 리스크

#### 리스크 1: LocalStorage 데이터 유실
- **위험도**: 중간
- **영향**: 사용자 데이터 손실, 신뢰성 문제
- **대응방안**:
  - 정기 백업 기능 (JSON 내보내기)
  - 데이터 가져오기 기능 (JSON 업로드)
  - 명확한 임시 데이터 안내
  - 빠른 Supabase 마이그레이션 경로 제공

#### 리스크 2: 보험 기준의 복잡성
- **위험도**: 높음  
- **영향**: 검증 로직 구현 지연, 정확도 문제
- **대응방안**:
  - 단계적 구현 (핵심 조건 우선)
  - 의료진과의 지속적 검증
  - 불확실한 경우 수동 판단 옵션 제공
  - MyoCare 위험도 계산 로직 재활용

#### 리스크 3: 타임라인 성능 문제
- **위험도**: 낮음
- **영향**: 대용량 주사 기록 시 렌더링 지연
- **대응방안**:
  - 가상화 스크롤링 (react-window)
  - 페이지네이션 또는 무한 스크롤
  - LocalStorage 최적화 (인덱싱)

### 7.2 비즈니스 리스크

#### 리스크 1: 향후 Supabase 마이그레이션 복잡도
- **위험도**: 낮음 (MyoCare 성공 사례 보유)
- **영향**: 개발 일정 지연
- **대응방안**:
  - MyoCare 마이그레이션 패턴 재사용
  - 동일한 데이터 구조 및 함수 시그니처 유지
  - `eyeshot-storage.ts` 레이어만 교체하여 간편 전환

#### 리스크 2: 보험 정책 변경
- **위험도**: 중간
- **영향**: 기존 로직 무효화
- **대응방안**:
  - 설정 기반 규칙 엔진 구조
  - 관리자 업데이트 기능
  - 버전 관리 시스템

#### 리스크 2: 사용자 채택률 저조
- **위험도**: 중간
- **영향**: 투자 수익성 문제
- **대응방안**:
  - MVP 빠른 출시
  - 사용자 피드백 적극 반영
  - 기존 워크플로우와의 호환성 확보

### 7.3 보류된 기능

#### 보류 기능 1: 보험청구 양식 (PPT/PDF)
- **보류 사유**: 
  - 실제 샘플 양식 부재로 정확한 요구사항 파악 불가
  - 현재 우선순위 낮음 (EMR 복사 기능이 더 시급)
  - 의료기관별 양식 차이로 표준화 어려움
- **현재 구현**: 보험청구 버튼 UI만 구현, 클릭 시 "준비 중" 메시지 표시
- **향후 구현 조건**:
  - 표준 청구서 양식 샘플 확보
  - 의료진 요구사항 명확화
  - PPT/PDF 생성 라이브러리 검토 (PptxGenJS, @react-pdf/renderer)
- **예상 개발 기간**: 2-3주 (샘플 확보 후)
- **관련 컴포넌트**: 
  - 대시보드 청구 버튼 (placeholder)
  - 환자 상세 청구 버튼 (placeholder)
  - 청구서 생성 모달 (미구현)
- **데이터 모델 영향**: 청구 이력 관련 인터페이스만 placeholder로 유지

---

## 8. 결정 필요 사항 (LocalStorage 우선 개발 기준)

### 🔴 즉시 결정 필요 (개발 시작 전)

#### 1. 데이터 마이그레이션 전략
**LocalStorage → Supabase 전환 시점**
- [체크] **A안**: MVP 완성 후 즉시 마이그레이션 (3-4개월 후)
- [ ] **B안**: 베타 테스트 완료 후 마이그레이션 (6개월 후)  
- [ ] **C안**: 사용자 피드백 충분히 수집 후 마이그레이션 (1년 후)
- **결정 필요 이유**: 개발 리소스 할당 및 일정 계획
- **권장안**: A안 (MyoCare 성공 패턴, 빠른 안정성 확보)

#### 2. 보험 검증 정확도 vs 개발 속도
**복잡한 보험 기준 처리 방식**
- [ ] **A안**: 완벽한 자동 검증 (모든 조건 프로그래밍)
- [체크] **B안**: 핵심 조건만 자동화 + 수동 확인 옵션
- [ ] **C안**: 기본 검증만 제공 + 의사 최종 판단
- **권장안**: B안 (개발 현실성 + 의료진 재량권 존중)

---

## 9. 모듈화 구현 계획 (2025-08-31 수립)

### 9.1 모듈 구조 설계

#### 📦 Module 1: Core Foundation (기초 모듈)
```
📁 /types/eyeshot-database.ts
📁 /lib/eyeshot/
   ├── storage.ts (LocalStorage 추상화)
   ├── constants.ts (상수 정의)
   └── utils.ts (공통 유틸리티)
```

#### 📦 Module 2: Data Layer (데이터 모듈)
```
📁 /lib/eyeshot/
   ├── patient-storage.ts (환자 CRUD)
   ├── injection-storage.ts (주사 CRUD)
   └── dashboard-storage.ts (대시보드 설정)
```

#### 📦 Module 3: Business Logic (비즈니스 로직)
```
📁 /lib/eyeshot/
   ├── calculations.ts (회차/간격 계산)
   ├── insurance-rules.ts (보험 기준 데이터)
   └── insurance-validator.ts (검증 엔진)
```

#### 📦 Module 4: UI Components (UI 컴포넌트)
```
📁 /components/eyeshot/
   ├── common/ (공통 컴포넌트)
   ├── dashboard/ (대시보드)
   ├── patients/ (환자 관리)
   └── timeline/ (타임라인)
```

### 9.2 단계별 구현 계획

#### 🚀 Phase 1: Core Foundation (Day 1)

##### ✅ Task 1.1: TypeScript 타입 정의
**파일**: `/types/eyeshot-database.ts`
- [x] EyeShotPatient 인터페이스
- [x] EyeShotInjection 인터페이스  
- [x] DrugType enum (AV, EY, E8, LT, BS, BO, VB, OZ, TA)
- [x] DiseaseType enum (AMD, DME, BRVO, CRVO, mCNV, UVEITIS)
- [x] InsuranceStatus type
- [x] ValidationResult 인터페이스

##### ✅ Task 1.2: 상수 및 유틸리티
**파일**: `/lib/eyeshot/constants.ts`
- [x] LocalStorage 키 정의
- [x] 기본 비용 설정
- [x] 색상 테마 (우안/좌안)

**파일**: `/lib/eyeshot/utils.ts`
- [x] formatDate()
- [x] calculateAge()
- [x] generateUUID()

##### ✅ Task 1.3: 라우트 구조 생성
- [x] /app/eyeshot/layout.tsx (MyoCare 레이아웃 복사/수정)
- [x] /app/eyeshot/page.tsx
- [x] /app/eyeshot/dashboard/page.tsx
- [x] /app/eyeshot/patients/page.tsx
- [x] /app/eyeshot/patients/[id]/page.tsx
- [x] /app/eyeshot/settings/page.tsx

#### 🚀 Phase 2: Data Layer (Day 2-3)

##### ✅ Task 2.1: LocalStorage 기본 추상화
**파일**: `/lib/eyeshot/storage.ts`
- [x] getItem<T>(key: string): T | null
- [x] setItem<T>(key: string, value: T): void
- [x] removeItem(key: string): void
- [x] getCurrentUser(): string

##### ✅ Task 2.2: 환자 데이터 모듈
**파일**: `/lib/eyeshot/patient-storage.ts`
- [x] getAll(userId?: string): EyeShotPatient[]
- [x] getById(id: string): EyeShotPatient | null
- [x] create(data: Omit<EyeShotPatient, 'id'>): EyeShotPatient
- [x] update(id: string, data: Partial<EyeShotPatient>): void
- [x] delete(id: string): void
- [x] search(query: string): EyeShotPatient[]

##### ✅ Task 2.3: 주사 기록 데이터 모듈
**파일**: `/lib/eyeshot/injection-storage.ts`
- [x] getByPatient(patientId: string): EyeShotInjection[]
- [x] getById(id: string): EyeShotInjection | null
- [x] create(data: Omit<EyeShotInjection, 'id'>): EyeShotInjection
- [x] update(id: string, data: Partial<EyeShotInjection>): void
- [x] delete(id: string): void
- [x] getRecentInjections(userId: string, days: number): EyeShotInjection[]

#### 🚀 Phase 3: Business Logic (Day 4-5)

##### ✅ Task 3.1: 계산 로직 모듈
**파일**: `/lib/eyeshot/calculations.ts`
- [x] calculateDoseNumber(patientId, eye, drug): number
- [x] calculateInterval(lastDate, currentDate): number
- [x] getBilateralCount(patientId, drug): number
- [x] getNextScheduledDate(lastInjection): Date

##### ✅ Task 3.2: 보험 기준 데이터
**파일**: `/lib/eyeshot/insurance-rules.ts`
- [x] AMD 급여 기준 정의
- [x] DME 급여 기준 정의
- [x] BRVO 급여 기준 정의
- [x] 약물별 비용 데이터

##### ✅ Task 3.3: 보험 검증 엔진
**파일**: `/lib/eyeshot/insurance-validator.ts`
- [ ] validate(injection, history, patient): ValidationResult
- [ ] checkCMT(value, disease): boolean
- [ ] checkVisualAcuity(value, disease): boolean
- [ ] checkDoseLimit(history, disease, drug): boolean
- [ ] calculateCost(drug, status, isProtected): number

#### 🚀 Phase 4: Basic UI Components (Day 6-7)

##### ✅ Task 4.1: 공통 컴포넌트
**폴더**: `/components/eyeshot/common/`
- [ ] LoadingSpinner.tsx
- [ ] ErrorMessage.tsx
- [ ] ConfirmDialog.tsx
- [ ] StatCard.tsx

##### ✅ Task 4.2: 환자 관리 컴포넌트
**폴더**: `/components/eyeshot/patients/`
- [ ] PatientForm.tsx (등록/수정 폼)
- [ ] PatientList.tsx (목록 테이블)
- [ ] PatientCard.tsx (상세 정보 카드)
- [ ] PatientSearch.tsx (검색 바)

##### ✅ Task 4.3: 대시보드 컴포넌트
**폴더**: `/components/eyeshot/dashboard/`
- [ ] StatisticsCards.tsx (통계 카드 그룹)
- [ ] RecentInjectionsList.tsx (최근 주사 리스트)
- [ ] PeriodSelector.tsx (기간 선택)
- [ ] FilterButtons.tsx (필터 버튼 그룹)

#### 🚀 Phase 5: Timeline Components (Day 8-9)

##### ✅ Task 5.1: 타임라인 핵심 컴포넌트
**폴더**: `/components/eyeshot/timeline/`
- [ ] TimelineLayout.tsx (양안 분할 레이아웃)
- [ ] InjectionCard.tsx (주사 카드)
- [ ] TimelineAxis.tsx (시간축)
- [ ] TimelineMarkers.tsx (년도/분기 마커)

##### ✅ Task 5.2: 주사 추가 모달
**폴더**: `/components/eyeshot/injection/`
- [ ] AddInjectionModal.tsx (메인 모달)
- [ ] Step1BasicInfo.tsx (기본 정보)
- [ ] Step2ExamData.tsx (검사 데이터)
- [ ] Step3Validation.tsx (검증 결과)

#### 🚀 Phase 6: Document Generation (Day 10-11)

##### ✅ Task 6.1: EMR 복사 시스템
**폴더**: `/lib/eyeshot/emr/`
- [ ] emr-templates.ts (템플릿 정의)
- [ ] emr-generator.ts (텍스트 생성)
- [ ] variable-mapper.ts (변수 치환)

**컴포넌트**: `/components/eyeshot/emr/`
- [ ] EMRCopyModal.tsx
- [ ] TemplateEditor.tsx
- [ ] VariableSelector.tsx

##### ✅ Task 6.2: 타원의뢰서 시스템
**폴더**: `/lib/eyeshot/referral/`
- [ ] referral-templates.ts
- [ ] referral-generator.ts
- [ ] hospital-info-loader.ts

#### 🚀 Phase 7: Integration & Testing (Day 12)

##### ✅ Task 7.1: 페이지 통합
- [ ] 대시보드 페이지 완성
- [ ] 환자 목록 페이지 완성
- [ ] 환자 상세 페이지 완성
- [ ] 설정 페이지 기본 구조

##### ✅ Task 7.2: 테스트 작성
- [ ] 보험 검증 로직 단위 테스트
- [ ] 계산 로직 단위 테스트
- [ ] LocalStorage CRUD 테스트

### 9.3 구현 우선순위

#### 🔴 즉시 시작 (Day 1-3)
1. TypeScript 타입 정의
2. 라우트 구조 생성
3. LocalStorage 유틸리티
4. 환자 CRUD

#### 🟡 핵심 MVP (Day 4-9)
1. 주사 기록 CRUD
2. 타임라인 시각화
3. 주사 추가 플로우
4. 기본 보험 검증

#### 🟢 부가 기능 (Day 10-12)
1. EMR 복사 기능
2. 타원의뢰서 생성
3. 대시보드 필터링
4. 설정 관리

### 9.4 모듈 간 의존성

```mermaid
graph TD
    A[Core Foundation] --> B[Data Layer]
    A --> C[Business Logic]
    B --> D[UI Components]
    C --> D
    B --> E[Timeline]
    C --> E
    B --> F[Document Generation]
    C --> F
```

### 9.5 완료 기준

각 Phase별 완료 기준:
- **Phase 1**: 타입 정의 완료, 라우트 접근 가능
- **Phase 2**: 환자/주사 CRUD 테스트 통과
- **Phase 3**: 보험 검증 로직 동작 확인
- **Phase 4**: 기본 UI 렌더링 확인
- **Phase 5**: 타임라인 시각화 동작
- **Phase 6**: 문서 생성 및 복사 기능 동작
- **Phase 7**: 전체 플로우 통합 테스트 통과

#### 3. 타임라인 데이터 표시 범위
**성능 최적화 전략**  
- [ ] **A안**: 모든 주사 기록 표시 (무제한)
- [체크] **B안**: 최근 2년간 기록만 표시 + 전체보기 옵션
- [ ] **C안**: 최근 1년 + 페이지네이션
- **권장안**: B안 (성능과 사용성의 균형)

### 🟡 1주 내 결정 필요

#### 4. 문서 출력 우선순위
**개발 순서 결정**
- [체크] **1순위**: EMR 텍스트 복사 (단순, 즉시 활용 가능)
- [보류] **2순위**: 보험청구 양식 (PPT/PDF)
- [체크] **3순위**: 타원의뢰서 (복잡한 템플릿)
- **권장안**: EMR → 보험청구 → 타원의뢰 순서

#### 5. 사용자 설정 범위
**개인화 수준 결정**
- [ ] **A안**: 기본 설정만 (비용/색상/간단 템플릿)
- [ ] **B안**: 중급 설정 (위 항목 + 보험기준 일부 조정)
- [ ] **C안**: 고급 설정 (모든 항목 커스터마이징)
- **권장안**: A안 (단순함 우선, 향후 확장)

### 🟢 2주 내 결정 필요

#### 6. 데이터 백업/복원 기능
**LocalStorage 데이터 보호**
- [ ] **필요**: JSON 내보내기/가져오기 필수
- [ ] **선택**: 기본 기능 완성 후 추가
- **권장안**: 필요 (데이터 유실 리스크 대응)

#### 7. 다국어 지원
**UI 언어 설정**
- [체크] **한국어만**: 국내 의료진 대상
- [ ] **영어 추가**: 해외 진출 대비
- **권장안**: 한국어만 (우선순위 낮음)

---

## 9. 참고 자료

### 9.1 프로젝트 관련 문서
- **[MyoCare PRD v3](./myocare-chart-prd-v3.md)** - LocalStorage 기반 개발 전략 및 아키텍처 참고
- **[shot-pred-pre.md](../shot-pred-pre.md)** - EyeShot 초기 요구사항 및 기능 아이디어
- **MyoCare 현재 구현체** - `src/app/myocare/`, `src/components/myocare/` 디렉토리 참고

### 9.2 기술 스택 문서
- **[Next.js 15 Documentation](https://nextjs.org/docs)** - App Router, TypeScript, 성능 최적화
- **[Tailwind CSS v4](https://tailwindcss.com/docs)** - 유틸리티 클래스, 반응형 디자인
- **[Shadcn/ui Components](https://ui.shadcn.com/)** - 컴포넌트 라이브러리, 접근성
- **[Recharts](https://recharts.org/en-US/examples)** - React 차트 라이브러리
- **[Clerk Authentication](https://clerk.com/docs)** - 사용자 인증 및 관리

### 9.3 의료 및 보험 가이드라인
- **[대한안과학회](https://www.ophthalmology.org/)** - 안과 진료 가이드라인
- **[건강보험심사평가원](https://www.hira.or.kr/)** - 유리체강내주사 급여 기준
- **보험 약가정보**: 아일리아, 루센티스, 비오뷰, 바비스모 등 약물별 급여 조건

### 9.4 개발 도구 및 유틸리티
- **[LocalStorage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)** - 브라우저 저장소 활용
- **[UUID Generator](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)** - 고유 ID 생성
- **[Date-fns](https://date-fns.org/)** - 날짜 계산 및 포맷팅
- **[React Hook Form](https://react-hook-form.com/)** - 폼 상태 관리 (권장)

### 9.5 UI/UX 참고 자료
- **타임라인 디자인**: `/public/assets/screenshots/shot/timeline.png` 참고
- **의료 UI 패턴**: MyoCare Chart 기존 컴포넌트 활용
- **접근성 가이드라인**: WCAG 2.1 AA 수준 준수

### 9.6 마이그레이션 참고
- **MyoCare LocalStorage → Supabase 마이그레이션 히스토리**
- **데이터 구조 변환 스크립트** (향후 개발 예정)
- **사용자 데이터 백업/복원 가이드** (향후 작성 예정)

---

## 📋 문서 정보

**문서 히스토리**
- **v1.0** (2025-08-21): 초안 작성 - 기본 구조 및 요구사항 정의
- **v1.1** (2025-08-21): LocalStorage 기반 설계 반영 - MyoCare 패턴 적용
- **v1.2** (2025-08-21): 보험 검증 로직 상세화 - AMD/DME/RVO 규칙 구체화
- **v1.3** (2025-08-21): UI/UX 가이드라인 완성 - 타임라인, 모달 플로우 설계
- **v2.0** (예정): 개발 착수 및 실제 구현 기반 수정

**작성 기준**
- **개발 방식**: MyoCare Chart 성공 패턴 적용
- **기술 스택**: LocalStorage → Supabase 마이그레이션 전략
- **개발 기간**: 7주 (Phase 1~4)
- **참고 시스템**: MyoCare Chart 아키텍처 및 컴포넌트

**승인 상태**: ✅ **개발 착수 준비 완료**  
**다음 단계**: Phase 1 개발 시작 (라우트 구조 + LocalStorage 유틸리티)
**담당 개발자**: Claude Code 지원
**검토 완료일**: 2025-08-21

---

> **💡 개발 팁**: MyoCare Chart의 성공적인 LocalStorage → Supabase 마이그레이션 경험을 활용하여, 동일한 패턴으로 안전하고 빠른 개발이 가능합니다. 특히 `src/lib/storage.ts` 패턴과 타입 중심 설계를 적극 활용하세요.

**다음 작업**: `/eyeshot` 라우트 구조 생성 및 기본 컴포넌트 설정