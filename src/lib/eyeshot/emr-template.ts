/**
 * EyeShot EMR 템플릿 생성 모듈
 * 주사 기록을 EMR 텍스트로 변환
 */

import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';
import { DRUG_NAMES, DISEASE_NAMES } from './constants';
import { settingsStorage } from './settings-storage';
import {
  getAllInjections,
  getLastInjectionWithDays,
  formatTreatmentHistory,
  analyzeIntervalPattern,
  getInsuranceSummary,
  formatTodayInjection
} from './emr-helpers';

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
  BOTH: '양안'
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
 * 날짜 포맷팅
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ko-KR').replace(/\. /g, '.').replace(/\.$/, '');
}

/**
 * EMR 템플릿 기반 텍스트 생성
 */
export function generateEMRFromTemplate(
  patient: EyeShotPatient, 
  injection: EyeShotInjection,
  userId: string
): string {
  // 사용자 설정 불러오기
  const settings = settingsStorage.getEMRSettings(userId);
  
  if (!settings || settings.selectedVariables.length === 0) {
    // 기본 템플릿 사용
    return generateDefaultEMR(patient, injection);
  }
  
  // 전체 주사 이력 조회
  const allInjections = getAllInjections(patient.id);
  const previousInjections = allInjections.filter(
    inj => new Date(inj.injection_date) < new Date(injection.injection_date)
  );
  
  let template = '';
  const selectedVars = settings.selectedVariables;
  
  // [최근주사요약] - 마지막 주사 정보와 경과일
  if (selectedVars.includes('[최근주사요약]')) {
    const lastInjection = getLastInjectionWithDays(previousInjections);
    if (lastInjection) {
      template += `${lastInjection.eye} ${lastInjection.drug} #${lastInjection.doseNumber} 경과 ${lastInjection.daysSince}\n`;
    }
  }
  
  // [전체치료이력] - 양안 주사 이력
  if (selectedVars.includes('[전체치료이력]')) {
    const history = formatTreatmentHistory(previousInjections);
    template += `${history.od}\n${history.os}\n`;
  }
  
  // 구분선
  if (template && (selectedVars.includes('[주사패턴분석]') || selectedVars.includes('[급여현황]'))) {
    template += '\n';
  }
  
  // [주사패턴분석] - 주사 간격 패턴
  if (selectedVars.includes('[주사패턴분석]')) {
    const pattern = analyzeIntervalPattern(previousInjections);
    if (pattern) {
      template += `주사간격: ${pattern}\n`;
    }
  }
  
  // [급여현황] - 보험 급여 사용 현황
  if (selectedVars.includes('[급여현황]')) {
    const insurance = getInsuranceSummary(previousInjections);
    if (insurance.total > 0) {
      template += `급여 현황: 급여 ${insurance.covered}회/${insurance.total}회 사용`;
      if (insurance.special > 0) {
        template += ` (특례 ${insurance.special}회)`;
      }
      template += '\n';
    }
  }
  
  // 구분선
  if (template && (selectedVars.includes('[치료계획]') || selectedVars.includes('[주사코드]'))) {
    template += '\n';
  }
  
  // [치료계획] - 오늘 주사 및 다음 계획
  if (selectedVars.includes('[치료계획]')) {
    const todayInfo = formatTodayInjection(injection, previousInjections);
    template += `${todayInfo.recommendation}\n`;
  }
  
  // [주사코드] - EMR 입력용 코드
  if (selectedVars.includes('[주사코드]')) {
    const todayInfo = formatTodayInjection(injection, previousInjections);
    template += `${todayInfo.code}\n`;
  }
  
  // 검사 결과 (기존 변수 유지)
  const hasExamResults = selectedVars.includes('[시력정보]') || selectedVars.includes('[CMT수치]');
  if (hasExamResults) {
    template += '\n[검사 결과]\n';
    
    if (selectedVars.includes('[시력정보]') && injection.visual_acuity_od) {
      const vaOd = injection.visual_acuity_od || '-';
      const vaOs = injection.visual_acuity_os || '-';
      template += `시력: OD ${vaOd} / OS ${vaOs}\n`;
    }
    
    if (selectedVars.includes('[CMT수치]') && injection.cmt_od) {
      const cmtOd = injection.cmt_od || '-';
      const cmtOs = injection.cmt_os || '-';
      template += `CMT: OD ${cmtOd}μm / OS ${cmtOs}μm\n`;
    }
  }
  
  // 사용자 메모
  if (selectedVars.includes('[사용자메모]')) {
    const memo = injection.notes || settings.customComment || '';
    if (memo) {
      template += `\n${memo}`;
    }
  }
  
  return template.trim();
}

