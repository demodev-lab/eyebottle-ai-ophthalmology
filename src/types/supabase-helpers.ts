// Supabase 데이터베이스 타입과 기존 애플리케이션 타입 간의 변환 헬퍼
import { Tables, TablesInsert, TablesUpdate } from './supabase';
import { 
  User, 
  Patient, 
  MyoCareVisit, 
  UserSettings,
  TreatmentMethod 
} from './database';

// Supabase 테이블 타입 별칭
export type DBUser = Tables<'users'>;
export type DBPatient = Tables<'patients'>;
export type DBMyopiaRecord = Tables<'myopia_records'>;
export type DBMyopiaEyeData = Tables<'myopia_eye_data'>;
export type DBMyopiaTreatment = Tables<'myopia_treatments'>;
export type DBMyopiaThresholdSettings = Tables<'myopia_threshold_settings'>;
export type DBMyopiaDisplaySettings = Tables<'myopia_display_settings'>;
export type DBEmrTemplateSettings = Tables<'emr_template_settings'>;

// Insert 타입
export type DBUserInsert = TablesInsert<'users'>;
export type DBPatientInsert = TablesInsert<'patients'>;
export type DBMyopiaRecordInsert = TablesInsert<'myopia_records'>;
export type DBMyopiaEyeDataInsert = TablesInsert<'myopia_eye_data'>;
export type DBMyopiaTreatmentInsert = TablesInsert<'myopia_treatments'>;

// Update 타입
export type DBUserUpdate = TablesUpdate<'users'>;
export type DBPatientUpdate = TablesUpdate<'patients'>;
export type DBMyopiaRecordUpdate = TablesUpdate<'myopia_records'>;
export type DBMyopiaEyeDataUpdate = TablesUpdate<'myopia_eye_data'>;
export type DBMyopiaTreatmentUpdate = TablesUpdate<'myopia_treatments'>;

// 변환 함수들

// User 변환
export function dbUserToUser(dbUser: DBUser): User {
  return {
    id: dbUser.id,
    email: dbUser.email || '',
    name: dbUser.user_name,
    created_at: dbUser.created_at,
    updated_at: dbUser.updated_at,
  };
}

export function userToDBInsert(user: Omit<User, 'id' | 'created_at' | 'updated_at'>, clerkUserId: string): DBUserInsert {
  return {
    clerk_user_id: clerkUserId,
    user_name: user.name,
    email: user.email || null,
    is_approved: true,
  };
}

// Patient 변환
export function dbPatientToPatient(dbPatient: DBPatient): Patient {
  return {
    id: dbPatient.id,
    user_id: dbPatient.user_id,
    name: dbPatient.patient_name,
    patient_name: dbPatient.patient_name, // 호환성을 위해 두 필드 모두 제공
    birth_date: dbPatient.birth_date,
    chart_number: dbPatient.chart_number || undefined,
    gender: dbPatient.gender,
    phone: dbPatient.phone,
    guardian_name: dbPatient.guardian_name,
    guardian_phone: dbPatient.guardian_phone, // 메모로 사용하는 필드
    created_at: dbPatient.created_at,
    updated_at: dbPatient.updated_at,
  };
}

export function patientToDBInsert(patient: Omit<Patient, 'id' | 'created_at' | 'updated_at'> & {
  gender?: 'M' | 'F';
  phone?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  type?: 'MYOCARE' | 'EXAM_RESULTS';
}): DBPatientInsert {
  return {
    user_id: patient.user_id,
    patient_name: patient.name || (patient as any).patient_name || '',
    birth_date: patient.birth_date,
    chart_number: patient.chart_number || null,
    gender: patient.gender || 'M', // 전달된 gender 사용, 없으면 기본값 'M'
    phone: patient.phone || null,
    guardian_name: patient.guardian_name || null, // 전달된 guardian_name 사용 (컨텍스트 마커)
    guardian_phone: patient.guardian_phone || null,
    type: patient.type || 'MYOCARE', // 기본값은 MYOCARE
  };
}

