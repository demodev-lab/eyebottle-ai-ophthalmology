// 근시 검사 기록 관련 Supabase 함수들
import { createClient } from '@/utils/supabase/client';
import { MyoCareVisit } from '@/types/database';
import { 
  // DBMyopiaRecord, 
  DBMyopiaEyeData, 
  DBMyopiaTreatment,
  dbRecordsToMyoCareVisit,
  myoCareVisitToDBInserts
} from '@/types/supabase-helpers';
import { getCurrentUser } from './users';
import { getPatients } from './patients';
import { calculateSE } from '@/lib/calculations';

// 환자의 검사 기록 조회
export async function getVisits(patientId?: string): Promise<MyoCareVisit[]> {
  console.log('[Supabase Myopia] Getting visits', patientId ? `for patient: ${patientId}` : 'for all patients');
  
  try {
    const supabase = createClient();
    
    // patientId가 주어진 경우
    if (patientId) {
      // 검사 기록 조회
      const { data: records, error: recordsError } = await supabase
        .from('myopia_records')
        .select('*')
        .eq('patient_id', patientId)
        .order('exam_date', { ascending: false });
        
      if (recordsError) {
        console.error('[Supabase Myopia] Error fetching records:', recordsError);
        return [];
      }
      
      if (!records || records.length === 0) {
        return [];
      }
      
      // 각 검사 기록에 대한 상세 데이터 조회
      const visits: MyoCareVisit[] = [];
      
      for (const record of records) {
        // 눈 데이터 조회
        const { data: eyeData } = await supabase
          .from('myopia_eye_data')
          .select('*')
          .eq('exam_id', record.id);
          
        // 치료 정보 조회
        const { data: treatments } = await supabase
          .from('myopia_treatments')
          .select('*')
          .eq('exam_id', record.id);
          
        const visit = dbRecordsToMyoCareVisit(
          record,
          eyeData || [],
          treatments?.[0]
        );
        
        visits.push(visit);
      }
      
      return visits;
    } else {
      // 모든 환자의 검사 기록 조회 (현재 사용자의 환자들만)
      const patients = await getPatients();
      const patientIds = patients.map(p => p.id);
      
      if (patientIds.length === 0) {
        return [];
      }
      
      // 검사 기록 조회
      const { data: records, error: recordsError } = await supabase
        .from('myopia_records')
        .select('*')
        .in('patient_id', patientIds)
        .order('exam_date', { ascending: false });
        
      if (recordsError) {
        console.error('[Supabase Myopia] Error fetching records:', recordsError);
        return [];
      }
      
      if (!records || records.length === 0) {
        return [];
      }
      
      // 모든 관련 데이터를 한 번에 조회
      const recordIds = records.map(r => r.id);
      
      const { data: allEyeData } = await supabase
        .from('myopia_eye_data')
        .select('*')
        .in('exam_id', recordIds);
        
      const { data: allTreatments } = await supabase
        .from('myopia_treatments')
        .select('*')
        .in('exam_id', recordIds);
        
      // 데이터 매핑
      const visits: MyoCareVisit[] = records.map(record => {
        const eyeData = allEyeData?.filter(e => e.exam_id === record.id) || [];
        const treatment = allTreatments?.find(t => t.exam_id === record.id);
        
        return dbRecordsToMyoCareVisit(record, eyeData, treatment);
      });
      
      return visits;
    }
  } catch (error) {
    console.error('[Supabase Myopia] Unexpected error:', error);
    return [];
  }
}

// 최신 검사 기록 조회
export async function getLatestVisit(patientId: string): Promise<MyoCareVisit | null> {
  console.log('[Supabase Myopia] Getting latest visit for patient:', patientId);
  
  const visits = await getVisits(patientId);
  return visits.length > 0 ? visits[0] : null;
}

