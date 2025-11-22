import { getItem, setItem } from './storage';
import { STORAGE_KEYS } from './constants';
import { generateUUID, calculateWeeksBetween } from './utils';
import type { EyeShotInjection, EyeShotPatient, DrugType } from '@/types/eyeshot-database';

// ==================== 주사 기록 CRUD 함수 ====================

/**
 * 환자의 모든 주사 시리즈 재계산
 * eye + drug별로 그룹핑하여 dose_number와 interval_weeks를 재계산
 */
function recomputePatientSeries(patientId: string): void {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  // 환자의 모든 주사 가져오기
  const patientInjections = injections.filter(i => i.patient_id === patientId);
  const otherInjections = injections.filter(i => i.patient_id !== patientId);
  
  // eye + drug별로 그룹핑
  const groups = new Map<string, EyeShotInjection[]>();
  patientInjections.forEach(injection => {
    const key = `${injection.injection_eye}_${injection.drug_type}`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(injection);
  });
  
  // 각 그룹에서 날짜순 정렬 후 dose_number와 interval_weeks 재계산
  const recomputedInjections: EyeShotInjection[] = [];
  
  groups.forEach((group) => {
    // 날짜 오름차순 정렬 (오래된 것부터)
    group.sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());
    
    group.forEach((injection, index) => {
      // dose_number는 1부터 시작
      injection.dose_number = index + 1;
      
      // 첫 주사는 interval_weeks가 undefined
      if (index === 0) {
        injection.interval_weeks = undefined;
      } else {
        // 이전 주사와의 간격 계산
        const prevInjection = group[index - 1];
        injection.interval_weeks = calculateWeeksBetween(
          prevInjection.injection_date,
          injection.injection_date
        );
      }
      
      recomputedInjections.push(injection);
    });
  });
  
  // 전체 주사 목록 업데이트
  setItem(STORAGE_KEYS.INJECTIONS, [...otherInjections, ...recomputedInjections]);
}

/**
 * 환자별 주사 기록 조회
 */
export function getInjectionsByPatient(patientId: string): EyeShotInjection[] {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  return injections
    .filter(i => i.patient_id === patientId)
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
}

/**
 * ID로 주사 기록 조회
 */
export function getInjectionById(id: string): EyeShotInjection | null {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  return injections.find(i => i.id === id) || null;
}

/**
 * 새 주사 기록 생성
 */
export function createInjection(
  data: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'>
): EyeShotInjection {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  // 회차 계산 (레거시 필드와 신규 필드 모두 지원)
  const eye = data.injection_eye || data.injection_eye;
  const drug = data.drug_type || data.drug_type;
  const doseNumber = calculateDoseNumber(data.patient_id, eye, drug);
  
  // 간격 계산
  const intervalWeeks = calculateIntervalWeeks(data.patient_id, eye, data.injection_date);
  
  const newInjection: EyeShotInjection = {
    ...data,
    id: generateUUID(),
    dose_number: doseNumber,
    interval_weeks: intervalWeeks,
    created_at: new Date().toISOString()
  };
  
  injections.push(newInjection);
  setItem(STORAGE_KEYS.INJECTIONS, injections);
  
  return newInjection;
}

/**
 * 주사 기록 수정
 */
export function updateInjection(
  id: string, 
  updates: Partial<EyeShotInjection>
): EyeShotInjection | null {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  const index = injections.findIndex(i => i.id === id);
  
  if (index === -1) {
    return null;
  }
  
  const original = injections[index];
  const updatedInjection: EyeShotInjection = {
    ...original,
    ...updates,
    id: original.id, // ID는 변경 불가
    created_at: original.created_at // 생성일은 변경 불가
  };
  
  injections[index] = updatedInjection;
  setItem(STORAGE_KEYS.INJECTIONS, injections);
  
  // injection_eye, drug_type, injection_date가 변경된 경우 재계산 필요
  const needsRecompute = 
    updates.injection_eye !== undefined && updates.injection_eye !== original.injection_eye ||
    updates.drug_type !== undefined && updates.drug_type !== original.drug_type ||
    updates.injection_date !== undefined && updates.injection_date !== original.injection_date;
  
  if (needsRecompute) {
    // 원래 시리즈와 새 시리즈 모두 재계산
    recomputePatientSeries(original.patient_id);
  }
  
  // 재계산된 데이터 다시 가져오기
  const recomputedInjections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  return recomputedInjections.find(i => i.id === id) || null;
}

/**
 * 주사 기록 삭제
 */
export function deleteInjection(id: string): boolean {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  // 삭제할 주사 찾기
  const targetInjection = injections.find(i => i.id === id);
  if (!targetInjection) {
    return false;
  }
  
  // 주사 삭제
  const filteredInjections = injections.filter(i => i.id !== id);
  setItem(STORAGE_KEYS.INJECTIONS, filteredInjections);
  
  // 삭제 후 해당 환자의 모든 시리즈 재계산
  recomputePatientSeries(targetInjection.patient_id);
  
  return true;
}