// MyoCareVisit 변환 (여러 테이블 조합)
export function dbRecordsToMyoCareVisit(
  record: DBMyopiaRecord,
  eyeData: DBMyopiaEyeData[],
  treatment?: DBMyopiaTreatment
): MyoCareVisit {
  const odData = eyeData.find(e => e.eye_type === 'OD');
  const osData = eyeData.find(e => e.eye_type === 'OS');

  return {
    id: record.id,
    patient_id: record.patient_id,
    visit_date: record.exam_date,
    
    // OD 데이터
    od_sphere: odData?.sphere ?? undefined,
    od_cylinder: odData?.cylinder ?? undefined,
    od_se: odData?.se ?? undefined,
    od_axial_length: odData?.axial_length ?? undefined,
    
    // OS 데이터
    os_sphere: osData?.sphere ?? undefined,
    os_cylinder: osData?.cylinder ?? undefined,
    os_se: osData?.se ?? undefined,
    os_axial_length: osData?.axial_length ?? undefined,
    
    // 치료 정보
    new_prescription: treatment?.new_prescription,
    treatment_method: treatment?.treatment_method as TreatmentMethod,
    notes: treatment?.notes || undefined,
    
    created_by: record.created_by,
    created_at: record.created_at,
    updated_at: record.updated_at,
  };
}

export function myoCareVisitToDBInserts(visit: Omit<MyoCareVisit, 'id' | 'created_at' | 'updated_at'>) {
  // 검사 기록
  const recordInsert: DBMyopiaRecordInsert = {
    patient_id: visit.patient_id,
    exam_date: visit.visit_date,
    created_by: visit.created_by,
  };

  // 눈 데이터 (OD)
  const odDataInsert: Omit<DBMyopiaEyeDataInsert, 'exam_id'> | null = 
    (visit.od_sphere !== undefined || visit.od_axial_length !== undefined) ? {
      eye_type: 'OD',
      sphere: visit.od_sphere ?? null,
      cylinder: visit.od_cylinder ?? null,
      se: visit.od_se ?? null,
      axial_length: visit.od_axial_length ?? null,
    } : null;

  // 눈 데이터 (OS)
  const osDataInsert: Omit<DBMyopiaEyeDataInsert, 'exam_id'> | null = 
    (visit.os_sphere !== undefined || visit.os_axial_length !== undefined) ? {
      eye_type: 'OS',
      sphere: visit.os_sphere ?? null,
      cylinder: visit.os_cylinder ?? null,
      se: visit.os_se ?? null,
      axial_length: visit.os_axial_length ?? null,
    } : null;

  // 치료 정보
  const treatmentInsert: Omit<DBMyopiaTreatmentInsert, 'exam_id'> | null = 
    visit.treatment_method ? {
      treatment_method: visit.treatment_method,
      new_prescription: visit.new_prescription || false,
      notes: visit.notes || null,
      prescription_details: null,
    } : null;

  return {
    record: recordInsert,
    odData: odDataInsert,
    osData: osDataInsert,
    treatment: treatmentInsert,
  };
}

// UserSettings 변환
export function dbSettingsToUserSettings(
  thresholds: DBMyopiaThresholdSettings,
  display: DBMyopiaDisplaySettings,
  emr: DBEmrTemplateSettings
): UserSettings {
  const treatmentColors = (display.treatment_colors as Record<string, string>) || {};
  const templateVariables = (emr.template_variables as string[]) || [];

  return {
    id: thresholds.id,
    user_id: thresholds.user_id,
    thresholds: {
      se: {
        yellow: thresholds.se_yellow_threshold || 0.75,
        red: thresholds.se_red_threshold || 1.50,
      },
      al: {
        yellow: thresholds.al_yellow_threshold || 0.30,
        red: thresholds.al_red_threshold || 0.60,
      },
    },
    treatmentColors: treatmentColors as Record<TreatmentMethod, string>,
    emrTemplate: '', // 템플릿은 동적 생성
    emrTemplateVariables: templateVariables,
    customComment: emr.custom_comment || undefined,
    created_at: thresholds.created_at,
    updated_at: thresholds.updated_at,
  };
}

export function settingsToDBInserts(settings: Omit<UserSettings, 'id' | 'created_at' | 'updated_at'>) {
  // 임계값 설정
  const thresholdInsert: TablesInsert<'myopia_threshold_settings'> = {
    user_id: settings.user_id,
    se_yellow_threshold: settings.thresholds.se.yellow,
    se_red_threshold: settings.thresholds.se.red,
    al_yellow_threshold: settings.thresholds.al.yellow,
    al_red_threshold: settings.thresholds.al.red,
  };

  // 디스플레이 설정
  const displayInsert: TablesInsert<'myopia_display_settings'> = {
    user_id: settings.user_id,
    treatment_colors: settings.treatmentColors as any,
  };

  // EMR 템플릿 설정
  const emrInsert: TablesInsert<'emr_template_settings'> = {
    user_id: settings.user_id,
    template_variables: settings.emrTemplateVariables,
    custom_comment: settings.customComment || null,
  };

  return {
    threshold: thresholdInsert,
    display: displayInsert,
    emr: emrInsert,
  };
}