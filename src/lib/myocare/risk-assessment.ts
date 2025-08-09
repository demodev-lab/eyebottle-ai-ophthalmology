import { RiskLevel } from '@/types/database';
import type { Tables } from '@/types/supabase';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

interface RiskAssessmentResult {
  riskLevel: RiskLevel;
  reasons: string[];
  recommendations: string[];
}

/**
 * 환자의 위험도를 평가합니다.
 * SE, AL, 진행 속도 등을 종합적으로 고려합니다.
 */
export function assessRisk(
  visits: MyopiaRecordWithData[],
  thresholdSettings: Tables<'myopia_threshold_settings'> | null
): RiskAssessmentResult {
  console.log('[Risk Assessment] Starting risk assessment');
  
  if (!visits || visits.length === 0) {
    return {
      riskLevel: RiskLevel.NORMAL,
      reasons: ['검사 데이터가 없습니다'],
      recommendations: ['정기적인 검사를 받으세요']
    };
  }

  const latestVisit = visits[0];
  const latestOdData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const latestOsData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
  
  let maxRiskLevel = RiskLevel.NORMAL;
  const reasons: string[] = [];
  const recommendations: string[] = [];

  // SE 기반 위험도 평가
  const odSE = latestOdData && typeof latestOdData.sphere === 'number' && typeof latestOdData.cylinder === 'number'
    ? latestOdData.sphere + (latestOdData.cylinder / 2)
    : null;
    
  const osSE = latestOsData && typeof latestOsData.sphere === 'number' && typeof latestOsData.cylinder === 'number'
    ? latestOsData.sphere + (latestOsData.cylinder / 2)
    : null;

  // 더 심한 쪽 눈의 SE 사용
  const worstSE = Math.min(odSE ?? 0, osSE ?? 0);
  
  if (worstSE <= -10) {
    maxRiskLevel = RiskLevel.VERY_HIGH;
    reasons.push('초고도근시 (SE ≤ -10D)');
    recommendations.push('망막 전문의 진료 필요');
    recommendations.push('6개월마다 정기 검진');
  } else if (worstSE <= -6) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.HIGH);
    reasons.push('고도근시 (SE ≤ -6D)');
    recommendations.push('1년마다 망막 검사');
  } else if (worstSE <= -3) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.MEDIUM);
    reasons.push('중등도근시 (SE ≤ -3D)');
    recommendations.push('적극적인 근시 진행 억제 치료');
  } else if (worstSE <= -1) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.LOW);
    reasons.push('경도근시 (SE ≤ -1D)');
    recommendations.push('정기적인 관찰 필요');
  }

  // AL 기반 위험도 평가
  const odAL = latestOdData?.axial_length;
  const osAL = latestOsData?.axial_length;
  const maxAL = Math.max(odAL ?? 0, osAL ?? 0);
  
  if (maxAL >= 28) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.VERY_HIGH);
    reasons.push('안축장 28mm 이상');
    recommendations.push('망막 합병증 위험 높음');
  } else if (maxAL >= 26) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.HIGH);
    reasons.push('안축장 26mm 이상');
    recommendations.push('정기적인 망막 검사 필요');
  } else if (maxAL >= 24.5) {
    maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.MEDIUM);
    reasons.push('안축장 24.5mm 이상');
  }

  // 진행 속도 기반 평가 (2개 이상의 방문 기록이 있을 때)
  if (visits.length >= 2 && thresholdSettings) {
    const oldestVisit = visits[visits.length - 1];
    const timeDiffYears = (new Date(latestVisit.examination_date!).getTime() - 
                          new Date(oldestVisit.examination_date!).getTime()) / 
                          (1000 * 60 * 60 * 24 * 365);
    
    if (timeDiffYears > 0.5) { // 6개월 이상 간격
      // SE 진행 속도 계산
      const odSEOld = oldestVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const _osSEOld = oldestVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
      
      if (odSEOld && latestOdData) {
        const odSEProgression = ((odSE ?? 0) - 
          ((odSEOld.sphere ?? 0) + ((odSEOld.cylinder ?? 0) / 2))) / timeDiffYears;
        
        if (odSEProgression <= -1.0) {
          maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.HIGH);
          reasons.push('우안 빠른 SE 진행 (≥1D/년)');
          recommendations.push('적극적인 진행 억제 치료 필요');
        } else if (odSEProgression <= -0.5) {
          maxRiskLevel = Math.max(maxRiskLevel, RiskLevel.MEDIUM);
          reasons.push('우안 중등도 SE 진행 (≥0.5D/년)');
        }
      }
      
      // AL 진행 속도도 유사하게 평가 가능
    }
  }

  // 기본 권고사항
  if (recommendations.length === 0) {
    recommendations.push('정기적인 검진 유지');
  }

  console.log('[Risk Assessment] Assessment complete:', { riskLevel: maxRiskLevel, reasons });
  
  return {
    riskLevel: maxRiskLevel,
    reasons,
    recommendations
  };
}

/**
 * 위험도 레벨을 한국어 텍스트로 변환
 */
export function getRiskLevelText(riskLevel: RiskLevel): string {
  const riskLabels: Record<RiskLevel, string> = {
    [RiskLevel.NORMAL]: '정상',
    [RiskLevel.LOW]: '저위험',
    [RiskLevel.MEDIUM]: '중등도위험',
    [RiskLevel.HIGH]: '고위험',
    [RiskLevel.VERY_HIGH]: '초고위험'
  };
  
  return riskLabels[riskLevel] || '알 수 없음';
}

/**
 * 위험도 레벨에 따른 색상 반환
 */
export function getRiskLevelColor(riskLevel: RiskLevel): string {
  const riskColors: Record<RiskLevel, string> = {
    [RiskLevel.NORMAL]: '#10b981', // green-500
    [RiskLevel.LOW]: '#84cc16', // lime-500
    [RiskLevel.MEDIUM]: '#f59e0b', // amber-500
    [RiskLevel.HIGH]: '#ef4444', // red-500
    [RiskLevel.VERY_HIGH]: '#991b1b' // red-800
  };
  
  return riskColors[riskLevel] || '#6b7280'; // gray-500
}