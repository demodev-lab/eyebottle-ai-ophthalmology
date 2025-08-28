/**
 * 근시 위험도 평가 통합 모듈
 * 모든 위험도 평가 로직을 하나로 통합
 */

import { RiskLevel } from '@/types/database';
import { RISK_COLORS, RISK_TEXT } from '@/constants';
import { calculateSE } from '@/lib/calculations';
import type { Tables } from '@/types/supabase';
import type { MyopiaRecordWithData, ProgressionResult } from '@/types/myopia';

/**
 * 안축장 기반 위험도 평가
 * @param axialLength 안축장 값
 * @param thresholds 임계값 설정
 * @returns 위험도 수준
 */
export function assessRiskByAxialLength(
  axialLength: number | null | undefined,
  thresholds?: Tables<'myopia_threshold_settings'> | null
): RiskLevel {
  if (!axialLength) return RiskLevel.NORMAL;
  
  const criticalThreshold = thresholds?.al_critical_threshold ?? 26.0;
  const warningThreshold = thresholds?.al_warning_threshold ?? 25.0;
  
  if (axialLength >= criticalThreshold) {
    return RiskLevel.RED;
  } else if (axialLength >= warningThreshold) {
    return RiskLevel.YELLOW;
  }
  
  return RiskLevel.NORMAL;
}

/**
 * 구면대응치(SE) 기반 위험도 평가
 * @param se 구면대응치 값
 * @param thresholds 임계값 설정
 * @returns 위험도 수준
 */
export function assessRiskBySE(
  se: number | null | undefined,
  thresholds?: Tables<'myopia_threshold_settings'> | null
): RiskLevel {
  if (se === null || se === undefined) return RiskLevel.NORMAL;
  
  const criticalThreshold = thresholds?.se_critical_threshold ?? -6.0;
  const warningThreshold = thresholds?.se_warning_threshold ?? -3.0;
  
  if (se <= criticalThreshold) {
    return RiskLevel.RED;
  } else if (se <= warningThreshold) {
    return RiskLevel.YELLOW;
  }
  
  return RiskLevel.NORMAL;
}

/**
 * 진행률 기반 위험도 평가
 * @param progression 진행률 계산 결과
 * @param thresholds 임계값 설정
 * @returns 위험도 수준
 */
export function assessRiskByProgression(
  progression: ProgressionResult,
  thresholds?: Tables<'myopia_threshold_settings'> | null
): RiskLevel {
  // AL 진행률 기반 평가를 우선으로
  if (progression.al_od !== undefined || progression.al_os !== undefined) {
    const alProgressions: number[] = [];
    if (progression.al_od !== undefined) alProgressions.push(progression.al_od);
    if (progression.al_os !== undefined) alProgressions.push(progression.al_os);
    
    if (alProgressions.length > 0) {
      const maxALProgression = Math.max(...alProgressions);
      
      const redThreshold = thresholds?.al_red_threshold ?? 0.60;
      const yellowThreshold = thresholds?.al_yellow_threshold ?? 0.30;
      
      if (maxALProgression >= redThreshold) {
        return RiskLevel.RED;
      } else if (maxALProgression >= yellowThreshold) {
        return RiskLevel.YELLOW;
      }
    }
  }
  
  // SE 진행률 기반 평가 (AL 데이터가 없는 경우)
  if (progression.se_od !== undefined || progression.se_os !== undefined) {
    const seProgressions: number[] = [];
    if (progression.se_od !== undefined) seProgressions.push(Math.abs(progression.se_od));
    if (progression.se_os !== undefined) seProgressions.push(Math.abs(progression.se_os));
    
    if (seProgressions.length > 0) {
      const maxSEProgression = Math.max(...seProgressions);
      
      const redThreshold = thresholds?.se_red_threshold ?? 1.50;
      const yellowThreshold = thresholds?.se_yellow_threshold ?? 0.75;
      
      if (maxSEProgression >= redThreshold) {
        return RiskLevel.RED;
      } else if (maxSEProgression >= yellowThreshold) {
        return RiskLevel.YELLOW;
      }
    }
  }
  
  return RiskLevel.NORMAL;
}

/**
 * 종합적인 위험도 평가
 * @param visit 검사 기록
 * @param progression 진행률 (옵션)
 * @param thresholds 임계값 설정
 * @returns 위험도 수준
 */
