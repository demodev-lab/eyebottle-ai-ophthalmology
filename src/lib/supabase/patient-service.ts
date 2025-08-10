/**
 * 환자 관리 서비스 레이어
 * 
 * 컨텍스트 기반 환자 관리 시스템의 메인 인터페이스
 * 근시케어차트와 검진결과 작성 기능의 환자 데이터를 통합 관리
 */

import { 
  getPatientsByContext, 
  findOrCreatePatient,
  getPatientExamSummary,
  getRecentExamsWithContext
} from './patients-context';
import { 
  savePatient as savePatientToSupabase,
  updatePatient as updatePatientInSupabase,
  deletePatient as deletePatientFromSupabase,
} from '../supabase-storage';
import { Patient, PatientContext, PatientWithStats } from '@/types/database';
import { ERROR_MESSAGES, LOG_PREFIX, DEFAULTS } from './constants';

/**
 * 환자 목록 조회 (컨텍스트별)
 */
export async function getPatients(
  context: PatientContext = 'all',
  userId?: string
): Promise<PatientWithStats[]> {
  try {
    return await getPatientsByContext(context, userId);
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} ${ERROR_MESSAGES.PATIENT_CREATE_FAILED}`, error);
    return [];
  }
}

/**
 * 근시케어 환자 목록 조회
 */
export async function getMyopiaPatients(userId?: string): Promise<PatientWithStats[]> {
  return getPatients('myopia', userId);
}

/**
 * 검진 환자 목록 조회
 */
export async function getExamPatients(userId?: string): Promise<PatientWithStats[]> {
  return getPatients('exam', userId);
}

/**
 * 환자 생성 또는 조회
 */
export async function createOrFindPatient(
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
  try {
    return await findOrCreatePatient(name, birthDate, context, {
      gender: DEFAULTS.DEFAULT_GENDER,
      ...additionalData,
    });
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} ${ERROR_MESSAGES.PATIENT_CREATE_FAILED}`, error);
    return null;
  }
}

/**
 * 새 환자 등록 (컨텍스트 기반)
 * 
 * ⚠️ IMPORTANT: guardian_name 필드는 환자 컨텍스트 구분용으로 사용됨
 * DB에 context 컬럼을 추가할 수 없어 임시 해결책으로 사용
 * - 'MYOCARE_CTX' = MyoCare 환자
 * - 'EXAM_CTX' = exam-results 환자  
 * - 실제 보호자 정보는 guardian_phone 필드만 사용
 * 
 * TODO: 향후 DB 스키마 변경 가능 시 proper context 컬럼으로 마이그레이션 필요
 */
export async function createPatient(
  patientData: {
    patient_name: string;
    birth_date: string;
    gender: 'M' | 'F';
    chart_number?: string;
    phone?: string;
    guardian_name?: string;
    guardian_phone?: string;
    context?: 'myopia' | 'exam';  // 컨텍스트 추가
  },
  userId: string
): Promise<void> {
  try {
    // context가 지정되지 않으면 기본값 'myopia' 사용
    const context = patientData.context || 'myopia';
    
    // ⚠️ guardian_name을 컨텍스트 마커로 설정
    // 실제 보호자 이름이 아닌 시스템 구분용 값
    let contextMarker = patientData.guardian_name;
    if (!contextMarker || contextMarker.trim() === '') {
      contextMarker = context === 'myopia' ? 'MYOCARE_CTX' : 'EXAM_CTX';
    }
    
    // findOrCreatePatient를 사용하여 context 기반으로 환자 생성
    const patient = await findOrCreatePatient(
      patientData.patient_name,
      patientData.birth_date,
      context,
      {
        gender: patientData.gender,
        chart_number: patientData.chart_number,
        phone: patientData.phone,
        guardian_name: contextMarker,  // 컨텍스트 마커 설정
        guardian_phone: patientData.guardian_phone,
      }
    );
    
    if (!patient) {
      throw new Error(ERROR_MESSAGES.PATIENT_CREATE_FAILED);
    }
    
    // ✅ 자동 myopia_record 생성 제거
    // 환자 등록과 검사 데이터 입력을 분리하여 중복 방지
    // 검사 데이터는 실제 검사 입력 시에만 생성됨
    
    console.log(`${LOG_PREFIX.STORAGE} Patient created successfully with context: ${context}`);
  } catch (error) {
    console.error(`${LOG_PREFIX.STORAGE} ${ERROR_MESSAGES.PATIENT_CREATE_FAILED}`, error);
    throw new Error(ERROR_MESSAGES.PATIENT_CREATE_FAILED);
  }
}

/**
 * 환자 정보 수정
 */
export async function updatePatient(
  patientId: string,
  updates: Partial<Patient>,
  userId?: string
): Promise<void> {
  try {
    await updatePatientInSupabase(patientId, updates, userId);
    console.log(`${LOG_PREFIX.STORAGE} Patient updated successfully`);
  } catch (error) {
    console.error(`${LOG_PREFIX.STORAGE} ${ERROR_MESSAGES.PATIENT_UPDATE_FAILED}`, error);
    throw new Error(ERROR_MESSAGES.PATIENT_UPDATE_FAILED);
  }
}

/**
 * 환자 삭제
 */
export async function deletePatient(patientId: string): Promise<void> {
  try {
    await deletePatientFromSupabase(patientId);
    console.log(`${LOG_PREFIX.STORAGE} Patient deleted successfully`);
  } catch (error) {
    console.error(`${LOG_PREFIX.STORAGE} ${ERROR_MESSAGES.PATIENT_DELETE_FAILED}`, error);
    throw new Error(ERROR_MESSAGES.PATIENT_DELETE_FAILED);
  }
}

/**
 * 환자의 검사 이력 요약 조회
 */
export async function getPatientSummary(patientId: string) {
  try {
    return await getPatientExamSummary(patientId);
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} ${ERROR_MESSAGES.EXAM_LOAD_FAILED}`, error);
    return null;
  }
}

/**
 * 최근 검진 기록 조회 (컨텍스트 필터링)
 */
export async function getRecentExams(limit = DEFAULTS.EXAM_LIST_LIMIT, userId?: string) {
  try {
    return await getRecentExamsWithContext(limit, userId);
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} ${ERROR_MESSAGES.EXAM_LOAD_FAILED}`, error);
    return [];
  }
}

/**
 * 환자 검색
 */
export async function searchPatients(
  searchTerm: string,
  context: PatientContext = 'all',
  userId?: string
): Promise<PatientWithStats[]> {
  try {
    const patients = await getPatientsByContext(context, userId);
    
    if (!searchTerm.trim()) {
      return patients;
    }
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return patients.filter(patient => 
      patient.name.toLowerCase().includes(lowerSearchTerm) ||
      patient.chart_number?.toLowerCase().includes(lowerSearchTerm)
    );
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} Error searching patients:`, error);
    return [];
  }
}

/**
 * 환자가 특정 컨텍스트에 속하는지 확인
 */
export async function isPatientInContext(
  patientId: string,
  context: 'myopia' | 'exam'
): Promise<boolean> {
  try {
    const summary = await getPatientExamSummary(patientId);
    if (!summary) return false;
    
    if (context === 'myopia') {
      return summary.myopiaExams > 0;
    } else {
      return summary.generalExams > 0;
    }
  } catch (error) {
    console.error(`${LOG_PREFIX.CONTEXT} Error checking patient context:`, error);
    return false;
  }
}