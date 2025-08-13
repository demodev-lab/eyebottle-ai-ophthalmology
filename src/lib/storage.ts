// Supabase 서비스 레이어
// LocalStorage 대신 Supabase 데이터베이스 사용

import {
  User,
  Patient,
  MyoCareVisit,
  UserSettings,
  STORAGE_KEYS,
} from '@/types/database';

// Supabase 서비스 레이어 import
import * as usersService from './supabase/users';
import * as patientsService from './supabase/patients';
import * as myopiaService from './supabase/myopia';
import * as settingsService from './supabase/settings';

// 현재 사용자 관리
export const getCurrentUser = async (): Promise<User | null> => {
  return await usersService.getCurrentUser();
};

export const setCurrentUser = async (_userId: string) => {
  // Clerk가 사용자 관리를 처리하므로 이 함수는 더 이상 필요하지 않음
  console.log('[Storage] setCurrentUser is deprecated, user managed by Clerk');
};

// 사용자 CRUD
export const getUsers = async (): Promise<User[]> => {
  const currentUser = await usersService.getCurrentUser();
  return currentUser ? [currentUser] : [];
};

export const createUser = async (_userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> => {
  // Clerk가 사용자 생성을 처리하므로 이 함수는 더 이상 사용되지 않음
  const currentUser = await usersService.getCurrentUser();
  if (currentUser) return currentUser;
  
  throw new Error('사용자 생성은 Clerk를 통해서만 가능합니다.');
};

// 환자 CRUD
export const getPatients = async (userId?: string): Promise<Patient[]> => {
  return await patientsService.getPatients(userId);
};

export const getPatientById = async (patientId: string): Promise<Patient | null> => {
  try {
    const patients = await getPatients();
    return patients.find(p => p.id === patientId) || null;
  } catch (error) {
    console.error('[Storage] Error getting patient by ID:', error);
    return null;
  }
};

export const createPatient = async (patientData: Omit<Patient, 'id' | 'user_id' | 'created_at' | 'updated_at'> & {
  type?: 'MYOCARE' | 'EXAM_RESULTS';
  gender?: 'M' | 'F';
  phone?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
}): Promise<Patient> => {
  try {
    const patient = await patientsService.createPatient(patientData);
    if (!patient) {
      throw new Error('Failed to create patient');
    }
    return patient;
  } catch (error) {
    console.error('[Storage] Error creating patient:', error);
    throw error;
  }
};

export const updatePatient = async (patientId: string, updates: Partial<Omit<Patient, 'id' | 'user_id' | 'created_at'>>): Promise<Patient> => {
  try {
    const patient = await patientsService.updatePatient(patientId, updates);
    if (!patient) {
      throw new Error('Failed to update patient');
    }
    return patient;
  } catch (error) {
    console.error('[Storage] Error updating patient:', error);
    throw error;
  }
};

export const deletePatient = async (patientId: string): Promise<void> => {
  await patientsService.deletePatient(patientId);
  // Cascade delete는 데이터베이스에서 처리됨
};

// 검사 기록 CRUD
export const getVisits = async (patientId?: string): Promise<MyoCareVisit[]> => {
  return await myopiaService.getVisits(patientId);
};

export const getLatestVisit = async (patientId: string): Promise<MyoCareVisit | null> => {
  try {
    const visits = await getVisits(patientId);
    return visits.length > 0 ? visits[0] : null;
  } catch (error) {
    console.error('[Storage] Error getting latest visit:', error);
    return null;
  }
};

export const createVisit = async (visitData: Omit<MyoCareVisit, 'id' | 'created_by' | 'created_at' | 'updated_at' | 'od_se' | 'os_se'>): Promise<MyoCareVisit> => {
  try {
    const visit = await myopiaService.createVisit(visitData);
    if (!visit) {
      throw new Error('Failed to create visit');
    }
    return visit;
  } catch (error) {
    console.error('[Storage] Error creating visit:', error);
    throw error;
  }
};

export const updateVisit = async (visitId: string, updates: Partial<Omit<MyoCareVisit, 'id' | 'patient_id' | 'created_by' | 'created_at'>>): Promise<MyoCareVisit> => {
  const visit = await myopiaService.updateVisit(visitId, updates);
  if (!visit) {
    throw new Error('Failed to update visit');
  }
  return visit;
};

export const deleteVisit = async (visitId: string): Promise<void> => {
  await myopiaService.deleteVisit(visitId);
};

// 사용자 설정 관리
export const getUserSettings = async (userId?: string): Promise<UserSettings> => {
  const currentUserId = userId || (await getCurrentUser())?.id;
  if (!currentUserId) throw new Error('No current user');
  
  return await settingsService.getUserSettings(currentUserId);
};

export const updateUserSettings = async (updates: Partial<Omit<UserSettings, 'id' | 'user_id' | 'created_at'>>): Promise<UserSettings> => {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error('No current user');
  
  const currentSettings = await getUserSettings();
  const updatedSettings = {
    ...currentSettings,
    ...updates
  };
  
  return await settingsService.saveUserSettings(currentUser.id, updatedSettings);
};

// 데모 사용자 생성 (개발용)
export const createDemoUser = async (): Promise<User> => {
  // Clerk가 사용자 관리를 처리하므로 이 함수는 더 이상 사용되지 않음
  throw new Error('데모 사용자 생성은 Clerk를 통해서만 가능합니다.');
};

// 데이터 초기화 (개발용)
export const clearAllData = async (): Promise<void> => {
  // Supabase 데이터는 직접 삭제하지 않음
  console.warn('[Storage] clearAllData is deprecated for Supabase');
  
  // LocalStorage에서 레거시 데이터만 제거
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  
  // 사용자별 설정도 삭제
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith(STORAGE_KEYS.USER_SETTINGS)) {
      localStorage.removeItem(key);
    }
  });
};