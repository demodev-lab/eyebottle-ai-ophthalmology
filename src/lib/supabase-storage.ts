/**
 * Supabase 데이터베이스 연동을 위한 Storage 레이어
 * LocalStorage 기반 함수들을 Supabase 쿼리로 전환
 */

import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/supabase';

type Tables = Database['public']['Tables'];

// Helper function to ensure user exists in database and get UUID
async function ensureUserExists(clerkUserId: string, clerkUser: any): Promise<string> {
  const supabase = createClient();
  
  console.log('[ensureUserExists] Checking for existing user with clerk_user_id:', clerkUserId);
  
  // clerk_user_id로 user 조회
  const { data: existingUser, error: selectError } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .single();
    
  if (existingUser && !selectError) {
    console.log('[ensureUserExists] Found existing user with UUID:', existingUser.id);
    return existingUser.id;
  }
  
  // user가 없으면 생성
  console.log('[ensureUserExists] Creating new user record');
  const { data: newUser, error: insertError } = await supabase
    .from('users')
    .insert({
      clerk_user_id: clerkUserId,
      email: clerkUser.primaryEmailAddress?.emailAddress || '',
      user_name: clerkUser.fullName || clerkUser.firstName || clerkUser.username || 'User',
      is_approved: false
    })
    .select('id')
    .single();
    
  if (insertError) {
    console.error('[ensureUserExists] Error creating user:', insertError);
    throw insertError;
  }
  
  console.log('[ensureUserExists] Created new user with UUID:', newUser.id);
  return newUser.id;
}

// Helper function to get current user ID
// 임시: Clerk user를 users 테이블에 등록하고 UUID 반환
async function getCurrentUserId(): Promise<string | null> {
  // Next.js 서버 환경에서는 실행하지 않음
  if (typeof window === 'undefined') {
    console.log('[getCurrentUserId] Running in server environment, returning null');
    return null;
  }
  
  // Clerk의 user 정보 가져오기 - window.Clerk는 Clerk SDK가 로드되면 사용 가능
  const clerkUser = (window as any).Clerk?.user;
  
  if (!clerkUser || !clerkUser.id) {
    console.log('[getCurrentUserId] No Clerk user found');
    return null;
  }
  
  try {
    // Clerk user를 DB에 등록하고 UUID 가져오기
    const uuid = await ensureUserExists(clerkUser.id, clerkUser);
    console.log('[getCurrentUserId] Returning UUID:', uuid);
    return uuid;
  } catch (error) {
    console.error('[getCurrentUserId] Error ensuring user exists:', error);
    return null;
  }
}

// ============= User & Profile Functions =============

export async function saveUserProfile(profile: {
  doctor_name: string;
  hospital_name: string;
  hospital_address: string;
  hospital_phone: string;
  license_number: string;
  logo_url?: string;
}) {
  console.log('[Supabase Storage] Saving user profile');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .upsert({
      user_id: userId,
      ...profile,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving profile:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Profile saved:', data);
  // console.groupEnd();
  return data;
}

export async function getUserProfile() {
  console.log('[Supabase Storage] Getting user profile');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return null;
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    console.error('Error getting profile:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Profile retrieved:', data);
  // console.groupEnd();
  return data;
}

// ============= Patient Functions =============

export async function getPatients() {
  console.log('[Supabase Storage] Getting patients');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return [];
  }

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error getting patients:', error);
    // console.groupEnd();
    throw error;
  }

  console.log(`Retrieved ${data?.length || 0} patients`);
  // console.groupEnd();
  return data || [];
}

export async function getPatientById(patientId: string) {
  console.log('[Supabase Storage] Getting patient by ID');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return null;
  }

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('user_id', userId)
    .eq('id', patientId)
    .single();

  if (error) {
    console.error('Error getting patient:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Patient retrieved:', data);
  // console.groupEnd();
  return data;
}

