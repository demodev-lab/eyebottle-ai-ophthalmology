/**
 * 컨텍스트 기반 환자 관리 시스템
 * 
 * 근시케어차트와 검진결과 작성 기능이 같은 patients 테이블을 공유하지만,
 * 각 기능별로 독립적인 환자 목록을 제공하기 위한 레이어
 */

import { createClient } from '@/utils/supabase/client';
import { Patient, PatientContext, PatientWithStats } from '@/types/database';
import { dbPatientToPatient, patientToDBInsert } from '@/types/supabase-helpers';
import { getCurrentUser } from './users';

/**
 * 사용자 ID를 확인하고 반환하는 헬퍼 함수
 */
async function ensureUserId(userId?: string): Promise<string | null> {
  if (userId) return userId;
  
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log('[Patients Context] No user found');
    return null;
  }
  return currentUser.id;
}

/**
 * 검사 날짜 배열에서 마지막 날짜를 추출하는 헬퍼 함수
 */
function getLastExamDate(records: any[]): string | undefined {
  if (!Array.isArray(records) || records.length === 0) return undefined;
  
  return records
    .sort((a: any, b: any) => 
      new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
    )[0].exam_date;
}

/**
 * 컨텍스트별 환자 목록 조회
 * 
 * ⚠️ IMPORTANT: guardian_name 필드를 컨텍스트 마커로 사용
 * - 'MYOCARE_CTX' = MyoCare 전용 환자
 * - 'EXAM_CTX' = exam-results 전용 환자
 * - 기존 데이터 호환성을 위해 검사 기록 기반 필터링도 유지
 * 
 * @param context - 'myopia': 근시케어 환자, 'exam': 검진결과 환자, 'all': 모든 환자
 */
export async function getPatientsByContext(
  context: PatientContext = 'all',
  userId?: string
): Promise<PatientWithStats[]> {
  console.log(`[Patients Context] Getting patients by context: ${context}, userId param: ${userId}`);
  
  try {
    const supabase = createClient();
    
    // 사용자 ID 확인
    const targetUserId = await ensureUserId(userId);
    console.log(`[Patients Context] Resolved userId: ${targetUserId}`);
    if (!targetUserId) return [];
    
    let query;
    
    switch (context) {
      case 'myopia':
        // MyoCare 환자 조회: 모든 환자를 가져온 후 필터링
        // left join을 사용하여 검사 기록이 없는 환자도 포함
        query = supabase
          .from('patients')
          .select(`
            *,
            myopia_records (
              id,
              exam_date
            )
          `)
          .eq('user_id', targetUserId);
        break;
        
      case 'exam':
        // Exam-results 환자 조회: 모든 환자를 가져온 후 필터링
        // left join을 사용하여 검사 기록이 없는 환자도 포함
        query = supabase
          .from('patients')
          .select(`
            *,
            exam_common (
              id,
              exam_date,
              exam_type
            )
          `)
          .eq('user_id', targetUserId);
        break;
        
      case 'all':
      default:
        // 모든 환자 조회
        query = supabase
          .from('patients')
          .select(`
            *,
            myopia_records (
              id,
              exam_date
            ),
            exam_common (
              id,
              exam_date,
              exam_type
            )
          `)
          .eq('user_id', targetUserId);
        break;
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) {
      console.error(`[Patients Context] Error fetching patients:`, error);
      return [];
    }
    
    // guardian_name이 컨텍스트 마커인 경우 필터링
    const filteredData = data.filter((patient: any) => {
      if (context === 'myopia') {
        // MyoCare: 마커가 있거나 myopia_records가 있는 환자
        return patient.guardian_name === 'MYOCARE_CTX' || 
               (patient.myopia_records && patient.myopia_records.length > 0);
      } else if (context === 'exam') {
        // exam-results: 마커가 있거나 exam_common이 있는 환자
        return patient.guardian_name === 'EXAM_CTX' || 
               (patient.exam_common && patient.exam_common.length > 0);
      }
      return true; // 'all'의 경우 모두 포함
    });
    
    // 통계 정보 추가
    const patientsWithStats = filteredData.map((patient: any) => {
      const basePatient = dbPatientToPatient(patient);
      const myopiaRecords = patient.myopia_records || [];
      const examRecords = patient.exam_common || [];
      
      return {
        ...basePatient,
        myopia_exam_count: Array.isArray(myopiaRecords) ? myopiaRecords.length : 0,
        general_exam_count: Array.isArray(examRecords) ? examRecords.length : 0,
        last_myopia_exam: getLastExamDate(myopiaRecords),
        last_general_exam: getLastExamDate(examRecords),
      } as PatientWithStats;
    });
    
    console.log(`[Patients Context] Found ${patientsWithStats.length} patients for context: ${context}`);
    return patientsWithStats;
  } catch (error) {
    console.error('[Patients Context] Unexpected error:', error);
    return [];
  }
}

/**
 * 똑똑한 환자 찾기 또는 생성
 * 이름과 생년월일로 기존 환자를 찾고, 없으면 새로 생성
 * 컨텍스트별로 완전히 분리하여 관리
 */