// 검사 기록 생성
export async function createVisit(
  visitData: Omit<MyoCareVisit, 'id' | 'created_by' | 'created_at' | 'updated_at' | 'od_se' | 'os_se'>
): Promise<MyoCareVisit | null> {
  console.log('[Supabase Myopia] Creating visit');
  
  try {
    const supabase = createClient();
    
    // 현재 사용자 확인
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.error('[Supabase Myopia] No current user');
      return null;
    }
    
    // SE 값 계산
    const od_se = calculateSE(visitData.od_sphere, visitData.od_cylinder);
    const os_se = calculateSE(visitData.os_sphere, visitData.os_cylinder);
    
    // 데이터 준비
    const dataWithSE = {
      ...visitData,
      od_se,
      os_se,
      created_by: currentUser.id
    };
    
    const inserts = myoCareVisitToDBInserts(dataWithSE);
    
    // 트랜잭션으로 처리
    // 1. 검사 기록 생성
    const { data: record, error: recordError } = await supabase
      .from('myopia_records')
      .insert(inserts.record)
      .select()
      .single();
      
    if (recordError || !record) {
      console.error('[Supabase Myopia] Error creating record:', recordError);
      return null;
    }
    
    // 2. 눈 데이터 생성
    const eyeDataToInsert = [];
    if (inserts.odData) {
      eyeDataToInsert.push({ ...inserts.odData, exam_id: record.id });
    }
    if (inserts.osData) {
      eyeDataToInsert.push({ ...inserts.osData, exam_id: record.id });
    }
    
    let eyeData: DBMyopiaEyeData[] = [];
    if (eyeDataToInsert.length > 0) {
      const { data, error } = await supabase
        .from('myopia_eye_data')
        .insert(eyeDataToInsert)
        .select();
        
      if (error) {
        console.error('[Supabase Myopia] Error creating eye data:', error);
        // 롤백을 위해 생성된 record 삭제
        await supabase.from('myopia_records').delete().eq('id', record.id);
        return null;
      }
      
      eyeData = data || [];
    }
    
    // 3. 치료 정보 생성
    let treatment: DBMyopiaTreatment | undefined;
    if (inserts.treatment) {
      const { data, error } = await supabase
        .from('myopia_treatments')
        .insert({ ...inserts.treatment, exam_id: record.id })
        .select()
        .single();
        
      if (error) {
        console.error('[Supabase Myopia] Error creating treatment:', error);
        // 롤백
        await supabase.from('myopia_eye_data').delete().eq('exam_id', record.id);
        await supabase.from('myopia_records').delete().eq('id', record.id);
        return null;
      }
      
      treatment = data;
    }
    
    console.log('[Supabase Myopia] Visit created successfully');
    return dbRecordsToMyoCareVisit(record, eyeData, treatment);
  } catch (error) {
    console.error('[Supabase Myopia] Unexpected error:', error);
    return null;
  }
}