export async function savePatient(patient: {
  patient_name: string;
  birth_date: string;
  chart_number?: string;
  gender: 'M' | 'F';
  phone?: string;
  guardian_name?: string;
  guardian_phone?: string;
}) {
  console.log('[Supabase Storage] Saving patient');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  const { data, error } = await supabase
    .from('patients')
    .insert({
      user_id: userId,
      ...patient,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving patient:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Patient saved:', data);
  // console.groupEnd();
  return data;
}

export async function updatePatient(
  patientId: string,
  updates: Partial<Tables['patients']['Update']>
) {
  console.log('[Supabase Storage] Updating patient');
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('patients')
    .update(updates)
    .eq('id', patientId)
    .select()
    .single();

  if (error) {
    console.error('Error updating patient:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Patient updated:', data);
  // console.groupEnd();
  return data;
}

export async function deletePatient(patientId: string) {
  console.log('[Supabase Storage] Deleting patient');
  const supabase = createClient();
  
  const { error } = await supabase
    .from('patients')
    .delete()
    .eq('id', patientId);

  if (error) {
    console.error('Error deleting patient:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Patient deleted successfully');
  // console.groupEnd();
}

// ============= MyoCare (Myopia) Functions =============

export async function getMyopiaRecords(patientId: string) {
  console.log('[Supabase Storage] Getting myopia records');
  const supabase = createClient();
  
  // 메인 레코드와 관련 데이터를 함께 가져오기
  const { data, error } = await supabase
    .from('myopia_records')
    .select(`
      *,
      myopia_eye_data (*),
      myopia_treatments (*)
    `)
    .eq('patient_id', patientId)
    .order('exam_date', { ascending: false });

  if (error) {
    console.error('Error getting myopia records:', error);
    // console.groupEnd();
    throw error;
  }

  console.log(`Retrieved ${data?.length || 0} myopia records`);
  // console.groupEnd();
  return data || [];
}

export async function saveMyopiaRecord(record: {
  patient_id: string;
  exam_date: string;
  od_data?: {
    sphere?: number;
    cylinder?: number;
    se?: number;
    axial_length?: number;
  };
  os_data?: {
    sphere?: number;
    cylinder?: number;
    se?: number;
    axial_length?: number;
  };
  treatment?: {
    treatment_method: string;
    new_prescription?: boolean;
    prescription_details?: string;
    notes?: string;
  };
}) {
  console.log('[Supabase Storage] Saving myopia record');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  // 트랜잭션처럼 처리하기 위해 순차적으로 실행
  try {
    // 1. 메인 레코드 생성
    const { data: mainRecord, error: mainError } = await supabase
      .from('myopia_records')
      .insert({
        patient_id: record.patient_id,
        created_by: userId,
        exam_date: record.exam_date,
      })
      .select()
      .single();

    if (mainError) throw mainError;

    // 2. 눈 데이터 저장
    const eyeDataPromises = [];
    
    if (record.od_data) {
      eyeDataPromises.push(
        supabase.from('myopia_eye_data').insert({
          exam_id: mainRecord.id,
          eye_type: 'OD' as const,
          ...record.od_data,
        })
      );
    }
    
    if (record.os_data) {
      eyeDataPromises.push(
        supabase.from('myopia_eye_data').insert({
          exam_id: mainRecord.id,
          eye_type: 'OS' as const,
          ...record.os_data,
        })
      );
    }

    await Promise.all(eyeDataPromises);

    // 3. 치료 정보 저장
    if (record.treatment) {
      await supabase.from('myopia_treatments').insert({
        exam_id: mainRecord.id,
        ...record.treatment,
      });
    }

    console.log('Myopia record saved successfully');
    // console.groupEnd();
    return mainRecord;
  } catch (error) {
    console.error('Error saving myopia record:', error);
    // console.groupEnd();
    throw error;
  }
}

export async function updateMyopiaRecord(recordId: string, updates: {
  exam_date?: string;
  od_data?: {
    sphere?: number;
    cylinder?: number;
    axial_length?: number;
  };
  os_data?: {
    sphere?: number;
    cylinder?: number;
    axial_length?: number;
  };
  treatment?: {
    new_prescription?: boolean;
    treatment_method?: string;
  };
}) {
  console.log('[Supabase Storage] Updating myopia record');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  try {
    // Update main record if exam_date is provided
    if (updates.exam_date) {
      const { error: recordError } = await supabase
        .from('myopia_records')
        .update({ exam_date: updates.exam_date })
        .eq('id', recordId);
      
      if (recordError) throw recordError;
    }

    // Update eye data if provided
    if (updates.od_data || updates.os_data) {
      // Get existing eye data
      const { data: eyeData, error: eyeDataError } = await supabase
        .from('myopia_eye_data')
        .select('*')
        .eq('exam_id', recordId);
      
      if (eyeDataError) throw eyeDataError;

      // Update OD data
      if (updates.od_data && eyeData) {
        const odRecord = eyeData.find(e => e.eye_type === 'OD');
        if (odRecord) {
          const se = updates.od_data.sphere !== undefined && updates.od_data.cylinder !== undefined
            ? updates.od_data.sphere + (updates.od_data.cylinder / 2)
            : odRecord.se;
          
          const { error: odError } = await supabase
            .from('myopia_eye_data')
            .update({
              ...updates.od_data,
              se
            })
            .eq('id', odRecord.id);
          
          if (odError) throw odError;
        }
      }

      // Update OS data
      if (updates.os_data && eyeData) {
        const osRecord = eyeData.find(e => e.eye_type === 'OS');
        if (osRecord) {
          const se = updates.os_data.sphere !== undefined && updates.os_data.cylinder !== undefined
            ? updates.os_data.sphere + (updates.os_data.cylinder / 2)
            : osRecord.se;
          
          const { error: osError } = await supabase
            .from('myopia_eye_data')
            .update({
              ...updates.os_data,
              se
            })
            .eq('id', osRecord.id);
          
          if (osError) throw osError;
        }
      }
    }

    // Update treatment if provided
    if (updates.treatment) {
      const { data: treatments, error: treatmentError } = await supabase
        .from('myopia_treatments')
        .select('*')
        .eq('exam_id', recordId);
      
      if (treatmentError) throw treatmentError;

      if (treatments && treatments.length > 0) {
        const { error: updateError } = await supabase
          .from('myopia_treatments')
          .update(updates.treatment)
          .eq('id', treatments[0].id);
        
        if (updateError) throw updateError;
      }
    }

    console.log('Myopia record updated successfully');
    // console.groupEnd();
  } catch (error) {
    console.error('Error updating myopia record:', error);
    // console.groupEnd();
    throw error;
  }
}

export async function deleteMyopiaRecord(recordId: string) {
  console.log('[Supabase Storage] Deleting myopia record');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  try {
    // Delete will cascade to related tables due to foreign key constraints
    const { error } = await supabase
      .from('myopia_records')
      .delete()
      .eq('id', recordId)
      .eq('user_id', userId);

    if (error) throw error;

    console.log('Myopia record deleted successfully');
    // console.groupEnd();
  } catch (error) {
    console.error('Error deleting myopia record:', error);
    // console.groupEnd();
    throw error;
  }
}

// ============= Settings Functions =============

export async function getMyopiaThresholdSettings() {
  console.log('[Supabase Storage] Getting threshold settings');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('[getMyopiaThresholdSettings] No user ID found');
    return null;
  }
  
  console.log('[getMyopiaThresholdSettings] Querying with user_id:', userId);

  const { data, error } = await supabase
    .from('myopia_threshold_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('[getMyopiaThresholdSettings] Supabase error:');
    console.error('  - Code:', error.code);
    console.error('  - Message:', error.message);
    console.error('  - Details:', error.details);
    console.error('  - Hint:', error.hint);
    console.error('  - User ID:', userId);
    console.error('  - Full error:', error);
    
    if (error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error;
    }
    
    // 데이터가 없는 경우 null 반환
    return null;
  }

  console.log('[getMyopiaThresholdSettings] Retrieved settings:', data);
  return data;
}

export async function saveMyopiaThresholdSettings(settings: {
  se_yellow_threshold?: number;
  se_red_threshold?: number;
  al_yellow_threshold?: number;
  al_red_threshold?: number;
}) {
  console.log('[Supabase Storage] Saving threshold settings');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  const { data, error } = await supabase
    .from('myopia_threshold_settings')
    .upsert({
      user_id: userId,
      ...settings,
    }, { 
      onConflict: 'user_id' 
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving threshold settings:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Threshold settings saved:', data);
  // console.groupEnd();
  return data;
}

export async function getEMRSettings() {
  console.log('[Supabase Storage] Getting EMR settings');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return null;
  }

  const { data, error } = await supabase
    .from('emr_template_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error getting EMR settings:', error);
    // console.groupEnd();
    // Return default settings instead of throwing error
    return {
      template_variables: ['[치료방법]', '[구면상당치]', '[안축장]', '[SE 진행속도]', '[AL 진행속도]', '[안경처방]', '[사용자 경과 문구]'],
      custom_comment: '4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료'
    };
  }

  console.log('EMR settings:', data);
  // console.groupEnd();
  return data;
}

export async function saveEMRSettings(settings: {
  template_variables?: string[];
  template?: string;
  custom_comment?: string;
}) {
  console.log('[Supabase Storage] Saving EMR settings');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  // template 필드는 제외하고 저장 (테이블에 해당 컬럼이 없음)
  const { template, ...dataToSave } = settings;
  
  const { data, error } = await supabase
    .from('emr_template_settings')
    .upsert({
      user_id: userId,
      ...dataToSave,
    }, { 
      onConflict: 'user_id' 
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving EMR settings:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('EMR settings saved:', data);
  // console.groupEnd();
  return data;
}

// ============= Exam Results Functions =============

export async function getExamResults(patientId?: string) {
  console.log('[Supabase Storage] Getting exam results');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return [];
  }

  let query = supabase
    .from('exam_common')
    .select(`
      *,
      patients!inner (patient_name, birth_date),
      diabetic_retinopathy_exam (*),
      hypertension_retinopathy_exam (*),
      comprehensive_eye_exam (*)
    `)
    .eq('created_by', userId);

  if (patientId) {
    query = query.eq('patient_id', patientId);
  }

  const { data, error } = await query.order('exam_date', { ascending: false });

  if (error) {
    console.error('Error getting exam results:', error);
    // console.groupEnd();
    throw error;
  }

  console.log(`Retrieved ${data?.length || 0} exam results`);
  // console.groupEnd();
  return data || [];
}

export async function saveExamResult(exam: {
  patient_id: string;
  exam_date: string;
  exam_type: 'diabetes' | 'hypertension' | 'comprehensive';
  common_data: {
    od_visual_acuity?: string;
    od_corrected_visual?: string;
    os_visual_acuity?: string;
    os_corrected_visual?: string;
    od_iop?: number;
    os_iop?: number;
    comment?: string;
    recommendation?: string;
  };
  specific_data: any; // 검사 타입별 특화 데이터
}) {
  console.log('[Supabase Storage] Saving exam result');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  try {
    // 1. 공통 검진 데이터 저장
    const { data: commonData, error: commonError } = await supabase
      .from('exam_common')
      .insert({
        patient_id: exam.patient_id,
        created_by: userId,
        exam_date: exam.exam_date,
        exam_type: exam.exam_type,
        ...exam.common_data,
        status: 'draft',
      })
      .select()
      .single();

    if (commonError) throw commonError;

    // 2. 검사 타입별 특화 데이터 저장
    switch (exam.exam_type) {
      case 'diabetes':
        const { error: diabetesError } = await supabase
          .from('diabetic_retinopathy_exam')
          .insert({
            exam_common_id: commonData.id,
            ...exam.specific_data,
          });
        if (diabetesError) throw diabetesError;
        break;
        
      case 'hypertension':
        const { error: hypertensionError } = await supabase
          .from('hypertension_retinopathy_exam')
          .insert({
            exam_common_id: commonData.id,
            ...exam.specific_data,
          });
        if (hypertensionError) throw hypertensionError;
        break;
        
      case 'comprehensive':
        const { error: comprehensiveError } = await supabase
          .from('comprehensive_eye_exam')
          .insert({
            exam_common_id: commonData.id,
            ...exam.specific_data,
          });
        if (comprehensiveError) throw comprehensiveError;
        break;
    }

    console.log('Exam result saved successfully');
    // console.groupEnd();
    return commonData;
  } catch (error) {
    console.error('Error saving exam result:', error);
    // console.groupEnd();
    throw error;
  }
}

export async function getRecentExams(limit = 10) {
  console.log('[Supabase Storage] Getting recent exams');
  const supabase = createClient();
  const userId = await getCurrentUserId();
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    return [];
  }

  const { data, error } = await supabase
    .from('exam_common')
    .select(`
      *,
      patients!inner (patient_name, birth_date)
    `)
    .eq('created_by', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error getting recent exams:', error);
    // console.groupEnd();
    throw error;
  }

  console.log(`Retrieved ${data?.length || 0} recent exams`);
  // console.groupEnd();
  return data || [];
}

export async function deleteExamResult(examId: string) {
  console.log('[Supabase Storage] Deleting exam result');
  const supabase = createClient();
  
  // 외래키 제약 때문에 exam_common을 삭제하면 관련 데이터도 자동 삭제됨 (CASCADE)
  const { error } = await supabase
    .from('exam_common')
    .delete()
    .eq('id', examId);

  if (error) {
    console.error('Error deleting exam result:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Exam result deleted successfully');
  // console.groupEnd();
}

export async function getExamResultById(examId: string) {
  console.log('[Supabase Storage] Getting exam result by ID');
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('exam_common')
    .select(`
      *,
      patients!inner (patient_name, birth_date),
      diabetic_retinopathy_exam (*),
      hypertension_retinopathy_exam (*),
      comprehensive_eye_exam (*)
    `)
    .eq('id', examId)
    .single();

  if (error) {
    console.error('Error getting exam result:', error);
    // console.groupEnd();
    throw error;
  }

  console.log('Exam result retrieved:', data);
  // console.groupEnd();
  return data;
}