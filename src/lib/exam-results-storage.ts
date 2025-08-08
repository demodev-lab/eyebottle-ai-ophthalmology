// 최근 검진 결과 저장/조회 로직
// 추후 Supabase로 마이그레이션 가능하도록 Promise 기반으로 작성

import { 
  getCurrentUserIdWithClerkInfo
} from './supabase-storage'

// 검진 데이터 타입 정의
export type ExamData = DiabeticData | HypertensionData | ComprehensiveData

interface DiabeticData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    stage: string
    followUp: string
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
}

interface HypertensionData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    stage: string
    bloodPressureTarget: string
    followUp: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
}

interface ComprehensiveData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    riskLevel: string
    mainFindings: string
    followUp: string
    comprehensiveFinding: string
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
  basicExam: {
    refraction: string
    externalEye: string
    lens: string
    fundus: string
  }
  detailedExam: {
    topography: string
    oct: string
    visualField: string
    sono: string
  }
}

export interface SavedExamResult {
  id: string
  examType: 'diabetic' | 'hypertension' | 'comprehensive'
  patientName: string
  examDate: string
  doctorName: string
  createdAt: string
  examData: ExamData
}

const STORAGE_KEY = 'eyebottle_recent_exams'
const MAX_RECENT_EXAMS = 10

/**
 * 검진 결과를 저장합니다.
 * 최대 10개까지만 유지하며, 오래된 것부터 자동 삭제됩니다.
 */
