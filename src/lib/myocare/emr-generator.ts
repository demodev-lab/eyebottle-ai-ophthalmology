import { calculateAge } from '@/lib/utils';
import { calculateSE } from '@/lib/calculations';
import { TreatmentMethod, TREATMENT_METHOD_LABELS } from '@/types/database';
import type { Tables } from '@/types/supabase';
import { differenceInDays } from 'date-fns';
import { DATE_CONSTANTS } from '@/constants';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

type PatientWithTreatment = Tables<'patients'> & {
  current_treatment?: {
    treatment_methods?: string[];
  };
};

interface EMRGeneratorParams {
  patient: PatientWithTreatment;
  visits: MyopiaRecordWithData[];
  emrSettings: Tables<'emr_template_settings'>;
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
}

/**
 * EMR 텍스트 생성 함수
 * 환자 정보, 방문 기록, 템플릿 설정을 기반으로 EMR 텍스트를 생성합니다.
 */
export function generateEMRText({
  patient,
  visits,
  emrSettings,
  // thresholdSettings는 향후 템플릿 확장 시 사용 예정
  thresholdSettings: _thresholdSettings
}: EMRGeneratorParams): string {
  console.log('[EMR Generator] Starting EMR text generation');
  console.log('[EMR Generator] EMR Settings:', emrSettings);
  
  if (!patient || visits.length === 0 || !emrSettings) {
    console.log('[EMR Generator] Missing required data for EMR generation');
    return '';
  }

  // DB에 template 컬럼이 없으므로 template_variables를 기반으로 템플릿 생성
  const variables = (emrSettings.template_variables || []) as string[];
  console.log('[EMR Generator] Variables:', variables);
  
  // 템플릿이 없으면 변수를 기반으로 동적 생성
  let emrText = '';
  
  // 치료방법
  if (variables.includes('[치료방법]')) {
    emrText += '치료방법: [치료방법]\n\n';
  }
  
  // SE 정보
  if (variables.includes('[등가구면 굴절력]') || variables.includes('[등가구면굴절력]')) {
    emrText += '우안 S.E.: [SE_OD] D / 좌안 S.E.: [SE_OS] D\n';
  }
  
  // AL 정보
  if (variables.includes('[안축장]')) {
    emrText += '우안 안축장: [AL_OD] mm / 좌안 안축장: [AL_OS] mm\n';
  }
  
  // 진행속도
  const hasSEProgress = variables.includes('[SE 진행속도]');
  const hasALProgress = variables.includes('[AL 진행속도]');
  
  if (hasSEProgress || hasALProgress) {
    emrText += '\n연간 진행속도:\n';
    
    if (hasSEProgress) {
      emrText += '우안 S.E.: [SE_PROGRESS_OD] D/yr / 좌안 S.E.: [SE_PROGRESS_OS] D/yr\n';
    }
    
    if (hasALProgress) {
      emrText += '우안 A.L.: [AL_PROGRESS_OD] mm/yr / 좌안 A.L.: [AL_PROGRESS_OS] mm/yr\n';
    }
  }
  
  // 안경처방
  if (variables.includes('[안경처방]')) {
    emrText += '\n당일 안경처방함';
  }
  
  // 사용자 경과 문구
  if (variables.includes('[사용자 경과 문구]')) {
    emrText += '\n[사용자 경과 문구]';
  }
  
  console.log('[EMR Generator] Generated template:', emrText);
  
  // 최신 방문 기록
  const latestVisit = visits[0];
  const latestOdData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const latestOsData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS');

  // 진행률 계산 - 테이블과 동일한 로직 사용
  const progressionData: {
    od_se_rate?: number;
    os_se_rate?: number;
    od_al_rate?: number;
    os_al_rate?: number;
  } = {};
  
  // 최소 2개 이상의 방문 기록이 있어야 진행률 계산 가능
  if (visits.length >= 2) {
    // 가장 최근 두 방문을 사용하여 진행률 계산
    const currentVisit = visits[0];
    const prevVisit = visits[1];
    
    const prevDate = new Date(prevVisit.exam_date);
    const currentDate = new Date(currentVisit.exam_date);
    const daysDiff = differenceInDays(currentDate, prevDate);
    
    console.log('[EMR Generator] Calculating progression between visits:', {
      current: currentVisit.exam_date,
      prev: prevVisit.exam_date,
      daysDiff
    });
    
    // 최소 30일 이상의 간격이 있어야 진행률 계산
    if (daysDiff >= DATE_CONSTANTS.MIN_EXAM_INTERVAL_DAYS) {
      const yearsDiff = daysDiff / DATE_CONSTANTS.DAYS_IN_YEAR;
      
      const prevOdData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const prevOsData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
      const currentOdData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const currentOsData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
      
      // SE 진행 속도 계산
      if (prevOdData && currentOdData && 
          typeof prevOdData.sphere === 'number' && typeof prevOdData.cylinder === 'number' &&
          typeof currentOdData.sphere === 'number' && typeof currentOdData.cylinder === 'number') {
        const prevOdSE = calculateSE(prevOdData.sphere, prevOdData.cylinder);
        const currentOdSE = calculateSE(currentOdData.sphere, currentOdData.cylinder);
        progressionData.od_se_rate = (currentOdSE - prevOdSE) / yearsDiff;
      }
      
      if (prevOsData && currentOsData && 
          typeof prevOsData.sphere === 'number' && typeof prevOsData.cylinder === 'number' &&
          typeof currentOsData.sphere === 'number' && typeof currentOsData.cylinder === 'number') {
        const prevOsSE = calculateSE(prevOsData.sphere, prevOsData.cylinder);
        const currentOsSE = calculateSE(currentOsData.sphere, currentOsData.cylinder);
        progressionData.os_se_rate = (currentOsSE - prevOsSE) / yearsDiff;
      }
      
      // AL 진행 속도 계산
      if (prevOdData?.axial_length && currentOdData?.axial_length) {
        progressionData.od_al_rate = (currentOdData.axial_length - prevOdData.axial_length) / yearsDiff;
      }
      
      if (prevOsData?.axial_length && currentOsData?.axial_length) {
        progressionData.os_al_rate = (currentOsData.axial_length - prevOsData.axial_length) / yearsDiff;
      }
    }
  }
  
  console.log('[EMR Generator] Progression data:', progressionData);

  // 변수 매핑 생성
  const variableMap: Record<string, string> = {};

  // 환자 정보
  variableMap['[환자명]'] = patient.patient_name || '';
  variableMap['[생년월일]'] = patient.birth_date || '';
  variableMap['[나이]'] = patient.birth_date ? `${calculateAge(patient.birth_date)}세` : '';
  
  // 검사 정보
  variableMap['[검사일]'] = latestVisit.examination_date || '';
  variableMap['[다음 방문일]'] = latestVisit.next_visit_date || '미정';
  
  // 위험도 정보 (필요시 추가 가능)

  // 우안 데이터
  if (latestOdData) {
    // SE 계산 - 템플릿에서 사용하는 변수명에 맞춤
    if (typeof latestOdData.sphere === 'number' && typeof latestOdData.cylinder === 'number') {
      const odSE = latestOdData.sphere + (latestOdData.cylinder / 2);
      variableMap['[SE_OD]'] = odSE.toFixed(2);
      variableMap['[우안 SE]'] = odSE.toFixed(2); // 호환성을 위해 둘 다 설정
    }
    
    // 기타 우안 데이터 - 템플릿 변수명에 맞춤
    variableMap['[우안 구면]'] = latestOdData.sphere?.toString() || '';
    variableMap['[우안 난시]'] = latestOdData.cylinder?.toString() || '';
    variableMap['[AL_OD]'] = latestOdData.axial_length?.toString() || '';
    variableMap['[우안 AL]'] = latestOdData.axial_length?.toString() || ''; // 호환성
    variableMap['[우안 시력]'] = latestOdData.visual_acuity || '';
  }

  // 좌안 데이터
  if (latestOsData) {
    // SE 계산 - 템플릿에서 사용하는 변수명에 맞춤
    if (typeof latestOsData.sphere === 'number' && typeof latestOsData.cylinder === 'number') {
      const osSE = latestOsData.sphere + (latestOsData.cylinder / 2);
      variableMap['[SE_OS]'] = osSE.toFixed(2);
      variableMap['[좌안 SE]'] = osSE.toFixed(2); // 호환성을 위해 둘 다 설정
    }
    
    // 기타 좌안 데이터 - 템플릿 변수명에 맞춤
    variableMap['[좌안 구면]'] = latestOsData.sphere?.toString() || '';
    variableMap['[좌안 난시]'] = latestOsData.cylinder?.toString() || '';
    variableMap['[AL_OS]'] = latestOsData.axial_length?.toString() || '';
    variableMap['[좌안 AL]'] = latestOsData.axial_length?.toString() || ''; // 호환성
    variableMap['[좌안 시력]'] = latestOsData.visual_acuity || '';
  }

  // 진행 속도 처리
  if (hasSEProgress) {
    // 템플릿에서 사용하는 개별 변수명으로 설정
    if (progressionData.od_se_rate !== undefined) {
      variableMap['[SE_PROGRESS_OD]'] = progressionData.od_se_rate.toFixed(2);
    } else {
      variableMap['[SE_PROGRESS_OD]'] = 'N/A';
    }
    
    if (progressionData.os_se_rate !== undefined) {
      variableMap['[SE_PROGRESS_OS]'] = progressionData.os_se_rate.toFixed(2);
    } else {
      variableMap['[SE_PROGRESS_OS]'] = 'N/A';
    }
    
    // 통합 텍스트도 제공 (호환성)
    let seProgressText = '';
    if (progressionData.od_se_rate !== undefined && progressionData.os_se_rate !== undefined) {
      seProgressText = `우안 ${progressionData.od_se_rate.toFixed(2)}D/년, 좌안 ${progressionData.os_se_rate.toFixed(2)}D/년`;
    } else if (progressionData.od_se_rate !== undefined) {
      seProgressText = `우안 ${progressionData.od_se_rate.toFixed(2)}D/년`;
    } else if (progressionData.os_se_rate !== undefined) {
      seProgressText = `좌안 ${progressionData.os_se_rate.toFixed(2)}D/년`;
    }
    variableMap['[SE 진행속도]'] = seProgressText || '데이터 부족';
  }

  if (hasALProgress) {
    // 템플릿에서 사용하는 개별 변수명으로 설정
    if (progressionData.od_al_rate !== undefined) {
      variableMap['[AL_PROGRESS_OD]'] = progressionData.od_al_rate.toFixed(2);
    } else {
      variableMap['[AL_PROGRESS_OD]'] = 'N/A';
    }
    
    if (progressionData.os_al_rate !== undefined) {
      variableMap['[AL_PROGRESS_OS]'] = progressionData.os_al_rate.toFixed(2);
    } else {
      variableMap['[AL_PROGRESS_OS]'] = 'N/A';
    }
    
    // 통합 텍스트도 제공 (호환성)
    let alProgressText = '';
    if (progressionData.od_al_rate !== undefined && progressionData.os_al_rate !== undefined) {
      alProgressText = `우안 ${progressionData.od_al_rate.toFixed(2)}mm/년, 좌안 ${progressionData.os_al_rate.toFixed(2)}mm/년`;
    } else if (progressionData.od_al_rate !== undefined) {
      alProgressText = `우안 ${progressionData.od_al_rate.toFixed(2)}mm/년`;
    } else if (progressionData.os_al_rate !== undefined) {
      alProgressText = `좌안 ${progressionData.os_al_rate.toFixed(2)}mm/년`;
    }
    variableMap['[AL 진행속도]'] = alProgressText || '데이터 부족';
  }

  // 치료 방법
  const treatments = latestVisit.myopia_treatments || [];
  const treatmentMethods = treatments
    .map(t => t.treatment_method)
    .filter(Boolean)
    .map(method => TREATMENT_METHOD_LABELS[method as TreatmentMethod] || method)
    .join(', ');
  variableMap['[치료방법]'] = treatmentMethods || '미정';

  // 사용자 경과 문구 처리
  if (variables.includes('[사용자 경과 문구]') && emrSettings.custom_comment) {
    variableMap['[사용자 경과 문구]'] = emrSettings.custom_comment;
  }

  // 템플릿의 모든 변수를 실제 값으로 치환
  console.log('[EMR Generator] Variable map:', variableMap);
  for (const [variable, value] of Object.entries(variableMap)) {
    emrText = emrText.replace(new RegExp(escapeRegExp(variable), 'g'), value);
  }

  console.log('[EMR Generator] EMR text generated successfully:', emrText);
  return emrText;
}

/**
 * 정규식 특수 문자 이스케이프
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * EMR 텍스트를 클립보드에 복사
 */
export async function copyEMRToClipboard(emrText: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(emrText);
    console.log('[EMR Generator] EMR text copied to clipboard');
    return true;
  } catch (err) {
    console.error('[EMR Generator] Failed to copy EMR text:', err);
    return false;
  }
}