/**
 * Supabase 관련 상수 정의
 */

// 에러 메시지
export const ERROR_MESSAGES = {
  NO_USER: '사용자 정보를 찾을 수 없습니다.',
  NO_PATIENT: '환자 정보를 찾을 수 없습니다.',
  PATIENT_CREATE_FAILED: '환자 등록에 실패했습니다.',
  PATIENT_UPDATE_FAILED: '환자 정보 수정에 실패했습니다.',
  PATIENT_DELETE_FAILED: '환자 삭제에 실패했습니다.',
  EXAM_SAVE_FAILED: '검사 결과 저장에 실패했습니다.',
  EXAM_LOAD_FAILED: '검사 결과 조회에 실패했습니다.',
  DB_CONNECTION_FAILED: '데이터베이스 연결에 실패했습니다.',
  PERMISSION_DENIED: '권한이 없습니다.',
} as const;

// 로그 프리픽스
export const LOG_PREFIX = {
  CONTEXT: '[Patients Context]',
  STORAGE: '[Supabase Storage]',
  AUTH: '[Supabase Auth]',
  EXAM: '[Exam Results]',
  MYOPIA: '[MyoCare]',
} as const;

// 기본값
export const DEFAULTS = {
  MAX_RECENT_EXAMS: 10,
  DEFAULT_GENDER: 'M' as const,
  EXAM_LIST_LIMIT: 10,
  PATIENT_LIST_LIMIT: 100,
} as const;

// 컨텍스트 타입
export const CONTEXTS = {
  MYOPIA: 'myopia',
  EXAM: 'exam',
  ALL: 'all',
} as const;

// 검진 타입 라벨
export const EXAM_TYPE_LABELS = {
  diabetes: '당뇨망막병증',
  hypertension: '고혈압망막병증',
  comprehensive: '눈종합검진',
} as const;