/**
 * 최근 주사 기록 조회
 */
export function getRecentInjections(userId: string, days: number = 30): EyeShotInjection[] {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];
  
  // 해당 의사의 환자 ID 목록
  const userPatientIds = patients
    .filter(p => p.user_id === userId)
    .map(p => p.id);
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return injections
    .filter(i => {
      const injectionDate = new Date(i.injection_date);
      return userPatientIds.includes(i.patient_id) && injectionDate >= cutoffDate;
    })
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
}

/**
 * 회차 계산
 */
function calculateDoseNumber(
  patientId: string,
  eye: 'OD' | 'OS' | 'BOTH',
  drug: DrugType
): number {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  const previousInjections = injections.filter(i => 
    i.patient_id === patientId &&
    i.injection_eye === eye &&
    i.drug_type === drug
  );
  
  return previousInjections.length + 1;
}

/**
 * 이전 주사와의 간격 계산 (주 단위)
 */
function calculateIntervalWeeks(
  patientId: string,
  eye: 'OD' | 'OS' | 'BOTH',
  injectionDate: string
): number | undefined {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  const previousInjections = injections
    .filter(i => i.patient_id === patientId && i.injection_eye === eye)
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
  
  if (previousInjections.length === 0) {
    return undefined; // 첫 주사
  }
  
  const lastInjection = previousInjections[0];
  return calculateWeeksBetween(lastInjection.injection_date, injectionDate);
}

/**
 * 양안 총 주사 횟수 계산
 */
export function getBilateralInjectionCount(patientId: string, drug?: DrugType): number {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  return injections.filter(i => {
    const matchPatient = i.patient_id === patientId;
    const matchDrug = drug ? i.drug_type === drug : true;
    return matchPatient && matchDrug;
  }).length;
}

/**
 * 단안 주사 횟수 계산
 */
export function getUnilateralInjectionCount(
  patientId: string, 
  eye: 'OD' | 'OS', 
  drug?: DrugType
): number {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  return injections.filter(i => {
    const matchPatient = i.patient_id === patientId;
    const matchEye = i.injection_eye === eye;
    const matchDrug = drug ? i.drug_type === drug : true;
    return matchPatient && matchEye && matchDrug;
  }).length;
}

/**
 * 마지막 주사 정보 조회
 */
export function getLastInjection(
  patientId: string,
  eye?: 'OD' | 'OS',
  drug?: DrugType
): EyeShotInjection | null {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  
  const filtered = injections
    .filter(i => {
      const matchPatient = i.patient_id === patientId;
      const matchEye = eye ? i.injection_eye === eye : true;
      const matchDrug = drug ? i.drug_type === drug : true;
      return matchPatient && matchEye && matchDrug;
    })
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
  
  return filtered[0] || null;
}

/**
 * 주사 통계 조회
 */
export function getInjectionStatistics(userId?: string) {
  const injections = getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];
  
  let filteredInjections = injections;
  if (userId) {
    const userPatientIds = patients
      .filter(p => p.user_id === userId)
      .map(p => p.id);
    filteredInjections = injections.filter(i => userPatientIds.includes(i.patient_id));
  }
  
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  
  const thisMonthInjections = filteredInjections.filter(i => 
    new Date(i.injection_date) >= thisMonth
  );
  
  const lastMonthInjections = filteredInjections.filter(i => {
    const date = new Date(i.injection_date);
    return date >= lastMonth && date < thisMonth;
  });
  
  return {
    total: filteredInjections.length,
    thisMonth: thisMonthInjections.length,
    lastMonth: lastMonthInjections.length,
    byEye: {
      OD: filteredInjections.filter(i => i.injection_eye === 'OD').length,
      OS: filteredInjections.filter(i => i.injection_eye === 'OS').length
    },
    byInsuranceType: {
      covered: filteredInjections.filter(i => i.insurance_type === 'covered').length,
      special: filteredInjections.filter(i => i.insurance_type === 'special').length,
      uncovered: filteredInjections.filter(i => i.insurance_type === 'uncovered').length
    }
  };
}

/**
 * 모든 주사 기록 조회
 */
export function getAllInjections(): EyeShotInjection[] {
  return getItem<EyeShotInjection[]>(STORAGE_KEYS.INJECTIONS) || [];
}

// ==================== Export 모듈 ====================
export const injectionStorage = {
  getAll: getAllInjections,
  getByPatient: getInjectionsByPatient,
  getById: getInjectionById,
  create: createInjection,
  update: updateInjection,
  delete: deleteInjection,
  getRecent: getRecentInjections,
  getBilateralCount: getBilateralInjectionCount,
  getUnilateralCount: getUnilateralInjectionCount,
  getLastInjection,
  getStatistics: getInjectionStatistics
};
