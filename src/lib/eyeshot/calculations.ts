import { EyeShotInjection, DrugType, DiseaseType } from '@/types/eyeshot-database';
import { injectionStorage } from './injection-storage';
import { calculateWeeksBetween } from './utils';

// ==================== 회차 계산 ====================

/**
 * 특정 약물의 회차 계산
 */
export function calculateDoseNumber(
  patientId: string,
  eye: 'OD' | 'OS',
  drug: DrugType,
  excludeId?: string
): number {
  const injections = injectionStorage.getByPatient(patientId);
  
  const relevantInjections = injections.filter(i => 
    i.injection_eye === eye &&
    i.drug_type === drug &&
    i.id !== excludeId
  );
  
  return relevantInjections.length + 1;
}

/**
 * 약물 전환 시 전체 회차 계산
 */
export function calculateTotalDoseNumber(
  patientId: string,
  eye: 'OD' | 'OS',
  excludeId?: string
): number {
  const injections = injectionStorage.getByPatient(patientId);
  
  const relevantInjections = injections.filter(i => 
    i.injection_eye === eye &&
    i.id !== excludeId
  );
  
  return relevantInjections.length + 1;
}

// ==================== 간격 계산 ====================

/**
 * 이전 주사와의 간격 계산 (주 단위)
 */
export function calculateInterval(
  patientId: string,
  eye: 'OD' | 'OS' | 'BOTH',
  currentDate: string,
  excludeId?: string
): number | undefined {
  const injections = injectionStorage.getByPatient(patientId);
  
  const previousInjections = injections
    .filter(i => 
      i.injection_eye === eye &&
      i.id !== excludeId &&
      new Date(i.injection_date) < new Date(currentDate)
    )
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
  
  if (previousInjections.length === 0) {
    return undefined;
  }
  
  const lastInjection = previousInjections[0];
  return calculateWeeksBetween(lastInjection.injection_date, currentDate);
}

/**
 * 평균 주사 간격 계산
 */
export function calculateAverageInterval(
  patientId: string,
  eye?: 'OD' | 'OS',
  drug?: DrugType
): number | undefined {
  const injections = injectionStorage.getByPatient(patientId);
  
  const filtered = injections
    .filter(i => {
      const matchEye = eye ? i.injection_eye === eye : true;
      const matchDrug = drug ? i.drug_type === drug : true;
      return matchEye && matchDrug;
    })
    .sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());
  
  if (filtered.length < 2) {
    return undefined;
  }
  
  const intervals: number[] = [];
  for (let i = 1; i < filtered.length; i++) {
    const weeks = calculateWeeksBetween(
      filtered[i - 1].injection_date,
      filtered[i].injection_date
    );
    intervals.push(weeks);
  }
  
  return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
}

// ==================== 양안 계산 ====================

/**
 * 양안 총 주사 횟수
 */
export function getBilateralCount(
  patientId: string,
  drug?: DrugType,
  disease?: DiseaseType
): number {
  const injections = injectionStorage.getByPatient(patientId);
  
  return injections.filter(i => {
    const matchDrug = drug ? i.drug_type === drug : true;
    const matchDisease = disease ? i.disease === disease : true;
    return matchDrug && matchDisease;
  }).length;
}

/**
 * 단안별 주사 횟수
 */
export function getUnilateralCount(
  patientId: string,
  eye: 'OD' | 'OS',
  drug?: DrugType,
  disease?: DiseaseType
): number {
  const injections = injectionStorage.getByPatient(patientId);
  
  return injections.filter(i => {
    const matchEye = i.injection_eye === eye;
    const matchDrug = drug ? i.drug_type === drug : true;
    const matchDisease = disease ? i.disease === disease : true;
    return matchEye && matchDrug && matchDisease;
  }).length;
}

// ==================== 날짜 계산 ====================

/**
 * 다음 예정 주사일 계산
 */
export function getNextScheduledDate(
  lastInjection: EyeShotInjection,
  intervalWeeks: number = 8
): Date {
  const lastDate = new Date(lastInjection.injection_date);
  const nextDate = new Date(lastDate);
  nextDate.setDate(lastDate.getDate() + (intervalWeeks * 7));
  return nextDate;
}

/**
 * 치료 기간 계산 (월 단위)
 */
