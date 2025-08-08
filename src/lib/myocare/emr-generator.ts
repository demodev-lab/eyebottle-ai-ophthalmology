import { calculateAge } from '@/lib/utils';
import { calculateProgressionRateSupabase } from '@/lib/calculations';
import { TreatmentMethod, TREATMENT_METHOD_LABELS } from '@/types/database';
import type { Tables } from '@/types/supabase';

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
  thresholdSettings
}: EMRGeneratorParams): string {
  console.log('[EMR Generator] Starting EMR text generation');
  
  if (!patient || visits.length === 0 || !emrSettings) {
    console.log('[EMR Generator] Missing required data for EMR generation');
    return '';
  }

  let emrText = emrSettings.template_content || '';
  const variables = (emrSettings.template_variables || []) as any[];
  
  // 최신 방문 기록
  const latestVisit = visits[0];
  const latestOdData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const latestOsData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS');

  // 진행률 계산을 위한 최근 10개 방문 기록
  const recentVisits = visits.slice(-10);
  const progression = recentVisits.length >= 2 && thresholdSettings 
    ? calculateProgressionRateSupabase(recentVisits, thresholdSettings) 
    : null;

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
  if (progression) {
    const riskLabels = {
      'NORMAL': '정상',
      'LOW': '저위험',
      'MEDIUM': '중등도위험',
      'HIGH': '고위험',
      'VERY_HIGH': '초고위험'
    };
    variableMap['[위험도]'] = riskLabels[progression.riskLevel] || progression.riskLevel;
  }

  // 우안 데이터
  if (latestOdData) {
    // SE 계산
    if (typeof latestOdData.sphere === 'number' && typeof latestOdData.cylinder === 'number') {
      const odSE = latestOdData.sphere + (latestOdData.cylinder / 2);
      variableMap['[우안 SE]'] = odSE.toFixed(2);
    }
    
    // 기타 우안 데이터
    variableMap['[우안 구면]'] = latestOdData.sphere?.toString() || '';
    variableMap['[우안 난시]'] = latestOdData.cylinder?.toString() || '';
    variableMap['[우안 AL]'] = latestOdData.axial_length?.toString() || '';
    variableMap['[우안 시력]'] = latestOdData.visual_acuity || '';
  }

  // 좌안 데이터
  if (latestOsData) {
    // SE 계산
    if (typeof latestOsData.sphere === 'number' && typeof latestOsData.cylinder === 'number') {
      const osSE = latestOsData.sphere + (latestOsData.cylinder / 2);
      variableMap['[좌안 SE]'] = osSE.toFixed(2);
    }
    
    // 기타 좌안 데이터
    variableMap['[좌안 구면]'] = latestOsData.sphere?.toString() || '';
    variableMap['[좌안 난시]'] = latestOsData.cylinder?.toString() || '';
    variableMap['[좌안 AL]'] = latestOsData.axial_length?.toString() || '';
    variableMap['[좌안 시력]'] = latestOsData.visual_acuity || '';
  }

  // 진행 속도 (선택적)
  const hasSEProgress = variables.includes('[SE 진행속도]');
  const hasALProgress = variables.includes('[AL 진행속도]');

  if (progression) {
    if (hasSEProgress) {
      let seProgressText = '';
      if (progression.od_se_rate !== undefined && progression.os_se_rate !== undefined) {
        seProgressText = `우안 ${progression.od_se_rate.toFixed(2)}D/년, 좌안 ${progression.os_se_rate.toFixed(2)}D/년`;
      } else if (progression.od_se_rate !== undefined) {
        seProgressText = `우안 ${progression.od_se_rate.toFixed(2)}D/년`;
      } else if (progression.os_se_rate !== undefined) {
        seProgressText = `좌안 ${progression.os_se_rate.toFixed(2)}D/년`;
      }
      variableMap['[SE 진행속도]'] = seProgressText || '데이터 부족';
    }

    if (hasALProgress) {
      let alProgressText = '';
      if (progression.od_al_rate !== undefined && progression.os_al_rate !== undefined) {
        alProgressText = `우안 ${progression.od_al_rate.toFixed(2)}mm/년, 좌안 ${progression.os_al_rate.toFixed(2)}mm/년`;
      } else if (progression.od_al_rate !== undefined) {
        alProgressText = `우안 ${progression.od_al_rate.toFixed(2)}mm/년`;
      } else if (progression.os_al_rate !== undefined) {
        alProgressText = `좌안 ${progression.os_al_rate.toFixed(2)}mm/년`;
      }
      variableMap['[AL 진행속도]'] = alProgressText || '데이터 부족';
    }
  } else {
    if (hasSEProgress) variableMap['[SE 진행속도]'] = '데이터 부족';
    if (hasALProgress) variableMap['[AL 진행속도]'] = '데이터 부족';
  }

  // 치료 방법
  const treatments = latestVisit.myopia_treatments || [];
  const treatmentMethods = treatments
    .map(t => t.treatment_method)
    .filter(Boolean)
    .map(method => TREATMENT_METHOD_LABELS[method as TreatmentMethod] || method)
    .join(', ');
  variableMap['[치료방법]'] = treatmentMethods || '미정';

  // 템플릿의 모든 변수를 실제 값으로 치환
  for (const [variable, value] of Object.entries(variableMap)) {
    emrText = emrText.replace(new RegExp(escapeRegExp(variable), 'g'), value);
  }

  console.log('[EMR Generator] EMR text generated successfully');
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