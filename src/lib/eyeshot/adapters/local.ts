import { EyeShotDataAdapter } from '../data-adapter';
import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';
import { patientStorage } from '../patient-storage';
import { injectionStorage } from '../injection-storage';

/**
 * LocalStorage 기반 데이터 어댑터
 * 기존 storage 모듈들을 래핑하여 비동기 인터페이스 제공
 */
export class LocalStorageAdapter implements EyeShotDataAdapter {
  // 환자 관련 메서드
  async getPatients(userId: string): Promise<EyeShotPatient[]> {
    return Promise.resolve(patientStorage.getAll(userId));
  }

  async createPatient(
    userId: string,
    data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ): Promise<EyeShotPatient> {
    // patientStorage.create expects data with user_id
    const patientData = {
      ...data,
      user_id: userId
    };
    const patient = patientStorage.create(patientData);
    return Promise.resolve(patient);
  }

  async updatePatient(id: string, updates: Partial<EyeShotPatient>): Promise<EyeShotPatient | null> {
    const patient = patientStorage.update(id, updates);
    return Promise.resolve(patient);
  }

  async deletePatient(id: string): Promise<boolean> {
    const result = patientStorage.delete(id);
    return Promise.resolve(result);
  }

  // 주사 관련 메서드
  async getInjections(patientId: string): Promise<EyeShotInjection[]> {
    const injections = injectionStorage.getByPatientId(patientId);
    return Promise.resolve(injections);
  }

  async createInjection(
    data: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'>
  ): Promise<EyeShotInjection> {
    const injection = injectionStorage.create(data);
    return Promise.resolve(injection);
  }

  async updateInjection(id: string, updates: Partial<EyeShotInjection>): Promise<EyeShotInjection | null> {
    const injection = injectionStorage.update(id, updates);
    return Promise.resolve(injection);
  }

  async deleteInjection(id: string): Promise<boolean> {
    const result = injectionStorage.delete(id);
    return Promise.resolve(result);
  }

  // 벌크 작업
  async getInjectionsByUserId(userId: string): Promise<EyeShotInjection[]> {
    // 모든 환자의 주사 기록을 가져옴
    const patients = await this.getPatients(userId);
    const allInjections: EyeShotInjection[] = [];
    
    for (const patient of patients) {
      const injections = await this.getInjections(patient.id);
      allInjections.push(...injections);
    }
    
    return allInjections;
  }

  async deletePatientInjections(patientId: string): Promise<number> {
    const injections = await this.getInjections(patientId);
    let deletedCount = 0;
    
    for (const injection of injections) {
      const deleted = await this.deleteInjection(injection.id);
      if (deleted) deletedCount++;
    }
    
    return deletedCount;
  }
}