// 검사 기록 업데이트
export async function updateVisit(
  visitId: string,
  updates: Partial<Omit<MyoCareVisit, 'id' | 'patient_id' | 'created_by' | 'created_at'>>
): Promise<MyoCareVisit | null> {
  console.log('[Supabase Myopia] Updating visit:', visitId);
  
  try {
    const supabase = createClient();
    
    // 기존 데이터 조회
    const { data: record } = await supabase
      .from('myopia_records')
      .select('*')
      .eq('id', visitId)
      .single();
      
    if (!record) {
      console.error('[Supabase Myopia] Record not found');
      return null;
    }
    
    // 검사 기록 업데이트
    if (updates.visit_date) {
      await supabase
        .from('myopia_records')
        .update({ exam_date: updates.visit_date })
        .eq('id', visitId);
    }
    
    // 눈 데이터 업데이트
    if (updates.od_sphere !== undefined || updates.od_cylinder !== undefined || updates.od_axial_length !== undefined) {
      const od_se = calculateSE(updates.od_sphere, updates.od_cylinder);
      
      const { data: existingOD } = await supabase
        .from('myopia_eye_data')
        .select('id')
        .eq('exam_id', visitId)
        .eq('eye_type', 'OD')
        .single();
        
      const odData = {
        sphere: updates.od_sphere ?? null,
        cylinder: updates.od_cylinder ?? null,
        se: od_se ?? null,
        axial_length: updates.od_axial_length ?? null,
      };
      
      if (existingOD) {
        await supabase
          .from('myopia_eye_data')
          .update(odData)
          .eq('id', existingOD.id);
      } else {
        await supabase
          .from('myopia_eye_data')
          .insert({ ...odData, exam_id: visitId, eye_type: 'OD' });
      }
    }
    
    if (updates.os_sphere !== undefined || updates.os_cylinder !== undefined || updates.os_axial_length !== undefined) {
      const os_se = calculateSE(updates.os_sphere, updates.os_cylinder);
      
      const { data: existingOS } = await supabase
        .from('myopia_eye_data')
        .select('id')
        .eq('exam_id', visitId)
        .eq('eye_type', 'OS')
        .single();
        
      const osData = {
        sphere: updates.os_sphere ?? null,
        cylinder: updates.os_cylinder ?? null,
        se: os_se ?? null,
        axial_length: updates.os_axial_length ?? null,
      };
      
      if (existingOS) {
        await supabase
          .from('myopia_eye_data')
          .update(osData)
          .eq('id', existingOS.id);
      } else {
        await supabase
          .from('myopia_eye_data')
          .insert({ ...osData, exam_id: visitId, eye_type: 'OS' });
      }
    }
    
    // 치료 정보 업데이트
    if (updates.treatment_method !== undefined || updates.new_prescription !== undefined || updates.notes !== undefined) {
      const { data: existingTreatment } = await supabase
        .from('myopia_treatments')
        .select('id')
        .eq('exam_id', visitId)
        .single();
        
      const treatmentData = {
        treatment_method: updates.treatment_method,
        new_prescription: updates.new_prescription || false,
        notes: updates.notes || null,
      };
      
      if (existingTreatment) {
        await supabase
          .from('myopia_treatments')
          .update(treatmentData)
          .eq('id', existingTreatment.id);
      } else if (updates.treatment_method) {
        await supabase
          .from('myopia_treatments')
          .insert({ ...treatmentData, exam_id: visitId });
      }
    }
    
    // 업데이트된 데이터 조회
    return await getVisitById(visitId);
  } catch (error) {
    console.error('[Supabase Myopia] Unexpected error:', error);
    return null;
  }
}

// 검사 기록 ID로 조회 (내부 헬퍼 함수)
async function getVisitById(visitId: string): Promise<MyoCareVisit | null> {
  const supabase = createClient();
  
  const { data: record } = await supabase
    .from('myopia_records')
    .select('*')
    .eq('id', visitId)
    .single();
    
  if (!record) return null;
  
  const { data: eyeData } = await supabase
    .from('myopia_eye_data')
    .select('*')
    .eq('exam_id', visitId);
    
  const { data: treatments } = await supabase
    .from('myopia_treatments')
    .select('*')
    .eq('exam_id', visitId);
    
  return dbRecordsToMyoCareVisit(record, eyeData || [], treatments?.[0]);
}

// 검사 기록 삭제
export async function deleteVisit(visitId: string): Promise<boolean> {
  console.log('[Supabase Myopia] Deleting visit:', visitId);
  
  try {
    const supabase = createClient();
    
    // 관련 데이터 먼저 삭제
    await supabase.from('myopia_treatments').delete().eq('exam_id', visitId);
    await supabase.from('myopia_eye_data').delete().eq('exam_id', visitId);
    
    // 검사 기록 삭제
    const { error } = await supabase
      .from('myopia_records')
      .delete()
      .eq('id', visitId);
      
    if (error) {
      console.error('[Supabase Myopia] Error deleting visit:', error);
      return false;
    }
    
    console.log('[Supabase Myopia] Visit deleted successfully');
    return true;
  } catch (error) {
    console.error('[Supabase Myopia] Unexpected error:', error);
    return false;
  }
}