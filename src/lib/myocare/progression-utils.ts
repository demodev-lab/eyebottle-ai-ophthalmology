import { Tables } from '@/types/supabase';
import { TreatmentArea } from '@/types/chart-props';
import { TREATMENT_COLORS_SOLID } from '@/constants';
import { TreatmentMethod } from '@/types/database';
import { calculateAge, calculateProgressionRateSupabase } from '@/lib/calculations';

// MyopiaRecordWithData 타입 정의
type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

// 최근 2개 방문을 기준으로 진행률 계산
export function getLatestProgression(
  visits: MyopiaRecordWithData[],
  settings: Tables<'myopia_threshold_settings'>
) {
  if (visits.length < 2 || !settings) {
    return null;
  }

  // 날짜 기준 정렬 (오래된 것부터)
  const sortedVisits = [...visits].sort((a, b) => 
    new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
  );

  // 최근 2개 방문 사용
  const recentVisits = sortedVisits.slice(-2);
  return calculateProgressionRateSupabase(recentVisits, settings);
}

// 진행률 데이터 포맷팅
export function formatProgressionData(progression: ReturnType<typeof calculateProgressionRateSupabase> | null) {
  if (!progression) {
    return {
      seOdText: '-',
      seOsText: '-',
      alOdText: '-',
      alOsText: '-',
      hasProgression: false
    };
  }

  return {
    seOdText: progression.se_od !== undefined ? `${progression.se_od.toFixed(2)} D/yr` : '-',
    seOsText: progression.se_os !== undefined ? `${progression.se_os.toFixed(2)} D/yr` : '-',
    alOdText: progression.al_od !== undefined ? `${progression.al_od.toFixed(2)} mm/yr` : '-',
    alOsText: progression.al_os !== undefined ? `${progression.al_os.toFixed(2)} mm/yr` : '-',
    hasProgression: true
  };
}

