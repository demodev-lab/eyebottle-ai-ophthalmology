/**
 * Supabase 데이터베이스 연동을 위한 Storage 레이어
 * LocalStorage 기반 함수들을 Supabase 쿼리로 전환
 */

import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/supabase';
import { DEFAULT_SETTINGS } from '@/types/database';
import { ensureUserAndGetId, getCurrentUserIdFromBrowser } from '@/lib/auth/clerk-supabase-helper';

type Tables = Database['public']['Tables'];

// ClerkUserInfo 타입은 이제 clerk-supabase-helper.ts에서 import

// ensureUserExists 함수는 이제 clerk-supabase-helper.ts의 ensureUserAndGetId로 대체됨
// 아래 함수는 더 이상 사용되지 않지만 마이그레이션 중 임시로 유지
async function _ensureUserExists(userInfo: unknown): Promise<string> {
  const supabase = createClient();
  const { clerkUserId, email, userName } = userInfo;
  
  console.log('[ensureUserExists] Checking for existing user with clerk_user_id:', clerkUserId);
  console.log('[ensureUserExists] User info:', { clerkUserId, email, userName });
  
  // clerk_user_id로 user 조회
  const { data: existingUser, error: selectError } = await supabase
    .from('users')
    .select('id, email, clerk_user_id')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();
    
  if (selectError && selectError.code !== 'PGRST116') {
    console.error('[ensureUserExists] Error selecting user:', JSON.stringify(selectError, null, 2));
    throw selectError;
  }
    
  if (existingUser) {
    console.log('[ensureUserExists] Found existing user:', existingUser);
    
    // 사용자 정보 업데이트 (이메일 업데이트 시 중복 체크)
    const updateData: Partial<Tables<'users'>> = {
      user_name: userName,
      updated_at: new Date().toISOString()
    };
    
    // 이메일이 변경되었고 null이 아닌 경우
    if (email && email !== existingUser.email) {
      // 다른 사용자가 이 이메일을 사용하고 있는지 확인
      const { data: emailCheck, error: emailCheckError } = await supabase
        .from('users')
        .select('id, clerk_user_id')
        .eq('email', email)
        .neq('id', existingUser.id)  // 자기 자신 제외
        .maybeSingle();
        
      if (emailCheckError && emailCheckError.code !== 'PGRST116') {
        console.error('[ensureUserExists] Error checking email for update:', JSON.stringify(emailCheckError, null, 2));
      }
      
      if (emailCheck) {
        console.warn('[ensureUserExists] Email already used by another user, skipping email update');
        // 다른 사용자가 사용 중이면 이메일 업데이트 건너뛰기
      } else {
        // 이메일 사용 가능하면 업데이트에 포함
        updateData.email = email;
      }
    }
    
    // 업데이트 실행
    const { error: updateError } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', existingUser.id);
      
    if (updateError) {
      console.error('[ensureUserExists] Error updating user:', JSON.stringify(updateError, null, 2));
      // 업데이트 실패해도 기존 UUID 반환
    } else {
      console.log('[ensureUserExists] User updated successfully');
    }
    
    return existingUser.id;
  }
  
  // 새 사용자 생성 시도
  console.log('[ensureUserExists] User not found, attempting to create new user');
  
  // 이메일로 기존 사용자 찾기 (이메일이 있는 경우)
  if (email) {
    const { data: emailUser, error: emailUserError } = await supabase
      .from('users')
      .select('id, clerk_user_id, email')
      .eq('email', email)
      .maybeSingle();
      
    if (emailUserError && emailUserError.code !== 'PGRST116') {
      console.error('[ensureUserExists] Error checking email user:', JSON.stringify(emailUserError, null, 2));
    }
    
    if (emailUser) {
      console.log('[ensureUserExists] Found user with same email, updating clerk_user_id');
      
      // 기존 사용자의 clerk_user_id 업데이트
      const { error: updateError } = await supabase
        .from('users')
        .update({
          clerk_user_id: clerkUserId,
          user_name: userName,
          updated_at: new Date().toISOString()
        })
        .eq('id', emailUser.id);
        
      if (updateError) {
        console.error('[ensureUserExists] Error updating user clerk_user_id:', JSON.stringify(updateError, null, 2));
        throw updateError;
      }
      
      console.log('[ensureUserExists] Successfully updated user with new clerk_user_id');
      return emailUser.id;
    }
  }
  
  // 새 사용자 생성을 위한 데이터 준비
  const insertData: Omit<Tables<'users'>, 'id' | 'created_at' | 'updated_at'> = {
    clerk_user_id: clerkUserId,
    user_name: userName,
    is_approved: false,
    email: email || null
  };
  
  console.log('[ensureUserExists] Attempting to insert user with data:', insertData);
  
  // 새 사용자 삽입
  const { data: newUser, error: insertError } = await supabase
    .from('users')
    .insert(insertData)
    .select('id')
    .single();
    
  if (insertError) {
    console.error('[ensureUserExists] Insert error details:', {
      code: insertError.code,
      message: insertError.message,
      details: insertError.details,
      hint: insertError.hint
    });
    
    // clerk_user_id 중복 오류일 경우 다시 조회 시도
    if (insertError.code === '23505' && insertError.details?.includes('clerk_user_id')) {
      console.log('[ensureUserExists] Clerk user ID already exists, attempting to fetch again');
      const { data: retryUser, error: retryError } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_user_id', clerkUserId)
        .single();
        
      if (retryUser && !retryError) {
        console.log('[ensureUserExists] Found user on retry:', retryUser.id);
        return retryUser.id;
      }
    }
    
    throw insertError;
  }
  
  if (!newUser) {
    throw new Error('Failed to create user: No data returned');
  }
  
  console.log('[ensureUserExists] Successfully created new user with UUID:', newUser.id);
  return newUser.id;
}

