// 최근 검진 결과 저장/조회 로직
// 추후 Supabase로 마이그레이션 가능하도록 Promise 기반으로 작성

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
    
    console.log('검진 결과 저장 완료:', {
      id: newExam.id,
      examType: newExam.examType,
      patientName: newExam.patientName
    })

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
    
    console.log('검진 결과 삭제 완료:', examId)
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