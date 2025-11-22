import {
  EyeShotInjection,
  EyeShotPatient,
  ValidationResult,
  DrugType,
  DiseaseType,
  InsuranceRule,
} from '@/types/eyeshot-database';
import { insuranceRules } from './insurance-rules';
import { DEFAULT_DRUG_COSTS } from './constants';
import { calculations } from './calculations';
import { injectionStorage } from './injection-storage';

// ==================== 메인 검증 함수 ====================

/**
 * 주사 기록의 보험 적용 여부 검증
 */
export function validateInjection(
  injection: Partial<EyeShotInjection>,
  patient: EyeShotPatient,
  history?: EyeShotInjection[],
): ValidationResult {
  const patientHistory =
    history || injectionStorage.getByPatient(injection.patient_id!);

  // 1. 기본 규칙 조회
  const rule = insuranceRules.getRule(injection.disease!, injection.drug_type!);

  if (!rule || !rule.covered) {
    return {
      isValid: false,
      coverage_type: 'uncovered',
      reasons: ['해당 질환에서 이 약물은 급여 대상이 아닙니다.'],
      estimated_cost: calculateCost(
        injection.drug_type!,
        'uncovered',
        patient.is_protected,
      ),
    };
  }

  // 2. 상세 조건 검증
  const detailValidation = validateDetailedConditions(
    injection,
    patientHistory,
    rule,
    patient,
  );

  return {
    ...detailValidation,
    estimated_cost: calculateCost(
      injection.drug_type!,
      detailValidation.coverage_type,
      patient.is_protected,
    ),
  };
}

/**
 * 상세 조건 검증
 */
