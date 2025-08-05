// LocalStorage 데이터를 Supabase로 마이그레이션하는 스크립트
// 이 스크립트는 브라우저 콘솔에서 실행되어야 합니다.

import { STORAGE_KEYS } from '@/types/database';
import { createClient } from '@/utils/supabase/client';
import { 
  // dbUserToUser, 
  // dbPatientToPatient, 
  // dbRecordsToMyoCareVisit,
  // userToDBInsert,
  patientToDBInsert,
  myoCareVisitToDBInserts,
  settingsToDBInserts
} from '@/types/supabase-helpers';

interface MigrationResult {
  success: boolean;
  message: string;
  details?: {
    users?: number;
    patients?: number;
    visits?: number;
    settings?: number;
  };
  errors?: string[];
}

export async function migrateDataToSupabase(): Promise<MigrationResult> {
  console.log('=== MyoCare 데이터 마이그레이션 시작 ===');
  
  const errors: string[] = [];
  const migrated = {
    users: 0,
    patients: 0,
    visits: 0,
    settings: 0
  };
  
  try {
    const supabase = createClient();
    
    // 1. LocalStorage에서 데이터 읽기
    console.log('1. LocalStorage 데이터 읽기...');
    
    const usersData = localStorage.getItem(STORAGE_KEYS.USERS);
    const patientsData = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    const visitsData = localStorage.getItem(STORAGE_KEYS.VISITS);
    
    if (!usersData && !patientsData && !visitsData) {
      return {
        success: false,
        message: 'LocalStorage에 마이그레이션할 데이터가 없습니다.'
      };
    }
    
    // 2. 사용자 데이터 마이그레이션
    if (usersData) {
      console.log('2. 사용자 데이터 마이그레이션...');
      const users = JSON.parse(usersData);
      
      for (const user of users) {
        try {
          // Clerk 사용자와 매칭 시도
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', user.email)
            .single();
          
          if (!existingUser) {
            console.warn(`사용자 ${user.email}은 Clerk에 등록되지 않았습니다. 건너뜁니다.`);
            continue;
          }
          
          migrated.users++;
        } catch (error) {
          errors.push(`사용자 ${user.email} 마이그레이션 실패: ${error}`);
        }
      }
    }
    
    // 3. 환자 데이터 마이그레이션
    if (patientsData) {
      console.log('3. 환자 데이터 마이그레이션...');
      const patients = JSON.parse(patientsData);
      
      // 현재 Clerk 사용자 확인
      const { data: { user: clerkUser } } = await supabase.auth.getUser();
      if (!clerkUser) {
        return {
          success: false,
          message: '로그인이 필요합니다. Clerk를 통해 로그인 후 다시 시도해주세요.'
        };
      }
      
      // Supabase 사용자 확인
      const { data: currentUser } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_user_id', clerkUser.id)
        .single();
      
      if (!currentUser) {
        return {
          success: false,
          message: 'Supabase에 사용자 정보가 없습니다. 먼저 로그인해주세요.'
        };
      }
      
      for (const patient of patients) {
        try {
          // 이미 존재하는지 확인 (차트 번호로)
          const { data: existing } = await supabase
            .from('patients')
            .select('id')
            .eq('chart_number', patient.chartNumber)
            .eq('user_id', currentUser.id)
            .single();
          
          if (!existing) {
            const dbPatient = patientToDBInsert(patient, currentUser.id);
            const { error } = await supabase
              .from('patients')
              .insert(dbPatient);
            
            if (error) throw error;
            migrated.patients++;
          } else {
            console.log(`환자 ${patient.name} (${patient.chartNumber})는 이미 존재합니다.`);
          }
        } catch (error) {
          errors.push(`환자 ${patient.name} 마이그레이션 실패: ${error}`);
        }
      }
    }
    
    // 4. 방문 기록 마이그레이션
    if (visitsData) {
      console.log('4. 방문 기록 마이그레이션...');
      const visits = JSON.parse(visitsData);
      
      // 환자 ID 매핑 테이블 생성
      const patientIdMap = new Map<string, string>();
      
      if (patientsData) {
        const patients = JSON.parse(patientsData);
        for (const patient of patients) {
          const { data } = await supabase
            .from('patients')
            .select('id')
            .eq('chart_number', patient.chartNumber)
            .single();
          
          if (data) {
            patientIdMap.set(patient.id, data.id);
          }
        }
      }
      
      for (const visit of visits) {
        try {
          const newPatientId = patientIdMap.get(visit.patient_id);
          if (!newPatientId) {
            console.warn(`환자 ID ${visit.patient_id}에 대한 매핑을 찾을 수 없습니다.`);
            continue;
          }
          
          // 중복 확인
          const { data: existing } = await supabase
            .from('myopia_records')
            .select('id')
            .eq('patient_id', newPatientId)
            .eq('visit_date', visit.visit_date)
            .single();
          
          if (!existing) {
            const { record, eyeData, treatments } = myoCareVisitToDBInserts({
              ...visit,
              patient_id: newPatientId
            });
            
            // 기록 삽입
            const { data: insertedRecord, error: recordError } = await supabase
              .from('myopia_records')
              .insert(record)
              .select()
              .single();
            
            if (recordError) throw recordError;
            
            // 눈 데이터 삽입
            const eyeDataWithExamId = eyeData.map(ed => ({
              ...ed,
              exam_id: insertedRecord.id
            }));
            
            const { error: eyeError } = await supabase
              .from('myopia_eye_data')
              .insert(eyeDataWithExamId);
            
            if (eyeError) throw eyeError;
            
            // 치료 데이터 삽입 (있는 경우)
            if (treatments.length > 0) {
              const treatmentsWithExamId = treatments.map(t => ({
                ...t,
                exam_id: insertedRecord.id
              }));
              
              const { error: treatmentError } = await supabase
                .from('myopia_treatments')
                .insert(treatmentsWithExamId);
              
              if (treatmentError) throw treatmentError;
            }
            
            migrated.visits++;
          } else {
            console.log(`방문 기록 (날짜: ${visit.visit_date})은 이미 존재합니다.`);
          }
        } catch (error) {
          errors.push(`방문 기록 마이그레이션 실패: ${error}`);
        }
      }
    }
    
    // 5. 사용자 설정 마이그레이션
    console.log('5. 사용자 설정 마이그레이션...');
    const settingsKeys = Object.keys(localStorage).filter(key => 
      key.startsWith(STORAGE_KEYS.USER_SETTINGS)
    );
    
    for (const key of settingsKeys) {
      try {
        const settingsData = localStorage.getItem(key);
        if (settingsData) {
          const settings = JSON.parse(settingsData);
          const { thresholds, displaySettings, emrTemplate } = settingsToDBInserts(settings);
          
          // 각 설정 타입별로 upsert
          const { error: thresholdError } = await supabase
            .from('myopia_threshold_settings')
            .upsert(thresholds);
          
          if (thresholdError) throw thresholdError;
          
          const { error: displayError } = await supabase
            .from('myopia_display_settings')
            .upsert(displaySettings);
          
          if (displayError) throw displayError;
          
          const { error: emrError } = await supabase
            .from('emr_template_settings')
            .upsert(emrTemplate);
          
          if (emrError) throw emrError;
          
          migrated.settings++;
        }
      } catch (error) {
        errors.push(`설정 마이그레이션 실패: ${error}`);
      }
    }
    
    // 6. 결과 반환
    console.log('=== 마이그레이션 완료 ===');
    console.log('마이그레이션 결과:', migrated);
    
    if (errors.length > 0) {
      console.error('오류 발생:', errors);
    }
    
    return {
      success: true,
      message: '데이터 마이그레이션이 완료되었습니다.',
      details: migrated,
      errors: errors.length > 0 ? errors : undefined
    };
    
  } catch (error) {
    console.error('마이그레이션 중 오류 발생:', error);
    return {
      success: false,
      message: '마이그레이션 중 오류가 발생했습니다.',
      errors: [error instanceof Error ? error.message : String(error)]
    };
  }
}

// 브라우저 콘솔에서 실행할 수 있도록 전역 함수로 노출
if (typeof window !== 'undefined') {
  (window as any).migrateMyoCareData = migrateDataToSupabase;
  console.log('MyoCare 데이터 마이그레이션 준비 완료!');
  console.log('콘솔에서 다음 명령을 실행하세요: migrateMyoCareData()');
}