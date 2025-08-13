// 환자 관리 Supabase 함수들
import { createClient } from '@/utils/supabase/client';
import { Patient } from '@/types/database';
import { dbPatientToPatient, patientToDBInsert } from '@/types/supabase-helpers';
import { getCurrentUser } from './users';

// 현재 사용자의 환자 목록 조회
export async function getPatients(userId?: string, patientType?: 'MYOCARE' | 'EXAM_RESULTS'): Promise<Patient[]> {
  console.log('[Supabase Patients] Getting patients');
  
  try {
    const supabase = createClient();
    
    // userId가 없으면 현재 사용자의 ID 사용
    let targetUserId = userId;
    if (!targetUserId) {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        console.log('[Supabase Patients] No user found');
        return [];
      }
      targetUserId = currentUser.id;
    }
    
    let query = supabase
      .from('patients')
      .select('*')
      .eq('user_id', targetUserId);
    
    // type 필터링이 요청된 경우 추가
    if (patientType) {
      query = query.eq('type', patientType);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
      
    if (error) {
      console.error('[Supabase Patients] Error fetching patients:', error);
      return [];
    }
    
    console.log('[Supabase Patients] Found patients:', data.length);
    return data.map(dbPatientToPatient);
  } catch (error) {
    console.error('[Supabase Patients] Unexpected error:', error);
    return [];
  }
}

// 환자 ID로 조회
export async function getPatientById(patientId: string): Promise<Patient | null> {
  console.log('[Supabase Patients] Getting patient by ID:', patientId);
  
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
      
    if (error) {
      console.error('[Supabase Patients] Error fetching patient:', error);
      return null;
    }
    
    return dbPatientToPatient(data);
  } catch (error) {
    console.error('[Supabase Patients] Unexpected error:', error);
    return null;
  }
}

// 환자 생성
export async function createPatient(
  patientData: Omit<Patient, 'id' | 'user_id' | 'created_at' | 'updated_at'> & {
    type?: 'MYOCARE' | 'EXAM_RESULTS';
    gender?: 'M' | 'F';
    phone?: string | null;
    guardian_name?: string | null;
    guardian_phone?: string | null;
  }
): Promise<Patient | null> {
  console.log('[Supabase Patients] Creating patient');
  
  try {
    const supabase = createClient();
    
    // 현재 사용자 확인
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.error('[Supabase Patients] No current user');
      return null;
    }
    
    const insertData = patientToDBInsert({
      ...patientData,
      user_id: currentUser.id,
    });
    
    const { data, error } = await supabase
      .from('patients')
      .insert(insertData)
      .select()
      .single();
      
    if (error) {
      console.error('[Supabase Patients] Error creating patient:', error);
      return null;
    }
    
    console.log('[Supabase Patients] Patient created successfully');
    return dbPatientToPatient(data);
  } catch (error) {
    console.error('[Supabase Patients] Unexpected error:', error);
    return null;
  }
}

// 환자 정보 업데이트
export async function updatePatient(
  patientId: string,
  updates: Partial<Omit<Patient, 'id' | 'user_id' | 'created_at'>>
): Promise<Patient | null> {
  console.log('[Supabase Patients] Updating patient:', patientId);
  
  try {
    const supabase = createClient();
    
    const updateData: any = {};
    if (updates.name !== undefined) updateData.patient_name = updates.name;
    if (updates.birth_date !== undefined) updateData.birth_date = updates.birth_date;
    if (updates.chart_number !== undefined) updateData.chart_number = updates.chart_number;
    
    const { data, error } = await supabase
      .from('patients')
      .update(updateData)
      .eq('id', patientId)
      .select()
      .single();
      
    if (error) {
      console.error('[Supabase Patients] Error updating patient:', error);
      return null;
    }
    
    console.log('[Supabase Patients] Patient updated successfully');
    return dbPatientToPatient(data);
  } catch (error) {
    console.error('[Supabase Patients] Unexpected error:', error);
    return null;
  }
}

// 환자 삭제
export async function deletePatient(patientId: string): Promise<boolean> {
  console.log('[Supabase Patients] Deleting patient:', patientId);
  
  try {
    const supabase = createClient();
    
    // 관련 데이터도 함께 삭제 (cascade 설정이 없는 경우)
    // 1. 먼저 관련 검사 기록 조회
    const { data: records } = await supabase
      .from('myopia_records')
      .select('id')
      .eq('patient_id', patientId);
      
    if (records && records.length > 0) {
      const recordIds = records.map(r => r.id);
      
      // 2. 관련 치료 정보 삭제
      await supabase
        .from('myopia_treatments')
        .delete()
        .in('exam_id', recordIds);
        
      // 3. 관련 눈 데이터 삭제
      await supabase
        .from('myopia_eye_data')
        .delete()
        .in('exam_id', recordIds);
        
      // 4. 검사 기록 삭제
      await supabase
        .from('myopia_records')
        .delete()
        .eq('patient_id', patientId);
    }
    
    // 5. 환자 삭제
    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', patientId);
      
    if (error) {
      console.error('[Supabase Patients] Error deleting patient:', error);
      return false;
    }
    
    console.log('[Supabase Patients] Patient deleted successfully');
    return true;
  } catch (error) {
    console.error('[Supabase Patients] Unexpected error:', error);
    return false;
  }
}