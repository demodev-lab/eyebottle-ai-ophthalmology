import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

/**
 * EyeShot 데이터 어댑터 인터페이스
 * LocalStorage와 Supabase 간 전환을 위한 추상화 레이어
 */
export interface EyeShotDataAdapter {
  // 환자 관련 메서드
  getPatients(userId: string): Promise<EyeShotPatient[]>;
  createPatient(
    userId: string,
    data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ): Promise<EyeShotPatient>;
  updatePatient(id: string, updates: Partial<EyeShotPatient>): Promise<EyeShotPatient | null>;
  deletePatient(id: string): Promise<boolean>;

  // 주사 관련 메서드
  getInjections(patientId: string): Promise<EyeShotInjection[]>;
  createInjection(
    data: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'>
  ): Promise<EyeShotInjection>;
  updateInjection(id: string, updates: Partial<EyeShotInjection>): Promise<EyeShotInjection | null>;
  deleteInjection(id: string): Promise<boolean>;

  // 벌크 작업
  getInjectionsByUserId(userId: string): Promise<EyeShotInjection[]>;
  deletePatientInjections(patientId: string): Promise<number>; // 삭제된 개수 반환
}

/**
 * 어댑터 팩토리 함수
 */
export type AdapterType = 'local' | 'supabase';

let currentAdapter: EyeShotDataAdapter | null = null;

export function setAdapter(adapter: EyeShotDataAdapter): void {
  currentAdapter = adapter;
}

export function getAdapter(): EyeShotDataAdapter {
  if (!currentAdapter) {
    throw new Error('Data adapter not initialized. Call setAdapter() first.');
  }
  return currentAdapter;
}

/**
 * 어댑터 초기화 헬퍼
 */
export async function initializeAdapter(type: AdapterType = 'local'): Promise<void> {
  if (type === 'local') {
    const { LocalStorageAdapter } = await import('./adapters/local');
    setAdapter(new LocalStorageAdapter());
  } else if (type === 'supabase') {
    const { SupabaseAdapter } = await import('./adapters/supabase');
    setAdapter(new SupabaseAdapter());
  } else {
    throw new Error(`Unknown adapter type: ${type}`);
  }
}

/**
 * 현재 어댑터 타입 확인
 */
export function getCurrentAdapterType(): AdapterType | null {
  if (!currentAdapter) return null;
  
  // 인스턴스 타입 체크
  if (currentAdapter.constructor.name === 'LocalStorageAdapter') {
    return 'local';
  } else if (currentAdapter.constructor.name === 'SupabaseAdapter') {
    return 'supabase';
  }
  
  return null;
}
