import { EyeShotDataAdapter } from '../data-adapter';
import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

/**
 * Supabase 기반 데이터 어댑터 (스텁)
 * 실제 Supabase 구현을 위한 템플릿
 */
export class SupabaseAdapter implements EyeShotDataAdapter {
  // TODO: Supabase 클라이언트 초기화
  // private supabase = createClient(...)

  // 환자 관련 메서드
  async getPatients(_userId: string): Promise<EyeShotPatient[]> {
    // TODO: Supabase 쿼리 구현
    // const { data, error } = await supabase
    //   .from('eyeshot_patients')
    //   .select('*')
    //   .eq('user_id', userId)
    //   .order('created_at', { ascending: false });
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async createPatient(
    _userId: string,
    _data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ): Promise<EyeShotPatient> {
    // TODO: Supabase insert 구현
    // const { data: patient, error } = await supabase
    //   .from('eyeshot_patients')
    //   .insert({ ...data, user_id: userId })
    //   .select()
    //   .single();
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async updatePatient(_id: string, _updates: Partial<EyeShotPatient>): Promise<EyeShotPatient | null> {
    // TODO: Supabase update 구현
    // const { data, error } = await supabase
    //   .from('eyeshot_patients')
    //   .update({ ...updates, updated_at: new Date().toISOString() })
    //   .eq('id', id)
    //   .select()
    //   .single();
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async deletePatient(_id: string): Promise<boolean> {
    // TODO: Supabase delete 구현
    // const { error } = await supabase
    //   .from('eyeshot_patients')
    //   .delete()
    //   .eq('id', id);
    
    throw new Error('Supabase adapter not implemented yet');
  }

  // 주사 관련 메서드
  async getInjections(_patientId: string): Promise<EyeShotInjection[]> {
    // TODO: Supabase 쿼리 구현
    // const { data, error } = await supabase
    //   .from('eyeshot_injections')
    //   .select('*')
    //   .eq('patient_id', patientId)
    //   .order('injection_date', { ascending: false });
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async createInjection(
    _data: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'>
  ): Promise<EyeShotInjection> {
    // TODO: Supabase insert 구현
    // 1. 회차 계산
    // 2. 간격 계산
    // 3. Insert
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async updateInjection(_id: string, _updates: Partial<EyeShotInjection>): Promise<EyeShotInjection | null> {
    // TODO: Supabase update 구현
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async deleteInjection(_id: string): Promise<boolean> {
    // TODO: Supabase delete 구현
    // 1. Delete injection
    // 2. Recalculate dose numbers for remaining injections
    
    throw new Error('Supabase adapter not implemented yet');
  }

  // 벌크 작업
  async getInjectionsByUserId(_userId: string): Promise<EyeShotInjection[]> {
    // TODO: Join 쿼리 구현
    // const { data, error } = await supabase
    //   .from('eyeshot_injections')
    //   .select('*, patient:eyeshot_patients!inner(*)')
    //   .eq('patient.user_id', userId)
    //   .order('injection_date', { ascending: false });
    
    throw new Error('Supabase adapter not implemented yet');
  }

  async deletePatientInjections(_patientId: string): Promise<number> {
    // TODO: Bulk delete 구현
    // const { data, error } = await supabase
    //   .from('eyeshot_injections')
    //   .delete()
    //   .eq('patient_id', patientId)
    //   .select();
    
    throw new Error('Supabase adapter not implemented yet');
  }

  // 헬퍼 메서드
  private async calculateDoseNumber(_patientId: string, _eye: 'OD' | 'OS', _drug: string): Promise<number> {
    // TODO: 회차 계산 로직
    return 1;
  }

  private async calculateInterval(_patientId: string, _eye: 'OD' | 'OS', _injectionDate: string): Promise<number | undefined> {
    // TODO: 간격 계산 로직
    return undefined;
  }
}