export async function findOrCreatePatient(
  name: string,
  birthDate: string,
  context: 'myopia' | 'exam',
  additionalData?: {
    phone?: string;
    guardian_name?: string;
    guardian_phone?: string;
    chart_number?: string;
    gender?: 'M' | 'F';
  }
): Promise<Patient | null> {
  console.log(`[Patients Context] Finding or creating patient: ${name}, ${birthDate}, context: ${context}`);
  
  try {
    const supabase = createClient();
    
    // 현재 사용자 확인
    const userId = await ensureUserId();
    if (!userId) {
      console.error('[Patients Context] No current user');
      return null;
    }
    
    // 1. 먼저 같은 이름과 생년월일의 환자가 있는지 확인
    // 컨텍스트 기반으로 필터링
    let searchQuery = supabase
      .from('patients')
      .select('*')
      .eq('user_id', userId)
      .eq('patient_name', name)
      .eq('birth_date', birthDate);
    
    // context에 따라 검사 기록 존재 여부로 필터링
    if (context === 'myopia') {
      // MyoCare 환자: myopia_records가 있는 환자 찾기
      const { data: existingPatientsWithRecords, error: searchError } = await supabase
        .from('patients')
        .select(`
          *,
          myopia_records!inner (id)
        `)
        .eq('user_id', userId)
        .eq('patient_name', name)
        .eq('birth_date', birthDate);
      
      if (searchError) {
        console.error('[Patients Context] Error searching myopia patient:', searchError);
        return null;
      }
      
      if (existingPatientsWithRecords && existingPatientsWithRecords.length > 0) {
        console.log('[Patients Context] Found existing myopia patient');
        return dbPatientToPatient(existingPatientsWithRecords[0]);
      }
    } else if (context === 'exam') {
      // Exam-results 환자: exam_common이 있는 환자 찾기
      const { data: existingPatientsWithExams, error: searchError } = await supabase
        .from('patients')
        .select(`
          *,
          exam_common!inner (id)
        `)
        .eq('user_id', userId)
        .eq('patient_name', name)
        .eq('birth_date', birthDate);
      
      if (searchError) {
        console.error('[Patients Context] Error searching exam patient:', searchError);
        return null;
      }
      
      if (existingPatientsWithExams && existingPatientsWithExams.length > 0) {
        console.log('[Patients Context] Found existing exam patient');
        return dbPatientToPatient(existingPatientsWithExams[0]);
      }
    }
    
    // 3. 새 환자 생성
    console.log('[Patients Context] Creating new patient');
    
    const insertData = patientToDBInsert({
      name,
      birth_date: birthDate,
      user_id: userId,
      gender: additionalData?.gender || 'M',
      ...additionalData,
    });
    
    const { data: newPatient, error: insertError } = await supabase
      .from('patients')
      .insert(insertData)
      .select()
      .single();
    
    if (insertError) {
      console.error('[Patients Context] Error creating patient:', insertError);
      return null;
    }
    
    console.log('[Patients Context] Patient created successfully');
    return dbPatientToPatient(newPatient);
  } catch (error) {
    console.error('[Patients Context] Unexpected error:', error);
    return null;
  }
}

/**
 * 검진 기록 조회 (검진 컨텍스트 환자만)
 * exam_common 테이블을 조회하여 검진 컨텍스트에 속한 환자들의 기록만 반환
 */
export async function getRecentExamsWithContext(
  limit = 10,
  userId?: string
): Promise<any[]> {
  console.log('[Patients Context] Getting recent exams with context filter');
  
  try {
    const supabase = createClient();
    
    // 사용자 ID 확인
    const targetUserId = await ensureUserId(userId);
    if (!targetUserId) return [];
    
    // exam_common이 있는 환자의 검진 기록만 조회
    const { data, error } = await supabase
      .from('exam_common')
      .select(`
        *,
        patients!inner (
          patient_name,
          birth_date
        ),
        diabetic_retinopathy_exam (*),
        hypertension_retinopathy_exam (*),
        comprehensive_eye_exam (*)
      `)
      .eq('created_by', targetUserId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('[Patients Context] Error fetching recent exams:', error);
      return [];
    }
    
    console.log(`[Patients Context] Found ${data?.length || 0} recent exams`);
    return data || [];
  } catch (error) {
    console.error('[Patients Context] Unexpected error:', error);
    return [];
  }
}

/**
 * 환자의 검사 이력 요약 조회
 */
export async function getPatientExamSummary(patientId: string): Promise<{
  myopiaExams: number;
  generalExams: number;
  lastMyopiaDate?: string;
  lastGeneralDate?: string;
  examTypes: string[];
} | null> {
  console.log(`[Patients Context] Getting exam summary for patient: ${patientId}`);
  
  try {
    const supabase = createClient();
    
    // 근시 검사 이력
    const { data: myopiaData, error: myopiaError } = await supabase
      .from('myopia_records')
      .select('exam_date')
      .eq('patient_id', patientId)
      .order('exam_date', { ascending: false });
    
    if (myopiaError) {
      console.error('[Patients Context] Error fetching myopia records:', myopiaError);
    }
    
    // 일반 검진 이력
    const { data: examData, error: examError } = await supabase
      .from('exam_common')
      .select('exam_date, exam_type')
      .eq('patient_id', patientId)
      .order('exam_date', { ascending: false });
    
    if (examError) {
      console.error('[Patients Context] Error fetching exam records:', examError);
    }
    
    const examTypes = examData ? [...new Set(examData.map(e => e.exam_type))] : [];
    
    return {
      myopiaExams: myopiaData?.length || 0,
      generalExams: examData?.length || 0,
      lastMyopiaDate: myopiaData?.[0]?.exam_date,
      lastGeneralDate: examData?.[0]?.exam_date,
      examTypes,
    };
  } catch (error) {
    console.error('[Patients Context] Unexpected error:', error);
    return null;
  }
}