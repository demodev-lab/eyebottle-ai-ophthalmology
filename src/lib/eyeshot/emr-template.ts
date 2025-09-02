/**
 * EyeShot EMR 템플릿 생성 모듈
 * 주사 기록을 EMR 텍스트로 변환
 */

import { EyeShotPatient, EyeShotInjection, DrugType, DiseaseType } from '@/types/eyeshot-database';

// EMR 템플릿 변수 타입
export interface EMRTemplateVariables {
  patientName: string;
  patientGender: string;
  patientAge: number;
  chartNumber?: string;
  injectionDate: string;
  eye: string;
  eyeKorean: string;
  drug: DrugType;
  drugKorean: string;
  disease: DiseaseType;
  diseaseKorean: string;
  sessionCount: number;
  visualAcuity?: number;
  cmt?: number;
  hba1c?: number;
  insuranceType: string;
  insuranceKorean: string;
  notes?: string;
}

// 기본 EMR 템플릿
export const DEFAULT_EMR_TEMPLATE = `[주사 기록]
환자명: {patientName} ({patientGender}, {patientAge}세)
차트번호: {chartNumber}
주사일: {injectionDate}
주사 부위: {eyeKorean}
약물: {drugKorean}
질환: {diseaseKorean}
회차: {sessionCount}회

[검사 결과]
시력: {visualAcuity}
CMT: {cmt}μm

[보험 정보]
구분: {insuranceKorean}`;

// 약물 한글명 매핑
export const DRUG_KOREAN_NAMES: Record<DrugType, string> = {
  [DrugType.AVASTIN]: '아바스틴',
  [DrugType.EYLEA]: '아일리아', 
  [DrugType.LUCENTIS]: '루센티스',
  [DrugType.BEOVU]: '베오뷰',
  [DrugType.VABYSMO]: '바비스모',
  [DrugType.OZURDEX]: '오저덱스',
  [DrugType.TRIESENCE]: '트리에센스',
  [DrugType.ILUVIEN]: '일루비엔',
  [DrugType.JETREA]: '제트레아'
};

// 질환 한글명 매핑
export const DISEASE_KOREAN_NAMES: Record<DiseaseType, string> = {
  [DiseaseType.AMD]: '습성 나이관련 황반변성',
  [DiseaseType.DME]: '당뇨황반부종',
  [DiseaseType.BRVO]: '분지망막정맥폐쇄',
  [DiseaseType.CRVO]: '중심망막정맥폐쇄',
  [DiseaseType.mCNV]: '근시성 맥락막신생혈관',
  [DiseaseType.CSC]: '중심장액맥락망막병증'
};

// 보험 타입 한글명 매핑
export const INSURANCE_KOREAN_NAMES = {
  covered: '급여',
  special: '특례',
  uncovered: '비급여',
  protected: '보호환자'
};

// 눈 한글명 매핑
export const EYE_KOREAN_NAMES = {
  OD: '우안',
  OS: '좌안', 
  OU: '양안'
};

/**
 * 환자 나이 계산
 */
export function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * EMR 템플릿 변수 생성
 */
export function createEMRVariables(
  patient: EyeShotPatient, 
  injection: EyeShotInjection
): EMRTemplateVariables {
  const age = calculateAge(patient.birth_date);
  
  return {
    patientName: patient.name,
    patientGender: patient.gender === 'M' ? '남' : '여',
    patientAge: age,
    chartNumber: patient.chart_number || '미등록',
    injectionDate: injection.injection_date,
    eye: injection.eye,
    eyeKorean: EYE_KOREAN_NAMES[injection.eye as keyof typeof EYE_KOREAN_NAMES],
    drug: injection.drug,
    drugKorean: DRUG_KOREAN_NAMES[injection.drug],
    disease: injection.disease,
    diseaseKorean: DISEASE_KOREAN_NAMES[injection.disease],
    sessionCount: injection.session_count || 1,
    visualAcuity: injection.visual_acuity,
    cmt: injection.cmt,
    hba1c: injection.hba1c,
    insuranceType: injection.insurance_type,
    insuranceKorean: INSURANCE_KOREAN_NAMES[injection.insurance_type as keyof typeof INSURANCE_KOREAN_NAMES],
    notes: injection.notes
  };
}

/**
 * 템플릿 변수 치환
 */
export function replaceTemplateVariables(template: string, variables: EMRTemplateVariables): string {
  let result = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      result = result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    }
  });
  
  // 미사용 변수 제거
  result = result.replace(/{[^}]+}/g, '');
  
  return result.trim();
}

/**
 * EMR 텍스트 생성 (메인 함수)
 */
export function generateEMRText(
  patient: EyeShotPatient, 
  injection: EyeShotInjection,
  customTemplate?: string
): string {
  const variables = createEMRVariables(patient, injection);
  const template = customTemplate || DEFAULT_EMR_TEMPLATE;
  
  return replaceTemplateVariables(template, variables);
}