/**
 * 기본 EMR 텍스트 생성 (설정이 없을 때)
 */
function generateDefaultEMR(
  patient: EyeShotPatient,
  injection: EyeShotInjection
): string {
  const age = calculateAge(patient.birth_date);
  const gender = patient.gender === 'M' ? '남' : '여';
  const eyeKr = EYE_KOREAN_NAMES[injection.injection_eye as keyof typeof EYE_KOREAN_NAMES];
  const drugKr = DRUG_NAMES[injection.drug_type];
  const diseaseKr = DISEASE_NAMES[injection.disease];
  const insuranceKr = injection.is_protected ? '보호환자' : 
                      INSURANCE_KOREAN_NAMES[injection.insurance_type as keyof typeof INSURANCE_KOREAN_NAMES];
  
  let template = `환자명: ${patient.name} (${gender}, ${age}세)
차트번호: ${patient.chart_number || '미등록'}
주사일: ${formatDate(injection.injection_date)}

주사부위: ${eyeKr}(${injection.injection_eye})
약물: ${drugKr} (${injection.drug_type})
진단: ${diseaseKr} (${injection.disease})
주사회차: ${injection.dose_number || 1}회`;

  // 검사 결과가 있으면 추가
  if (injection.visual_acuity_od || injection.cmt_od) {
    template += '\n\n[검사 결과]';
    
    if (injection.visual_acuity_od) {
      const vaOd = injection.visual_acuity_od || '-';
      const vaOs = injection.visual_acuity_os || '-';
      template += `\n시력: OD ${vaOd} / OS ${vaOs}`;
    }
    
    if (injection.cmt_od) {
      const cmtOd = injection.cmt_od || '-';
      const cmtOs = injection.cmt_os || '-';
      template += `\nCMT: OD ${cmtOd}μm / OS ${cmtOs}μm`;
    }
  }
  
  template += `\n\n보험구분: ${insuranceKr}`;
  
  if (injection.notes) {
    template += `\n\n${injection.notes}`;
  }
  
  return template;
}

/**
 * 샘플 EMR 텍스트 생성 (미리보기용)
 */
export function generateSampleEMR(selectedVariables: string[], customComment: string): string {
  let template = '';
  
  // [최근주사요약] - 마지막 주사 정보와 경과일
  if (selectedVariables.includes('[최근주사요약]')) {
    template += '우 Eylea #31 경과 6주\n';
  }
  
  // [전체치료이력] - 양안 주사 이력
  if (selectedVariables.includes('[전체치료이력]')) {
    template += '우 nAMD: Ava x2, Beo x3, 8mg x2, Eyl x31 (총 38회)\n';
    template += '좌 정상\n';
  }
  
  // 구분선
  if (template && (selectedVariables.includes('[주사패턴분석]') || selectedVariables.includes('[급여현황]'))) {
    template += '\n';
  }
  
  // [주사패턴분석] - 주사 간격 패턴
  if (selectedVariables.includes('[주사패턴분석]')) {
    template += '주사간격: 6w 유지\n';
  }
  
  // [급여현황] - 보험 급여 사용 현황
  if (selectedVariables.includes('[급여현황]')) {
    template += '급여 현황: 급여 30회/36회 사용\n';
  }
  
  // 구분선
  if (template && (selectedVariables.includes('[치료계획]') || selectedVariables.includes('[주사코드]'))) {
    template += '\n';
  }
  
  // [치료계획] - 오늘 주사 및 다음 계획
  if (selectedVariables.includes('[치료계획]')) {
    template += 'rec) OD Eylea #32 then 6w\n';
  }
  
  // [주사코드] - EMR 입력용 코드
  if (selectedVariables.includes('[주사코드]')) {
    template += 'IVEY (OD - 32회)\n';
  }
  
  // 검사 결과
  const hasExamResults = selectedVariables.includes('[시력정보]') || selectedVariables.includes('[CMT수치]');
  if (hasExamResults) {
    template += '\n[검사 결과]\n';
    
    if (selectedVariables.includes('[시력정보]')) {
      template += '시력: OD 0.5 / OS 0.7\n';
    }
    
    if (selectedVariables.includes('[CMT수치]')) {
      template += 'CMT: OD 285μm / OS 312μm\n';
    }
  }
  
  // 사용자 메모
  if (selectedVariables.includes('[사용자메모]')) {
    const memo = customComment || '4주 뒤 경과관찰, OCT 및 시력검사 시행 예정';
    template += '\n' + memo;
  }
  
  return template.trim();
}