export function assessOverallRisk(
  visit: MyopiaRecordWithData,
  progression?: ProgressionResult | null,
  thresholds?: Tables<'myopia_threshold_settings'> | null
): RiskLevel {
  const risks: RiskLevel[] = [];
  
  // 각 눈의 데이터 평가
  const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
  
  // AL 기반 평가
  if (odData?.axial_length) {
    risks.push(assessRiskByAxialLength(odData.axial_length, thresholds));
  }
  if (osData?.axial_length) {
    risks.push(assessRiskByAxialLength(osData.axial_length, thresholds));
  }
  
  // SE 기반 평가
  if (odData?.sphere !== undefined && odData?.sphere !== null) {
    const odSE = calculateSE(odData.sphere, odData.cylinder);
    risks.push(assessRiskBySE(odSE, thresholds));
  }
  if (osData?.sphere !== undefined && osData?.sphere !== null) {
    const osSE = calculateSE(osData.sphere, osData.cylinder);
    risks.push(assessRiskBySE(osSE, thresholds));
  }
  
  // 진행률 기반 평가
  if (progression) {
    risks.push(assessRiskByProgression(progression, thresholds));
  }
  
  // 가장 높은 위험도 반환
  if (risks.includes(RiskLevel.RED)) {
    return RiskLevel.RED;
  } else if (risks.includes(RiskLevel.YELLOW)) {
    return RiskLevel.YELLOW;
  }
  
  return RiskLevel.NORMAL;
}

/**
 * 위험도별 색상 반환
 * @param riskLevel 위험도 수준
 * @returns 색상 클래스명
 */
export function getRiskColor(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case RiskLevel.RED:
      return RISK_COLORS.RED;
    case RiskLevel.YELLOW:
      return RISK_COLORS.YELLOW;
    default:
      return RISK_COLORS.GREEN;
  }
}

/**
 * 위험도별 배경색 반환
 * @param riskLevel 위험도 수준
 * @returns 배경색 클래스명
 */
export function getRiskBgColor(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case RiskLevel.RED:
      return RISK_COLORS.RED_BG;
    case RiskLevel.YELLOW:
      return RISK_COLORS.YELLOW_BG;
    default:
      return RISK_COLORS.GREEN_BG;
  }
}

/**
 * 위험도 텍스트 반환
 * @param riskLevel 위험도 수준
 * @returns 위험도 설명 텍스트
 */
export function getRiskText(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case RiskLevel.RED:
      return RISK_TEXT.RED;
    case RiskLevel.YELLOW:
      return RISK_TEXT.YELLOW;
    default:
      return RISK_TEXT.GREEN;
  }
}

/**
 * 진행 속도별 색상 클래스 반환
 * @param progressionValue 진행 속도 값
 * @param type 데이터 타입 ('SE' | 'AL')
 * @param thresholds 임계값 설정
 * @returns Tailwind 색상 클래스
 */
export function getProgressionColorClass(
  progressionValue: number,
  type: 'SE' | 'AL',
  thresholds?: Tables<'myopia_threshold_settings'> | null
): string {
  const absValue = type === 'SE' ? Math.abs(progressionValue) : progressionValue;
  
  if (type === 'SE') {
    const redThreshold = thresholds?.se_red_threshold ?? 1.50;
    const yellowThreshold = thresholds?.se_yellow_threshold ?? 0.75;
    
    if (absValue >= redThreshold) {
      return 'text-red-700';
    } else if (absValue >= yellowThreshold) {
      return 'text-amber-600';
    }
    return 'text-emerald-600';
  } else {
    const redThreshold = thresholds?.al_red_threshold ?? 0.60;
    const yellowThreshold = thresholds?.al_yellow_threshold ?? 0.30;
    
    if (absValue >= redThreshold) {
      return 'text-red-700';
    } else if (absValue >= yellowThreshold) {
      return 'text-amber-600';
    }
    return 'text-emerald-600';
  }
}

/**
 * 진행 속도별 HEX 색상 코드 반환 (Canvas 차트용)
 * @param progressionValue 진행 속도 값
 * @param type 데이터 타입 ('SE' | 'AL')
 * @param thresholds 임계값 설정
 * @returns HEX 색상 코드
 */
export function getProgressionColorHex(
  progressionValue: number | undefined,
  type: 'SE' | 'AL',
  thresholds?: Tables<'myopia_threshold_settings'> | null
): string {
  // 진행률이 없는 경우 (첫 번째 점 등) 초록색 반환
  if (progressionValue === undefined || progressionValue === null) {
    return '#22c55e'; // 초록 - 정상
  }
  
  const absValue = type === 'SE' ? Math.abs(progressionValue) : progressionValue;
  
  if (type === 'SE') {
    const redThreshold = thresholds?.se_red_threshold ?? 1.50;
    const yellowThreshold = thresholds?.se_yellow_threshold ?? 0.75;
    
    if (absValue >= redThreshold) {
      return '#ef4444'; // 빨강 - 고위험
    } else if (absValue >= yellowThreshold) {
      return '#eab308'; // 노랑 - 중위험
    }
    return '#22c55e'; // 초록 - 정상
  } else {
    const redThreshold = thresholds?.al_red_threshold ?? 0.60;
    const yellowThreshold = thresholds?.al_yellow_threshold ?? 0.30;
    
    if (absValue >= redThreshold) {
      return '#ef4444'; // 빨강 - 고위험
    } else if (absValue >= yellowThreshold) {
      return '#eab308'; // 노랑 - 중위험
    }
    return '#22c55e'; // 초록 - 정상
  }
}