export function calculateTreatmentDuration(
  patientId: string,
  eye?: 'OD' | 'OS'
): number | undefined {
  const injections = injectionStorage.getByPatient(patientId);
  
  const filtered = injections.filter(i => 
    eye ? i.injection_eye === eye : true
  );
  
  if (filtered.length === 0) {
    return undefined;
  }
  
  const dates = filtered.map(i => new Date(i.injection_date));
  const firstDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const lastDate = new Date(Math.max(...dates.map(d => d.getTime())));
  
  const months = (lastDate.getFullYear() - firstDate.getFullYear()) * 12 +
                 (lastDate.getMonth() - firstDate.getMonth());
  
  return months;
}

// ==================== 보험 관련 계산 ====================

/**
 * 급여 가능 잔여 횟수 계산
 */
export function calculateRemainingCoveredDoses(
  patientId: string,
  disease: DiseaseType,
  drug: DrugType,
  maxDoses: number
): number {
  const usedCount = getBilateralCount(patientId, drug, disease);
  return Math.max(0, maxDoses - usedCount);
}

/**
 * 주사 간격 적정성 검증
 */
export function validateInjectionInterval(
  intervalWeeks: number | undefined,
  disease: DiseaseType,
  doseNumber: number
): {
  isValid: boolean;
  message?: string;
} {
  if (intervalWeeks === undefined) {
    return { isValid: true }; // 첫 주사
  }
  
  // AMD 기준
  if (disease === DiseaseType.AMD) {
    if (doseNumber <= 3) {
      // 첫 3회는 4주 간격
      if (intervalWeeks < 4) {
        return { 
          isValid: false, 
          message: `초기 3회는 4주 이상 간격 필요 (현재: ${intervalWeeks}주)` 
        };
      }
    } else {
      // 유지 치료는 8주 이상
      if (intervalWeeks < 8) {
        return { 
          isValid: false, 
          message: `유지 치료는 8주 이상 간격 필요 (현재: ${intervalWeeks}주)` 
        };
      }
    }
  }
  
  // DME 기준
  if (disease === DiseaseType.DME) {
    if (doseNumber <= 5) {
      // 첫 5회는 4주 간격
      if (intervalWeeks < 4) {
        return { 
          isValid: false, 
          message: `초기 5회는 4주 이상 간격 필요 (현재: ${intervalWeeks}주)` 
        };
      }
    }
  }
  
  return { isValid: true };
}

// ==================== 통계 계산 ====================

/**
 * 약물별 사용 비율 계산
 */
export function calculateDrugDistribution(patientId: string): Record<DrugType, number> {
  const injections = injectionStorage.getByPatient(patientId);
  const total = injections.length;
  
  if (total === 0) {
    return {} as Record<DrugType, number>;
  }
  
  const distribution: Partial<Record<DrugType, number>> = {};
  
  Object.values(DrugType).forEach(drug => {
    const count = injections.filter(i => i.drug_type === drug).length;
    if (count > 0) {
      distribution[drug] = (count / total) * 100;
    }
  });
  
  return distribution as Record<DrugType, number>;
}

/**
 * 치료 반응률 계산 (시력 개선 기준)
 */
export function calculateResponseRate(
  patientId: string,
  eye: 'OD' | 'OS'
): {
  improved: boolean;
  changePercent: number;
} | undefined {
  const injections = injectionStorage.getByPatient(patientId);
  
  const eyeInjections = injections
    .filter(i => i.injection_eye === eye && i.visual_acuity !== undefined)
    .sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());
  
  if (eyeInjections.length < 2) {
    return undefined;
  }
  
  const firstVA = eyeInjections[0].visual_acuity!;
  const lastVA = eyeInjections[eyeInjections.length - 1].visual_acuity!;
  
  const changePercent = ((lastVA - firstVA) / firstVA) * 100;
  
  return {
    improved: lastVA > firstVA,
    changePercent: Math.round(changePercent)
  };
}

// ==================== Export 모듈 ====================
export const calculations = {
  calculateDoseNumber,
  calculateTotalDoseNumber,
  calculateInterval,
  calculateAverageInterval,
  getBilateralCount,
  getUnilateralCount,
  getNextScheduledDate,
  calculateTreatmentDuration,
  calculateRemainingCoveredDoses,
  validateInjectionInterval,
  calculateDrugDistribution,
  calculateResponseRate
};
