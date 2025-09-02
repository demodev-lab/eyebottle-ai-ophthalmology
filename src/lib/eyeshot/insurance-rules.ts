import { DrugType, DiseaseType, InsuranceRule, InsuranceStatus } from '@/types/eyeshot-database';
import { generateUUID } from './utils';

// ==================== AMD (황반변성) 급여 기준 ====================
const AMD_RULES: InsuranceRule[] = [
  {
    id: generateUUID(),
    disease: DiseaseType.AMD,
    drug: DrugType.EYLEA,
    conditions: {
      cmt_min: 300,              // CMT ≥ 300μm
      va_min: 0.1,               // 시력 > 0.1
      special_conditions: [
        '중심와하 맥락막신생혈관 확인 필요',
        'foveal atrophy 없어야 함'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.AMD,
    drug: DrugType.LUCENTIS,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      special_conditions: [
        '중심와하 맥락막신생혈관 확인 필요'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.AMD,
    drug: DrugType.LUCENVIS,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      special_conditions: [
        '바이오시밀러 - 루센티스와 동일 기준'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.AMD,
    drug: DrugType.EYLEA_8,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      special_conditions: [
        '아일리아 8mg - 특례 적용'
      ]
    },
    covered: true,
    coverage_type: 'special',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.AMD,
    drug: DrugType.AVASTIN,
    conditions: {},
    covered: false,
    coverage_type: 'uncovered',
    updated_at: '2024-01-01'
  }
];

// ==================== DME (당뇨황반부종) 급여 기준 ====================
const DME_RULES: InsuranceRule[] = [
  {
    id: generateUUID(),
    disease: DiseaseType.DME,
    drug: DrugType.EYLEA,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      max_doses_bilateral: 14,   // 양안 합 14회
      special_conditions: [
        'HbA1c ≤ 10% 권장',
        '당뇨 조절 상태 확인'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.DME,
    drug: DrugType.LUCENTIS,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      max_doses_bilateral: 14,
      special_conditions: [
        'HbA1c ≤ 10% 권장'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.DME,
    drug: DrugType.VABYSMO,
    conditions: {
      cmt_min: 300,
      va_min: 0.1,
      max_doses_bilateral: 14,
      special_conditions: [
        '바비스모 - 특례 적용',
        'HbA1c ≤ 10% 권장'
      ]
    },
    covered: true,
    coverage_type: 'special',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.DME,
    drug: DrugType.OZURDEX,
    conditions: {
      cmt_min: 300,
      special_conditions: [
        '스테로이드 임플란트',
        'Anti-VEGF 불응성 또는 부적합한 경우'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  }
];

// ==================== RVO (망막정맥폐쇄) 급여 기준 ====================
const RVO_RULES: InsuranceRule[] = [
  // BRVO (분지정맥폐쇄) - 급여 가능
  {
    id: generateUUID(),
    disease: DiseaseType.BRVO,
    drug: DrugType.EYLEA,
    conditions: {
      cmt_min: 300,
      va_max: 0.5,               // 시력 ≤ 0.5
      max_doses_unilateral: 5,   // 단안 5회
      max_doses_bilateral: 14,   // 양안 합 14회
      time_limit_months: 3,      // 발병 후 3개월 내
      special_conditions: [
        '발병일로부터 2-3개월 내 시작 권장'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.BRVO,
    drug: DrugType.LUCENTIS,
    conditions: {
      cmt_min: 300,
      va_max: 0.5,
      max_doses_unilateral: 5,
      max_doses_bilateral: 14,
      time_limit_months: 3,
      special_conditions: [
        '발병일로부터 2-3개월 내 시작 권장'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.BRVO,
    drug: DrugType.OZURDEX,
    conditions: {
      cmt_min: 300,
      special_conditions: [
        '스테로이드 임플란트',
        'Anti-VEGF 불응성 또는 부적합한 경우'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  // CRVO (중심정맥폐쇄) - 급여 불가
  {
    id: generateUUID(),
    disease: DiseaseType.CRVO,
    drug: DrugType.EYLEA,
    conditions: {},
    covered: false,
    coverage_type: 'uncovered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.CRVO,
    drug: DrugType.LUCENTIS,
    conditions: {},
    covered: false,
    coverage_type: 'uncovered',
    updated_at: '2024-01-01'
  }
];

// ==================== mCNV (근시성 맥락막신생혈관) 급여 기준 ====================
const mCNV_RULES: InsuranceRule[] = [
  {
    id: generateUUID(),
    disease: DiseaseType.mCNV,
    drug: DrugType.EYLEA,
    conditions: {
      max_doses_unilateral: 3,   // 단안 3회
      special_conditions: [
        '고도근시 (≥-6D 또는 안축장 ≥26.5mm)',
        '맥락막신생혈관 확인 필요'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.mCNV,
    drug: DrugType.LUCENTIS,
    conditions: {
      max_doses_unilateral: 3,
      special_conditions: [
        '고도근시 (≥-6D 또는 안축장 ≥26.5mm)',
        '맥락막신생혈관 확인 필요'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  }
];

// ==================== 포도막염 급여 기준 ====================
const UVEITIS_RULES: InsuranceRule[] = [
  {
    id: generateUUID(),
    disease: DiseaseType.UVEITIS,
    drug: DrugType.OZURDEX,
    conditions: {
      special_conditions: [
        '비감염성 후부 포도막염',
        '스테로이드 전신투여 불가능 또는 효과 불충분'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  },
  {
    id: generateUUID(),
    disease: DiseaseType.UVEITIS,
    drug: DrugType.TA,
    conditions: {
      special_conditions: [
        '트리암시놀론 - 제한적 급여'
      ]
    },
    covered: true,
    coverage_type: 'covered',
    updated_at: '2024-01-01'
  }
];

// ==================== 전체 보험 규칙 ====================
export const INSURANCE_RULES: InsuranceRule[] = [
  ...AMD_RULES,
  ...DME_RULES,
  ...RVO_RULES,
  ...mCNV_RULES,
  ...UVEITIS_RULES
];

// ==================== 보험 규칙 조회 함수 ====================

/**
 * 질환과 약물에 해당하는 보험 규칙 조회
 */
export function getInsuranceRule(
  disease: DiseaseType,
  drug: DrugType
): InsuranceRule | undefined {
  return INSURANCE_RULES.find(rule => 
    rule.disease === disease && rule.drug === drug
  );
}

/**
 * 질환별 급여 가능 약물 목록
 */
export function getCoveredDrugs(disease: DiseaseType): DrugType[] {
  return INSURANCE_RULES
    .filter(rule => rule.disease === disease && rule.covered)
    .map(rule => rule.drug);
}

/**
 * 약물별 급여 가능 질환 목록
 */
export function getCoveredDiseases(drug: DrugType): DiseaseType[] {
  return INSURANCE_RULES
    .filter(rule => rule.drug === drug && rule.covered)
    .map(rule => rule.disease);
}

/**
 * 특례 약물 목록
 */
export function getSpecialDrugs(): DrugType[] {
  const specialDrugs = INSURANCE_RULES
    .filter(rule => rule.coverage_type === 'special')
    .map(rule => rule.drug);
  
  return [...new Set(specialDrugs)];
}

/**
 * 급여 불가 조합
 */
export function isUncoveredCombination(
  disease: DiseaseType,
  drug: DrugType
): boolean {
  const rule = getInsuranceRule(disease, drug);
  return !rule || !rule.covered;
}

// ==================== Export 모듈 ====================
export const insuranceRules = {
  getAllRules: () => INSURANCE_RULES,
  getRule: getInsuranceRule,
  getCoveredDrugs,
  getCoveredDiseases,
  getSpecialDrugs,
  isUncoveredCombination
};
