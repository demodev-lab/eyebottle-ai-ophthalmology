import { calculateAge } from '@/lib/utils';
import { calculateSE } from '@/lib/calculations';
import { calculateRecentProgression } from '@/lib/myocare/progression-calculator';
import { assessOverallRisk, getRiskText } from '@/lib/myocare/risk-assessment';
import { TreatmentMethod, TREATMENT_METHOD_LABELS } from '@/types/database';
import type { EMRGeneratorParams } from '@/types/myopia';

/**
 * EMR 텍스트 생성 함수
 * 환자 정보, 방문 기록, 템플릿 설정을 기반으로 EMR 텍스트를 생성합니다.
 */
export function generateEMRText({
  patient,
  visits,
  emrSettings,
  thresholdSettings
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
  
  // 진행 위험도
  if (variables.includes('[진행위험도]')) {
    emrText += '\n진행 위험도: [진행위험도]\n';
  }
  
  // 안경처방
  if (variables.includes('[안경처방]')) {
    const latestTreatment = visits[0]?.myopia_treatments?.[0];
    if (latestTreatment?.new_prescription) {
      emrText += '\n당일 안경처방함';
    }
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

  // 진행률 계산 - 통합 함수 사용
  const progression = calculateRecentProgression(visits);
  const progressionData = {
    od_se_rate: progression.se_od,
    os_se_rate: progression.se_os,
    od_al_rate: progression.al_od,
    os_al_rate: progression.al_os
  };
  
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
  
  // 위험도 정보
  if (variables.includes('[진행위험도]')) {
    const riskLevel = assessOverallRisk(latestVisit, progression, thresholdSettings);
    variableMap['[진행위험도]'] = getRiskText(riskLevel);
  }

  // 우안 데이터
  if (latestOdData) {
    // SE 계산 - 템플릿에서 사용하는 변수명에 맞춤
    const odSE = calculateSE(latestOdData.sphere, latestOdData.cylinder);
    if (odSE !== undefined) {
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
    const osSE = calculateSE(latestOsData.sphere, latestOsData.cylinder);
    if (osSE !== undefined) {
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