// 클라이언트에서 사용자 정보를 가져오는 함수
// useClerkUser hook과 함께 사용하거나 직접 Clerk 정보 전달
/** @deprecated Use ensureUserAndGetId from clerk-supabase-helper.ts instead */
export async function getCurrentUserIdWithClerkInfo(clerkUser: unknown): Promise<string | null> {
  console.warn('[getCurrentUserIdWithClerkInfo] This function is deprecated. Use ensureUserAndGetId from clerk-supabase-helper.ts');
  return ensureUserAndGetId(clerkUser);
}

// 기존 함수는 deprecated로 표시하고 호환성을 위해 유지
/** @deprecated Use ensureUserAndGetId from clerk-supabase-helper.ts instead */
async function _getCurrentUserId(): Promise<string | null> {
  console.warn('[getCurrentUserId] This function is deprecated. Use ensureUserAndGetId from clerk-supabase-helper.ts');
  return getCurrentUserIdFromBrowser();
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
  const userId = await getCurrentUserIdFromBrowser();
  
  console.log('[Supabase Storage] User ID:', userId);
  console.log('[Supabase Storage] User ID type:', typeof userId);
  
  if (!userId) {
    console.error('No user ID found');
    // console.groupEnd();
    throw new Error('User not authenticated');
  }

  // UUID 형식 검증
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(userId)) {
    console.error('[Supabase Storage] Invalid UUID format:', userId);
    throw new Error('Invalid user ID format');
  }

  // 먼저 기존 프로필이 있는지 확인
  const { data: existingProfile, error: selectError } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (selectError && selectError.code !== 'PGRST116') {
    console.error('Error checking existing profile:', JSON.stringify(selectError, null, 2));
    throw selectError;
  }

  let data;
  let error;

  if (existingProfile) {
    // 프로필이 이미 존재하면 UPDATE
    console.log('[Supabase Storage] Updating existing profile');
    const updateResult = await supabase
      .from('user_profiles')
      .update({
        ...profile,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .select()
      .single();
    
    data = updateResult.data;
    error = updateResult.error;
  } else {
    // 프로필이 없으면 INSERT
    console.log('[Supabase Storage] Creating new profile');
    const insertResult = await supabase
      .from('user_profiles')
      .insert({
        user_id: userId,
        ...profile
      })
      .select()
      .single();
    
    data = insertResult.data;
    error = insertResult.error;
  }

  if (error) {
    console.error('Error saving profile - Full error:', JSON.stringify(error, null, 2));
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error details:', error.details);
    console.error('Error hint:', error.hint);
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
  const userId = await getCurrentUserIdFromBrowser();
  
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

// ============= Hospital Logo Storage Functions =============

export async function uploadHospitalLogo(file: File): Promise<string | null> {
  console.log('[Supabase Storage] Uploading hospital logo');
  console.log('File details:', {
    name: file.name,
    type: file.type,
    size: file.size
  });
  
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();
  
  console.log('[Supabase Storage] User ID for upload:', userId);
  
  if (!userId) {
    console.error('No user ID found');
    return null;
  }

  // 파일 타입 검증
  if (!file.type.startsWith('image/')) {
    console.error('Invalid file type:', file.type);
    throw new Error('Only image files are allowed');
  }

  // 파일 크기 검증 (5MB 제한)
  if (file.size > 5242880) {
    console.error('File too large:', file.size);
    throw new Error('File size must be less than 5MB');
  }

  try {
    // 파일명 생성: userId-timestamp.확장자
    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = fileName; // hospital-logos 버킷의 루트에 저장
    
    console.log('Uploading file with path:', filePath);
    console.log('Original file size:', file.size);
    
    // 이미지 리사이징 (최대 500x500px)
    let fileToUpload = file;
    if (file.type.startsWith('image/') && file.type !== 'image/svg+xml') {
      try {
        console.log('Resizing image...');
        fileToUpload = await resizeImage(file, 500, 500);
        console.log('Image resized. New size:', fileToUpload.size);
      } catch (resizeError) {
        console.error('Error resizing image:', resizeError);
        console.log('Using original file instead');
        fileToUpload = file;
      }
    }
    
    // 기존 로고가 있다면 먼저 삭제
    const existingProfile = await getUserProfile();
    if (existingProfile?.logo_url) {
      await deleteHospitalLogo(existingProfile.logo_url);
    }
    
    // 파일 업로드
    const { error } = await supabase.storage
      .from('hospital-logos')
      .upload(filePath, fileToUpload, {
        cacheControl: '3600',
        upsert: true // 같은 이름의 파일이 있으면 덮어쓰기
      });

    if (error) {
      console.error('Error uploading logo - Full error:', JSON.stringify(error, null, 2));
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
      console.error('Error status:', error.status);
      console.error('Error statusCode:', error.statusCode);
      throw error;
    }

    // Public URL 가져오기
    const { data: urlData } = supabase.storage
      .from('hospital-logos')
      .getPublicUrl(filePath);
    
    console.log('Logo uploaded successfully:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error in uploadHospitalLogo:', error);
    return null;
  }
}

export async function deleteHospitalLogo(logoUrl: string): Promise<boolean> {
  console.log('[Supabase Storage] Deleting hospital logo');
  const supabase = createClient();
  
  try {
    // URL에서 파일명 추출
    const urlParts = logoUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    
    if (!fileName || fileName === '') {
      console.log('No file name found in URL');
      return false;
    }
    
    console.log('Deleting file:', fileName);
    
    // 파일 삭제
    const { error } = await supabase.storage
      .from('hospital-logos')
      .remove([fileName]);

    if (error) {
      console.error('Error deleting logo:', error);
      // 파일이 이미 없는 경우는 성공으로 처리
      if (error.message?.includes('not found')) {
        return true;
      }
      return false;
    }

    console.log('Logo deleted successfully');
    return true;
  } catch (error) {
    console.error('Error in deleteHospitalLogo:', error);
    return false;
  }
}

// 이미지 리사이징 헬퍼 함수
async function resizeImage(file: File, maxWidth: number, maxHeight: number): Promise<File> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // 비율 유지하면서 리사이징
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (blob) {
              const resizedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(resizedFile);
            } else {
              resolve(file); // 리사이징 실패 시 원본 반환
            }
          }, file.type, 0.95); // 95% 품질
        } else {
          resolve(file);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// ============= Patient Functions =============

export async function getPatients() {
  console.log('[Supabase Storage] Getting patients');
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
  memo?: string;
}, userId: string) {
  console.log('[Supabase Storage] Saving patient with user ID:', userId);
  const supabase = createClient();
  
  if (!userId) {
    console.error('No user ID provided');
    throw new Error('User ID is required to save patient');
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
  updates: Partial<Tables['patients']['Update']>,
  _userId?: string
) {
  console.log('[Supabase Storage] Updating patient:', patientId);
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

/**
 * 환자 삭제 함수 - CASCADE 방식으로 관련 데이터 모두 삭제
 * 
 * ⚠️ 중요: Supabase DB에 CASCADE DELETE가 설정되어 있지 않아 수동으로 구현
 * 
 * 삭제 순서 (외래 키 제약 때문에 반드시 이 순서를 지켜야 함):
 * 1. MyoCare 관련 데이터 (있는 경우)
 *    - myopia_treatments (myopia_records.id 참조)
 *    - myopia_eye_data (myopia_records.id 참조)
 *    - myopia_records (patients.id 참조)
 * 
 * 2. 검진 관련 데이터 (있는 경우)
 *    - diabetic_retinopathy_exam (exam_common.id 참조)
 *    - hypertension_retinopathy_exam (exam_common.id 참조)
 *    - comprehensive_eye_exam (exam_common.id 참조)
 *    - exam_common (patients.id 참조)
 * 
 * 3. 치료 기록 (있는 경우)
 *    - treatment_records (patients.id 참조)
 * 
 * 4. 마지막으로 환자 정보
 *    - patients
 * 
 * @param patientId - 삭제할 환자 ID
 * @param userId - 사용자 ID (향후 권한 체크용, 현재 미사용)
 */
export async function deletePatient(patientId: string, _userId?: string) {
  console.log('[Supabase Storage] Starting CASCADE delete for patient:', patientId);
  const supabase = createClient();
  
  try {
    // ===== STEP 1: 환자 정보 확인 =====
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('patient_name, type')
      .eq('id', patientId)
      .single();
    
    if (patientError) {
      console.error('[deletePatient] Patient not found:', patientError);
      throw new Error('환자 정보를 찾을 수 없습니다.');
    }
    
    console.log(`[deletePatient] Deleting patient: ${patient.patient_name} (Type: ${patient.type})`);
    
    // ===== STEP 2: MyoCare 데이터 삭제 =====
    // MyoCare 환자이거나 myopia_records가 있는 경우
    const { data: myopiaRecords } = await supabase
      .from('myopia_records')
      .select('id')
      .eq('patient_id', patientId);
    
    if (myopiaRecords && myopiaRecords.length > 0) {
      console.log(`[deletePatient] Found ${myopiaRecords.length} MyoCare records to delete`);
      
      // 각 검사 기록별로 관련 데이터 삭제 (역순으로)
      for (const record of myopiaRecords) {
        // 2-1. 치료 방법 삭제
        const { error: treatmentError } = await supabase
          .from('myopia_treatments')
          .delete()
          .eq('exam_id', record.id);
        if (treatmentError) console.warn('[deletePatient] Error deleting treatments:', treatmentError);
        
        // 2-2. 눈 데이터 삭제
        const { error: eyeDataError } = await supabase
          .from('myopia_eye_data')
          .delete()
          .eq('exam_id', record.id);
        if (eyeDataError) console.warn('[deletePatient] Error deleting eye data:', eyeDataError);
      }
      
      // 2-3. MyoCare 메인 레코드 삭제
      const { error: myopiaError } = await supabase
        .from('myopia_records')
        .delete()
        .eq('patient_id', patientId);
      if (myopiaError) console.warn('[deletePatient] Error deleting myopia records:', myopiaError);
      
      console.log('[deletePatient] MyoCare data deleted successfully');
    }
    
    // ===== STEP 3: 검진 데이터 삭제 =====
    // 검진 환자이거나 exam_common이 있는 경우
    const { data: examCommons } = await supabase
      .from('exam_common')
      .select('id, exam_type')
      .eq('patient_id', patientId);
    
    if (examCommons && examCommons.length > 0) {
      console.log(`[deletePatient] Found ${examCommons.length} exam records to delete`);
      
      // 각 검사별 세부 데이터 삭제
      for (const exam of examCommons) {
        console.log(`[deletePatient] Deleting exam type: ${exam.exam_type}`);
        
        // 3-1. 당뇨망막병증 검사 삭제
        if (exam.exam_type === 'diabetes') {
          const { error } = await supabase
            .from('diabetic_retinopathy_exam')
            .delete()
            .eq('exam_common_id', exam.id);
          if (error) console.warn('[deletePatient] Error deleting diabetic exam:', error);
        }
        
        // 3-2. 고혈압망막병증 검사 삭제
        if (exam.exam_type === 'hypertension') {
          const { error } = await supabase
            .from('hypertension_retinopathy_exam')
            .delete()
            .eq('exam_common_id', exam.id);
          if (error) console.warn('[deletePatient] Error deleting hypertension exam:', error);
        }
        
        // 3-3. 종합검진 삭제
        if (exam.exam_type === 'comprehensive') {
          const { error } = await supabase
            .from('comprehensive_eye_exam')
            .delete()
            .eq('exam_common_id', exam.id);
          if (error) console.warn('[deletePatient] Error deleting comprehensive exam:', error);
        }
      }
      
      // 3-4. exam_common 메인 레코드 삭제
      const { error: examError } = await supabase
        .from('exam_common')
        .delete()
        .eq('patient_id', patientId);
      if (examError) console.warn('[deletePatient] Error deleting exam_common:', examError);
      
      console.log('[deletePatient] Exam data deleted successfully');
    }
    
    // ===== STEP 4: 치료 기록 삭제 =====
    // treatment_records가 있다면 삭제
    const { error: treatmentError } = await supabase
      .from('treatment_records')
      .delete()
      .eq('patient_id', patientId);
    if (treatmentError) {
      console.warn('[deletePatient] Error deleting treatment records:', treatmentError);
    }
    
    // ===== STEP 5: 최종 환자 정보 삭제 =====
    // 모든 관련 데이터가 삭제되었으므로 이제 환자 정보 삭제 가능
    const { error: finalError } = await supabase
      .from('patients')
      .delete()
      .eq('id', patientId);
    
    if (finalError) {
      console.error('[deletePatient] Final deletion error:', finalError);
      
      // 여전히 외래 키 제약 오류가 발생하면 놓친 데이터가 있음
      if (finalError.code === '23503') {
        throw new Error(
          '환자와 연결된 모든 데이터를 삭제하는 중 오류가 발생했습니다. ' +
          '일부 데이터가 남아있을 수 있습니다. 관리자에게 문의하세요.'
        );
      }
      throw finalError;
    }
    
    console.log('[deletePatient] ✅ Patient and all related data deleted successfully');
    
  } catch (error) {
    console.error('[deletePatient] CASCADE deletion failed:', error);
    throw error;
  }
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
        // 기존 치료 데이터가 있으면 업데이트
        const { error: updateError } = await supabase
          .from('myopia_treatments')
          .update(updates.treatment)
          .eq('id', treatments[0].id);
        
        if (updateError) throw updateError;
      } else {
        // 치료 데이터가 없으면 새로 생성
        const { error: insertError } = await supabase
          .from('myopia_treatments')
          .insert({
            exam_id: recordId,
            ...updates.treatment
          });
        
        if (insertError) throw insertError;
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
      .eq('created_by', userId);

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
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
      template_variables: ['[치료방법]', '[등가구면 굴절력]', '[안축장]', '[SE 진행속도]', '[AL 진행속도]', '[안경처방]', '[사용자 경과 문구]'],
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
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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

// ============= Print Options (User Profiles Flags) =============

export type DBPrintOptions = {
  showHospitalName: boolean;
  showHospitalLogo: boolean;
  showHospitalAddress: boolean;
  showHospitalPhone: boolean;
  showDoctorName: boolean;
  showLicenseNumber: boolean;
  showPrintDate: boolean;
  showCopyright: boolean;
};

export const DEFAULT_DB_PRINT_OPTIONS: DBPrintOptions = {
  showHospitalName: true,
  showHospitalLogo: true,
  showHospitalAddress: true,
  showHospitalPhone: true,
  showDoctorName: true,
  showLicenseNumber: true,
  showPrintDate: true,
  showCopyright: true,
};

export async function getUserPrintFlags(): Promise<DBPrintOptions> {
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();

  if (!userId) {
    console.error('[getUserPrintFlags] No user ID');
    return DEFAULT_DB_PRINT_OPTIONS;
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .select(
      'show_hospital_name, show_hospital_logo, show_hospital_address, show_hospital_phone, show_doctor_name, show_license_number, show_print_date, show_copyright'
    )
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('[getUserPrintFlags] error:', error);
    return DEFAULT_DB_PRINT_OPTIONS;
  }

  if (!data) return DEFAULT_DB_PRINT_OPTIONS;

  return {
    showHospitalName: data.show_hospital_name ?? true,
    showHospitalLogo: data.show_hospital_logo ?? true,
    showHospitalAddress: data.show_hospital_address ?? true,
    showHospitalPhone: data.show_hospital_phone ?? true,
    showDoctorName: data.show_doctor_name ?? true,
    showLicenseNumber: data.show_license_number ?? true,
    showPrintDate: data.show_print_date ?? true,
    showCopyright: data.show_copyright ?? true,
  };
}

export async function updateUserPrintFlags(flags: DBPrintOptions) {
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();

  if (!userId) throw new Error('User not authenticated');

  // 존재하는 경우에만 업데이트 (Insert는 프로필 저장 흐름에서 수행)
  const { data: existing, error: selErr } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (selErr) {
    console.error('[updateUserPrintFlags] select error:', selErr);
    throw selErr;
  }

  if (!existing) {
    // 프로필이 아직 없으면 업데이트를 건너뜀
    console.warn('[updateUserPrintFlags] profile not found for user, skip update');
    return;
  }

  const { error } = await supabase
    .from('user_profiles')
    .update({
      show_hospital_name: flags.showHospitalName,
      show_hospital_logo: flags.showHospitalLogo,
      show_hospital_address: flags.showHospitalAddress,
      show_hospital_phone: flags.showHospitalPhone,
      show_doctor_name: flags.showDoctorName,
      show_license_number: flags.showLicenseNumber,
      show_print_date: flags.showPrintDate,
      show_copyright: flags.showCopyright,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (error) {
    console.error('[updateUserPrintFlags] error:', error);
    throw error;
  }
}

type DiabetesExamData = {
  od_grade?: string;
  os_grade?: string;
  macular_edema?: boolean;
  notes?: string;
};

type HypertensionExamData = {
  od_grade?: string;
  os_grade?: string;
  hemorrhage?: boolean;
  exudate?: boolean;
  notes?: string;
};

type ComprehensiveExamData = {
  od_cataract?: string;
  os_cataract?: string;
  od_glaucoma?: string;
  os_glaucoma?: string;
  od_amd?: string;
  os_amd?: string;
  notes?: string;
};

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
  specific_data: DiabetesExamData | HypertensionExamData | ComprehensiveExamData;
}) {
  console.log('[Supabase Storage] Saving exam result');
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();
  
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
  const userId = await getCurrentUserIdFromBrowser();
  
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

// 디스플레이 설정 불러오기
export async function getDisplaySettings() {
  console.log('[Supabase Storage] Getting display settings');
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();
  
  if (!userId) {
    console.error('No user ID found');
    throw new Error('User not authenticated');
  }
  
  const { data, error } = await supabase
    .from('myopia_display_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
    
  if (error && error.code !== 'PGRST116') {
    console.error('Error getting display settings:', error);
    throw error;
  }
    
  // 기본값과 병합 (NONE 포함 보장)
  const mergedColors = {
    ...DEFAULT_SETTINGS.treatmentColors,
    ...(data?.treatment_colors as Record<string, string> || {})
  };
  
  console.log('Display settings retrieved and merged:', { mergedColors });
  
  return {
    treatment_colors: mergedColors,
    chart_display_options: data?.chart_display_options,
    dashboard_layout: data?.dashboard_layout
  };
}

// 디스플레이 설정 저장
export async function saveDisplaySettings(settings: {
  treatment_colors?: Record<string, string>;
  chart_display_options?: Record<string, unknown>;
  dashboard_layout?: Record<string, unknown>;
}) {
  console.log('[Supabase Storage] Saving display settings');
  const supabase = createClient();
  const userId = await getCurrentUserIdFromBrowser();
  
  if (!userId) {
    console.error('No user ID found');
    throw new Error('User not authenticated');
  }
  
  const { data, error } = await supabase
    .from('myopia_display_settings')
    .upsert({
      user_id: userId,
      ...settings,
      updated_at: new Date().toISOString()
    }, { 
      onConflict: 'user_id' 
    })
    .select()
    .single();
    
  if (error) {
    console.error('Error saving display settings:', error);
    throw error;
  }
  
  console.log('Display settings saved successfully:', data);
  return data;
}