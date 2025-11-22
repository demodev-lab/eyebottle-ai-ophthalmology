// MyoCare 관련 공통 타입 정의
import type { Tables } from '@/types/supabase';

// 근시 검사 기록과 관련 데이터를 포함한 타입
export type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

// 환자와 현재 치료 정보를 포함한 타입
export type PatientWithTreatment = Tables<'patients'> & {
  current_treatment?: {
    treatment_methods?: string[];
  };
};

// 편집 중인 데이터 타입
export interface EditingData {
  visit_date?: string;
  od_sphere?: string;
  od_cylinder?: string;
  od_axial_length?: string;
  os_sphere?: string;
  os_cylinder?: string;
  os_axial_length?: string;
  treatment_method?: string;
  new_prescription?: boolean;
}

// 진행률 계산 결과 타입
export interface ProgressionResult {
  se_od?: number;
  se_os?: number;
  al_od?: number;
  al_os?: number;
  warning?: string;
}

// EMR 생성 파라미터 타입
export interface EMRGeneratorParams {
  patient: PatientWithTreatment;
  visits: MyopiaRecordWithData[];
  emrSettings: Tables<'emr_template_settings'>;
  thresholdSettings?: Tables<'myopia_threshold_settings'> | null;
}