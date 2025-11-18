import { EyeShotPatient } from '@/types/eyeshot-database';
import { getItem, setItem } from './storage';
import { STORAGE_KEYS } from './constants';
import { generateUUID, searchPatients, sortByName, sortByDate } from './utils';

// ==================== 환자 CRUD 함수 ====================

/**
 * 모든 환자 목록 조회
 * @param userId - 특정 의사의 환자만 조회 (옵션)
 */
export function getAllPatients(userId?: string): EyeShotPatient[] {
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];

  if (userId) {
    return patients.filter((p) => p.user_id === userId);
  }

  return patients;
}

/**
 * ID로 환자 조회
 */
export function getPatientById(id: string): EyeShotPatient | null {
  const patients = getAllPatients();
  return patients.find((p) => p.id === id) || null;
}

/**
 * 새 환자 생성
 */
export function createPatient(
  data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at'>,
): EyeShotPatient {
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];

  const newPatient: EyeShotPatient = {
    ...data,
    id: generateUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  patients.push(newPatient);
  setItem(STORAGE_KEYS.PATIENTS, patients);

  return newPatient;
}

/**
 * 환자 정보 수정
 */
export function updatePatient(
  id: string,
  updates: Partial<EyeShotPatient>,
): EyeShotPatient | null {
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];
  const index = patients.findIndex((p) => p.id === id);

  if (index === -1) {
    return null;
  }

  const updatedPatient: EyeShotPatient = {
    ...patients[index],
    ...updates,
    id: patients[index].id, // ID는 변경 불가
    created_at: patients[index].created_at, // 생성일은 변경 불가
    updated_at: new Date().toISOString(),
  };

  patients[index] = updatedPatient;
  setItem(STORAGE_KEYS.PATIENTS, patients);

  return updatedPatient;
}

/**
 * 환자 삭제
 */
export function deletePatient(id: string): boolean {
  const patients = getItem<EyeShotPatient[]>(STORAGE_KEYS.PATIENTS) || [];
  const filteredPatients = patients.filter((p) => p.id !== id);

  if (filteredPatients.length === patients.length) {
    return false; // 삭제할 환자를 찾지 못함
  }

  setItem(STORAGE_KEYS.PATIENTS, filteredPatients);

  // TODO: 관련된 주사 기록도 삭제해야 함

  return true;
}

/**
 * 환자 검색
 * @param query - 이름 또는 차트번호로 검색
 */
export function searchPatientsData(
  query: string,
  userId?: string,
): EyeShotPatient[] {
  const patients = getAllPatients(userId);
  return searchPatients(patients, query);
}

/**
 * 환자 정렬
 */
export function sortPatients(
  patients: EyeShotPatient[],
  sortBy: 'name' | 'created_at' | 'updated_at' = 'name',
  order: 'asc' | 'desc' = 'asc',
): EyeShotPatient[] {
  if (sortBy === 'name') {
    return sortByName(patients, 'name', order);
  }
  return sortByDate(patients, sortBy, order);
}

/**
 * 환자 통계 조회
 */
export function getPatientStatistics(userId?: string) {
  const patients = getAllPatients(userId);
  const now = new Date();
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(now.getMonth() - 6);

  const activePatients = patients.filter((p) => {
    const updatedAt = new Date(p.updated_at);
    return updatedAt > sixMonthsAgo;
  });

  return {
    total: patients.length,
    active: activePatients.length,
    protected: patients.filter((p) => p.is_protected).length,
    male: patients.filter((p) => p.gender === 'M').length,
    female: patients.filter((p) => p.gender === 'F').length,
  };
}

/**
 * 차트번호 중복 확인
 */
export function isChartNumberDuplicate(
  chartNumber: string,
  excludeId?: string,
): boolean {
  if (!chartNumber) return false;

  const patients = getAllPatients();
  return patients.some(
    (p) => p.chart_number === chartNumber && p.id !== excludeId,
  );
}

/**
 * 의사별 환자 수 조회
 */
export function getPatientCountByUser(userId: string): number {
  return getAllPatients(userId).length;
}

/**
 * 최근 등록/수정된 환자 조회
 */
export function getRecentPatients(
  userId?: string,
  limit: number = 10,
): EyeShotPatient[] {
  const patients = getAllPatients(userId);
  return sortByDate(patients, 'updated_at', 'desc').slice(0, limit);
}

// ==================== Export 모듈 ====================
export const patientStorage = {
  getAll: getAllPatients,
  getById: getPatientById,
  create: createPatient,
  update: updatePatient,
  delete: deletePatient,
  search: searchPatientsData,
  sort: sortPatients,
  getStatistics: getPatientStatistics,
  isChartNumberDuplicate,
  getCountByUser: getPatientCountByUser,
  getRecent: getRecentPatients,
};