export async function saveExamResult(
  examType: SavedExamResult['examType'],
  patientName: string,
  examDate: string,
  doctorName: string,
  examData: ExamData
): Promise<SavedExamResult> {
  try {
    // 새로운 검진 결과 생성
    const newExam: SavedExamResult = {
      id: `exam_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      examType,
      patientName,
      examDate,
      doctorName,
      createdAt: new Date().toISOString(),
      examData
    }

    // 기존 검진 목록 조회
    const existingExams = await getRecentExams()
    
    // 새로운 검진을 맨 앞에 추가
    const updatedExams = [newExam, ...existingExams]
    
    // 최대 개수 초과 시 오래된 것 제거
    if (updatedExams.length > MAX_RECENT_EXAMS) {
      updatedExams.splice(MAX_RECENT_EXAMS)
    }

    // localStorage에 저장
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedExams))
    

    return newExam
  } catch (error) {
    console.error('검진 결과 저장 중 오류:', error)
    throw new Error('검진 결과를 저장하는 중 오류가 발생했습니다.')
  }
}

/**
 * 최근 검진 목록을 조회합니다.
 */
export async function getRecentExams(): Promise<SavedExamResult[]> {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY)
    
    if (!storedData) {
      return []
    }

    const exams = JSON.parse(storedData) as SavedExamResult[]
    
    // 데이터 유효성 검사
    if (!Array.isArray(exams)) {
      console.warn('저장된 데이터가 올바르지 않습니다. 초기화합니다.')
      localStorage.removeItem(STORAGE_KEY)
      return []
    }

    return exams
  } catch (error) {
    console.error('검진 목록 조회 중 오류:', error)
    // 데이터가 손상된 경우 초기화
    localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

/**
 * 특정 검진 결과를 삭제합니다.
 */
export async function deleteExamResult(examId: string): Promise<void> {
  try {
    const exams = await getRecentExams()
    const filteredExams = exams.filter(exam => exam.id !== examId)
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredExams))
    
  } catch (error) {
    console.error('검진 결과 삭제 중 오류:', error)
    throw new Error('검진 결과를 삭제하는 중 오류가 발생했습니다.')
  }
}

/**
 * 검진 타입 레이블을 반환합니다.
 */
export function getExamTypeLabel(examType: SavedExamResult['examType']): string {
  const labels: Record<SavedExamResult['examType'], string> = {
    diabetic: '당뇨망막병증',
    hypertension: '고혈압망막병증',
    comprehensive: '눈종합검진'
  }
  
  return labels[examType] || examType
}

/**
 * 모든 검진 결과를 삭제합니다. (개발/테스트용)
 */
export async function clearAllExams(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY)
  console.log('모든 검진 결과가 삭제되었습니다.')
}

/**
 * Supabase에 검진 결과를 저장합니다.
 * 환자 정보를 먼저 조회/생성하고, 데이터를 변환하여 저장합니다.
 */
export async function saveExamResultToSupabase(
  examType: SavedExamResult['examType'],
  patientName: string,
  examDate: string,
  doctorName: string,
  examData: ExamData,
  clerkUser?: {
    id: string;
    primaryEmailAddress?: { emailAddress: string } | null;
    fullName?: string | null;
    firstName?: string | null;
    username?: string | null;
  } | null
): Promise<void> {
  console.log('[saveExamResultToSupabase] Starting...', {
    examType,
    patientName,
    examDate,
    hasClerkUser: !!clerkUser,
    clerkUserId: clerkUser?.id
  });
  
  try {
    
    // Clerk 사용자 정보가 없으면 실패
    if (!clerkUser) {
      console.error('[saveExamResultToSupabase] No Clerk user provided');
      throw new Error('User not authenticated')
    }

    // 사용자 ID 확인
    console.log('[saveExamResultToSupabase] Getting user ID from Clerk info...');
    const userId = await getCurrentUserIdWithClerkInfo(clerkUser)
    console.log('[saveExamResultToSupabase] Got user ID:', userId);
    
    if (!userId) {
      console.error('[saveExamResultToSupabase] Failed to get user ID');
      throw new Error('Failed to get user ID')
    }

    // 1. 환자 조회 또는 생성
    let patientId: string | null = null
    const birthDate = 'birthDate' in examData && examData.birthDate ? examData.birthDate : null
    
    // Supabase 클라이언트 생성
    const { createClient } = await import('../utils/supabase/client')
    const supabase = createClient()
    
    // 기존 환자 조회 (이름과 생년월일로)
    let query = supabase.from('patients').select('*').eq('user_id', userId)
    
    if (patientName) {
      query = query.eq('patient_name', patientName)
    }
    if (birthDate) {
      query = query.eq('birth_date', birthDate)
    }
    
    const { data: existingPatients, error: patientsError } = await query.maybeSingle()
    
    if (patientsError && patientsError.code !== 'PGRST116') {
      console.error('[saveExamResultToSupabase] Error checking existing patient:', patientsError)
      throw patientsError
    }
    
    if (existingPatients) {
      patientId = existingPatients.id
    } else {
      // 환자 정보가 없으면 새로 생성
      // 이름과 생년월일은 이미 상위에서 검증됨
      const patientData = {
        user_id: userId,
        patient_name: patientName,
        birth_date: birthDate,
        gender: 'M' as const, // 기본값, 추후 개선 필요
      }
      
      const { data: newPatient, error: createError } = await supabase
        .from('patients')
        .insert(patientData)
        .select()
        .single()
      
      if (createError) {
        console.error('[saveExamResultToSupabase] Error creating patient:', createError)
        throw createError
      }
      
      patientId = newPatient.id
    }

    // 2. 데이터 변환
    const commonData: Record<string, string | number | undefined> = {}
    
    // 시력 데이터
    if ('vision' in examData) {
      if (examData.vision.od.naked) commonData.od_visual_acuity = examData.vision.od.naked
      if (examData.vision.od.corrected) commonData.od_corrected_visual = examData.vision.od.corrected
      if (examData.vision.os.naked) commonData.os_visual_acuity = examData.vision.os.naked
      if (examData.vision.os.corrected) commonData.os_corrected_visual = examData.vision.os.corrected
    }
    
    // 안압 데이터
    if ('iop' in examData) {
      if (examData.iop.od) commonData.od_iop = Number(examData.iop.od)
      if (examData.iop.os) commonData.os_iop = Number(examData.iop.os)
    }

    // 3. 검진 타입별 특화 데이터 준비
    let specificData: Record<string, string | boolean | undefined> = {}
    
    switch (examType) {
      case 'diabetic':
        const diabeticData = examData as DiabeticData
        // additional 필드에서 황반부종 여부 확인
        const odMacularEdema = diabeticData.fundus.od.additional?.includes('황반부종') || false
        const osMacularEdema = diabeticData.fundus.os.additional?.includes('황반부종') || false
        
        specificData = {
          od_stage: diabeticData.fundus.od.stage,
          os_stage: diabeticData.fundus.os.stage,
          od_macular_edema: odMacularEdema,
          os_macular_edema: osMacularEdema,
        }
        break
        
      case 'hypertension':
        const hypertensionData = examData as HypertensionData
        // stage 값에서 숫자만 추출 (1기, 2기 -> 1, 2)
        const extractStageNumber = (stage: string): string => {
          const match = stage.match(/(\d)/)
          return match ? match[1] : '1' // 기본값 1
        }
        specificData = {
          od_stage: extractStageNumber(hypertensionData.fundus.od.stage),
          os_stage: extractStageNumber(hypertensionData.fundus.os.stage),
          // hypertension_retinopathy_exam 테이블에는 stage 필드만 있음
        }
        break
        
      case 'comprehensive':
        const comprehensiveData = examData as ComprehensiveData
        // comprehensive_eye_exam 테이블에는 risk_level과 additional_tests(jsonb) 필드만 있음
        specificData = {
          risk_level: comprehensiveData.summary.riskLevel,
          additional_tests: {
            main_findings: comprehensiveData.summary.mainFindings,
            follow_up: comprehensiveData.summary.followUp,
            comprehensive_finding: comprehensiveData.summary.comprehensiveFinding,
            refraction: comprehensiveData.basicExam.refraction,
            external_eye: comprehensiveData.basicExam.externalEye,
            lens: comprehensiveData.basicExam.lens,
            fundus: comprehensiveData.basicExam.fundus,
            topography: comprehensiveData.detailedExam.topography,
            oct: comprehensiveData.detailedExam.oct,
            visual_field: comprehensiveData.detailedExam.visualField,
            sono: comprehensiveData.detailedExam.sono,
          }
        }
        break
    }

    // 4. Supabase에 저장
    const examTypeMap = {
      'diabetic': 'diabetes',
      'hypertension': 'hypertension', 
      'comprehensive': 'comprehensive'
    } as const
    
    // Supabase 클라이언트 사용하여 직접 저장
    // 1. 공통 검진 데이터 저장
    console.log('[saveExamResultToSupabase] Saving common exam data...', {
      patient_id: patientId,
      created_by: userId,
      exam_date: examDate,
      exam_type: examTypeMap[examType],
      commonData
    });
    
    const { data: examCommonData, error: commonError } = await supabase
      .from('exam_common')
      .insert({
        patient_id: patientId,
        created_by: userId,
        exam_date: examDate,
        exam_type: examTypeMap[examType],
        ...commonData,
        status: 'draft',
      })
      .select()
      .single()
    
    if (commonError) {
      console.error('[saveExamResultToSupabase] Error saving common data:', commonError)
      throw commonError
    }

    // 2. 검사 타입별 특화 데이터 저장
    console.log('[saveExamResultToSupabase] Saving specific exam data for type:', examType);
    console.log('[saveExamResultToSupabase] Specific data:', specificData);
    
    switch (examType) {
      case 'diabetic':
        const { error: diabetesError } = await supabase
          .from('diabetic_retinopathy_exam')
          .insert({
            exam_common_id: examCommonData.id,
            ...specificData,
          })
        if (diabetesError) throw diabetesError
        break
        
      case 'hypertension':
        const { error: hypertensionError } = await supabase
          .from('hypertension_retinopathy_exam')
          .insert({
            exam_common_id: examCommonData.id,
            ...specificData,
          })
        if (hypertensionError) throw hypertensionError
        break
        
      case 'comprehensive':
        const { error: comprehensiveError } = await supabase
          .from('comprehensive_eye_exam')
          .insert({
            exam_common_id: examCommonData.id,
            ...specificData,
          })
        if (comprehensiveError) throw comprehensiveError
        break
    }
    
    console.log('[saveExamResultToSupabase] Exam saved successfully!');
    
  } catch (error) {
    console.error('[saveExamResultToSupabase] Failed to save to Supabase:', error);
    console.error('[saveExamResultToSupabase] Error details:', JSON.stringify(error, null, 2));
    throw error
  }
}