function validateDetailedConditions(
  injection: Partial<EyeShotInjection>,
  history: EyeShotInjection[],
  rule: InsuranceRule,
  _patient: EyeShotPatient,
): Omit<ValidationResult, 'estimated_cost'> {
  const reasons: string[] = [];
  const warnings: string[] = [];
  const coverage_type = rule.coverage_type;

  // CMT 조건 검증
  if (rule.conditions.cmt_min && injection.cmt !== undefined) {
    if (injection.cmt < rule.conditions.cmt_min) {
      if (injection.cmt >= rule.conditions.cmt_min - 10) {
        // 10μm 이내 차이는 경고로 처리
        warnings.push(
          `CMT ${injection.cmt}μm (기준: ≥${rule.conditions.cmt_min}μm) - 의사 판단 하에 진행 가능`,
        );
      } else {
        reasons.push(
          `CMT 기준 미달 (${injection.cmt}μm, 기준: ≥${rule.conditions.cmt_min}μm)`,
        );
      }
    }
  }

  // 시력 조건 검증
  if (rule.conditions.va_min && injection.visual_acuity !== undefined) {
    if (injection.visual_acuity <= rule.conditions.va_min) {
      reasons.push(
        `시력 기준 미달 (${injection.visual_acuity}, 기준: >${rule.conditions.va_min})`,
      );
    }
  }

  if (rule.conditions.va_max && injection.visual_acuity !== undefined) {
    if (injection.visual_acuity > rule.conditions.va_max) {
      reasons.push(
        `시력 기준 초과 (${injection.visual_acuity}, 기준: ≤${rule.conditions.va_max})`,
      );
    }
  }

  // 주사 횟수 제한 검증
  if (
    rule.conditions.max_doses_unilateral ||
    rule.conditions.max_doses_bilateral
  ) {
    const doseValidation = validateDoseLimit(injection, history, rule);
    if (!doseValidation.isValid) {
      reasons.push(...doseValidation.reasons);
    }
    if (doseValidation.warnings) {
      warnings.push(...doseValidation.warnings);
    }
  }

  // 주사 간격 검증
  const intervalValidation = validateInterval(injection, history, rule);
  if (!intervalValidation.isValid) {
    warnings.push(...intervalValidation.reasons);
  }

  // HbA1c 조건 (DME의 경우)
  if (injection.disease === DiseaseType.DME && injection.hba1c !== undefined) {
    if (injection.hba1c > 10) {
      warnings.push(
        `HbA1c ${injection.hba1c}% (권장: ≤10%) - 당뇨 조절 상태 개선 필요`,
      );
    }
  }

  const isValid = reasons.length === 0;

  return {
    isValid,
    coverage_type: isValid ? coverage_type : 'uncovered',
    reasons,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

// ==================== 개별 검증 함수 ====================

/**
 * CMT 기준 검증
 */
export function checkCMT(cmt: number, disease: DiseaseType): boolean {
  const commonDiseases = [DiseaseType.AMD, DiseaseType.DME, DiseaseType.BRVO];

  if (commonDiseases.includes(disease)) {
    return cmt >= 300;
  }

  return true; // 기타 질환은 CMT 제한 없음
}

/**
 * 시력 기준 검증
 */
export function checkVisualAcuity(va: number, disease: DiseaseType): boolean {
  switch (disease) {
    case DiseaseType.AMD:
    case DiseaseType.DME:
      return va > 0.1;
    case DiseaseType.BRVO:
      return va > 0.1 && va <= 0.5;
    default:
      return true;
  }
}

/**
 * 주사 횟수 제한 검증
 */
export function checkDoseLimit(
  patientId: string,
  disease: DiseaseType,
  drug: DrugType,
  eye?: 'OD' | 'OS',
): { isValid: boolean; remaining?: number; reasons: string[] } {
  const rule = insuranceRules.getRule(disease, drug);
  if (!rule) {
    return { isValid: true, reasons: [] };
  }

  const reasons: string[] = [];

  // 양안 합계 제한 확인
  if (rule.conditions.max_doses_bilateral) {
    const bilateralCount = calculations.getBilateralCount(
      patientId,
      drug,
      disease,
    );
    if (bilateralCount >= rule.conditions.max_doses_bilateral) {
      reasons.push(
        `양안 합계 ${rule.conditions.max_doses_bilateral}회 초과 (현재: ${bilateralCount}회)`,
      );
    }
  }

  // 단안 제한 확인
  if (rule.conditions.max_doses_unilateral && eye) {
    const unilateralCount = calculations.getUnilateralCount(
      patientId,
      eye,
      drug,
      disease,
    );
    if (unilateralCount >= rule.conditions.max_doses_unilateral) {
      reasons.push(
        `${eye} ${rule.conditions.max_doses_unilateral}회 초과 (현재: ${unilateralCount}회)`,
      );
    }
  }

  return {
    isValid: reasons.length === 0,
    reasons,
  };
}

/**
 * 주사 횟수 제한 검증 (내부용)
 */
function validateDoseLimit(
  injection: Partial<EyeShotInjection>,
  history: EyeShotInjection[],
  rule: InsuranceRule,
): { isValid: boolean; reasons: string[]; warnings?: string[] } {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // 현재 회차 계산
  const currentBilateralCount =
    history.filter(
      (h) => h.drug_type === injection.drug_type && h.disease === injection.disease,
    ).length + 1;

  const currentUnilateralCount =
    history.filter(
      (h) =>
        h.injection_eye === injection.injection_eye &&
        h.drug_type === injection.drug_type &&
        h.disease === injection.disease,
    ).length + 1;

  // 양안 합계 제한
  if (rule.conditions.max_doses_bilateral) {
    if (currentBilateralCount > rule.conditions.max_doses_bilateral) {
      reasons.push(
        `양안 합계 ${rule.conditions.max_doses_bilateral}회 초과 (${currentBilateralCount}회차)`,
      );
    } else if (currentBilateralCount === rule.conditions.max_doses_bilateral) {
      warnings.push(
        `양안 합계 마지막 횟수 (${currentBilateralCount}/${rule.conditions.max_doses_bilateral}회)`,
      );
    }
  }

  // 단안 제한
  if (rule.conditions.max_doses_unilateral) {
    if (currentUnilateralCount > rule.conditions.max_doses_unilateral) {
      reasons.push(
        `${injection.injection_eye} ${rule.conditions.max_doses_unilateral}회 초과 (${currentUnilateralCount}회차)`,
      );
    } else if (
      currentUnilateralCount === rule.conditions.max_doses_unilateral
    ) {
      warnings.push(
        `${injection.injection_eye} 마지막 횟수 (${currentUnilateralCount}/${rule.conditions.max_doses_unilateral}회)`,
      );
    }
  }

  return {
    isValid: reasons.length === 0,
    reasons,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * 주사 간격 검증
 */
function validateInterval(
  injection: Partial<EyeShotInjection>,
  history: EyeShotInjection[],
  rule: InsuranceRule,
): { isValid: boolean; reasons: string[] } {
  if (
    !rule.conditions.interval_weeks ||
    !injection.injection_date ||
    !injection.injection_eye
  ) {
    return { isValid: true, reasons: [] };
  }

  const interval = calculations.calculateInterval(
    injection.patient_id!,
    injection.injection_eye,
    injection.injection_date,
  );

  if (interval === undefined) {
    return { isValid: true, reasons: [] }; // 첫 주사
  }

  const minInterval = rule.conditions.interval_weeks;
  if (interval < minInterval) {
    return {
      isValid: false,
      reasons: [`주사 간격 부족 (${interval}주, 최소: ${minInterval}주)`],
    };
  }

  return { isValid: true, reasons: [] };
}

/**
 * 비용 계산
 */
export function calculateCost(
  drug: DrugType,
  coverageType: 'covered' | 'special' | 'uncovered',
  isProtected: boolean,
): number {
  const drugCost = DEFAULT_DRUG_COSTS[drug];

  if (isProtected) {
    return drugCost.protected;
  }

  switch (coverageType) {
    case 'covered':
      return drugCost.covered;
    case 'special':
      return drugCost.special;
    case 'uncovered':
      return drugCost.uncovered;
    default:
      return drugCost.uncovered;
  }
}

/**
 * 실시간 검증 (주사 추가 모달용)
 */
export function performRealTimeValidation(
  formData: Partial<EyeShotInjection>,
  patientId: string,
): Promise<ValidationResult> {
  return new Promise((resolve) => {
    try {
      // 환자 정보 조회
      const history = injectionStorage.getByPatient(patientId);

      // 임시 환자 객체 생성 (실제로는 patientStorage에서 조회)
      const patient: EyeShotPatient = {
        id: patientId,
        user_id: 'current-user',
        name: '',
        gender: 'M',
        birth_date: '',
        is_protected: false,
        created_at: '',
        updated_at: '',
      };

      const result = validateInjection(formData, patient, history);
      resolve(result);
    } catch (error) {
      console.error('Error performing real time validation:', error);
      resolve({
        isValid: false,
        coverage_type: 'uncovered',
        reasons: ['검증 중 오류가 발생했습니다.'],
        estimated_cost: 0,
      });
    }
  });
}

// ==================== Export 모듈 ====================
export const insuranceValidator = {
  validate: validateInjection,
  checkCMT,
  checkVisualAcuity,
  checkDoseLimit,
  calculateCost,
  performRealTimeValidation,
};