// hex 색상을 rgba로 변환
export function hexToRgba(hex: string, opacity: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${opacity})` : 
    hex;
}

// 치료 구간 계산
export function calculateTreatmentAreas(
  visits: MyopiaRecordWithData[],
  patient: Tables<'patients'>
): TreatmentArea[] {
  const areas: TreatmentArea[] = [];
  if (visits.length < 1 || !patient) return areas;

  // 날짜 기준 정렬 (오래된 것부터)
  const sortedVisits = [...visits].sort((a, b) => 
    new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
  );

  // 각 방문 간의 치료 구간 계산
  for (let i = 0; i < sortedVisits.length - 1; i++) {
    const currentVisit = sortedVisits[i];
    const nextVisit = sortedVisits[i + 1];
    const currentTreatment = currentVisit.myopia_treatments?.[0];
    
    // 치료방법이 없으면 기본값 사용
    const treatmentMethod = currentTreatment?.treatment_method;
    
    if (treatmentMethod) {
      const startAge = calculateAge(patient.birth_date, currentVisit.exam_date);
      const endAge = calculateAge(patient.birth_date, nextVisit.exam_date);
      
      const treatmentColor = TREATMENT_COLORS_SOLID[treatmentMethod as TreatmentMethod];
      const fillColor = treatmentColor ? hexToRgba(treatmentColor, 0.15) : 'rgba(240, 240, 240, 0.15)';
      
      areas.push({
        x1: startAge,
        x2: endAge,
        fill: fillColor,
        opacity: 1,
        key: `area-${i}`,
        treatment: treatmentMethod,
      });
    }
  }

  // 마지막 치료 구간 (마지막 검사부터 현재까지)
  const lastVisit = sortedVisits[sortedVisits.length - 1];
  const lastTreatment = lastVisit.myopia_treatments?.[0];
  const lastTreatmentMethod = lastTreatment?.treatment_method;
  
  if (lastTreatmentMethod) {
    const startAge = calculateAge(patient.birth_date, lastVisit.exam_date);
    const currentAge = calculateAge(patient.birth_date);
    
    const treatmentColor = TREATMENT_COLORS_SOLID[lastTreatmentMethod as TreatmentMethod];
    const fillColor = treatmentColor 
      ? hexToRgba(treatmentColor, 0.25) // 현재 치료 중이므로 약간 더 진하게
      : 'rgba(240, 240, 240, 0.25)';
    
    areas.push({
      x1: startAge,
      x2: currentAge,
      fill: fillColor,
      opacity: 1,
      key: `area-last`,
      treatment: lastTreatmentMethod,
      isCurrent: true,
    });
  }

  return areas;
}

// EMR 템플릿 생성 헬퍼
export function generateEMRSummary(
  patient: Tables<'patients'>,
  visits: MyopiaRecordWithData[],
  progression: ReturnType<typeof calculateProgressionRateSupabase> | null,
  settings: Tables<'emr_template_settings'> | null
): string {
  if (!patient || visits.length === 0) {
    return '검사 데이터가 없습니다.';
  }

  if (!settings) {
    return '⚠️ EMR 설정을 불러올 수 없습니다.';
  }

  const variables = (settings.template_variables || []) as string[];
  
  if (!Array.isArray(variables) || variables.length === 0) {
    return '⚠️ EMR 템플릿 변수가 선택되지 않았습니다.\n설정에서 EMR 템플릿 변수를 선택해주세요.';
  }

  // 최신 방문 데이터
  const sortedVisits = [...visits].sort((a, b) => 
    new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
  );
  const latestVisit = sortedVisits[0];
  const latestOdData = latestVisit.myopia_eye_data?.find(e => e.eye_type === 'OD');
  const latestOsData = latestVisit.myopia_eye_data?.find(e => e.eye_type === 'OS');
  const latestTreatment = latestVisit.myopia_treatments?.[0];

  let template = '';

  // 치료방법
  if (variables.includes('[치료방법]')) {
    const treatmentMethod = latestTreatment?.treatment_method;
    template += `치료방법: ${treatmentMethod || '미지정'}\n\n`;
  }

  // SE 정보
  if (variables.includes('[등가구면 굴절력]')) {
    const odSE = latestOdData?.se;
    const osSE = latestOsData?.se;
    template += `우안 등가구면 굴절력: ${odSE !== undefined && odSE !== null ? odSE.toFixed(2) : 'N/A'} D / `;
    template += `좌안 등가구면 굴절력: ${osSE !== undefined && osSE !== null ? osSE.toFixed(2) : 'N/A'} D\n`;
  }

  // AL 정보
  if (variables.includes('[안축장]')) {
    const odAL = latestOdData?.axial_length;
    const osAL = latestOsData?.axial_length;
    template += `우안 안축장: ${odAL !== undefined && odAL !== null ? odAL.toFixed(2) : 'N/A'} mm / `;
    template += `좌안 안축장: ${osAL !== undefined && osAL !== null ? osAL.toFixed(2) : 'N/A'} mm\n`;
  }

  // 진행속도
  if (progression) {
    if (variables.includes('[SE 진행속도]')) {
      template += '\nSE 연간 진행속도:\n';
      template += `우안: ${progression.se_od !== undefined ? progression.se_od.toFixed(2) : 'N/A'} D/yr / `;
      template += `좌안: ${progression.se_os !== undefined ? progression.se_os.toFixed(2) : 'N/A'} D/yr\n`;
    }

    if (variables.includes('[AL 진행속도]')) {
      template += '\nAL 연간 진행속도:\n';
      template += `우안: ${progression.al_od !== undefined ? progression.al_od.toFixed(2) : 'N/A'} mm/yr / `;
      template += `좌안: ${progression.al_os !== undefined ? progression.al_os.toFixed(2) : 'N/A'} mm/yr\n`;
    }
  }

  // 안경처방
  if (variables.includes('[안경처방]') && latestTreatment?.new_prescription) {
    template += '\n당일 안경처방함';
  }

  // 사용자 경과 문구
  if (variables.includes('[사용자 경과 문구]') && settings.custom_comment) {
    template += `\n${settings.custom_comment}`;
  }

  return template.trim();
}