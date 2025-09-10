/**
 * 근시 진행률 계산 통합 모듈
 * 모든 진행률 계산 로직을 하나로 통합
 */

import { differenceInDays } from 'date-fns';
import { calculateSE } from '@/lib/calculations';
import { DATE_CONSTANTS, PROGRESSION_CONSTANTS } from '@/constants';
import type { MyopiaRecordWithData, ProgressionResult } from '@/types/myopia';

/**
 * 두 검사 간의 진행률 계산 (핵심 함수)
 * @param prevVisit 이전 검사 기록
 * @param currentVisit 현재 검사 기록
 * @returns 진행률 계산 결과
 */
export function calculateProgressionBetween(
  prevVisit: MyopiaRecordWithData,
  currentVisit: MyopiaRecordWithData
): ProgressionResult {
  const prevDate = new Date(prevVisit.exam_date);
  const currentDate = new Date(currentVisit.exam_date);
  const daysDiff = differenceInDays(currentDate, prevDate);
  
  // 최소 검사 간격 체크
  if (daysDiff < DATE_CONSTANTS.MIN_EXAM_INTERVAL_DAYS) {
    console.warn('[Progression] ⚠️ 검사 간격이 너무 짧습니다:', daysDiff, '일 (최소 7일 필요)');
    return { 
      se_od: undefined, 
      se_os: undefined, 
      al_od: undefined, 
      al_os: undefined,
      warning: `검사 간격이 ${daysDiff}일로 너무 짧습니다. 최소 7일 이상의 간격이 필요합니다.`
    };
  }
  
  const yearsDiff = daysDiff / DATE_CONSTANTS.DAYS_IN_YEAR;
  
  // 눈별 데이터 추출
  const prevOdData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const prevOsData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
  const currentOdData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
  const currentOsData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
  
  // SE 진행 속도 계산
  let se_od: number | undefined;
  let se_os: number | undefined;
  
  const prevOdSE = calculateSE(prevOdData?.sphere ?? 0, prevOdData?.cylinder ?? 0);
  const currentOdSE = calculateSE(currentOdData?.sphere ?? 0, currentOdData?.cylinder ?? 0);
  const prevOsSE = calculateSE(prevOsData?.sphere ?? 0, prevOsData?.cylinder ?? 0);
  const currentOsSE = calculateSE(currentOsData?.sphere ?? 0, currentOsData?.cylinder ?? 0);
  
  if (prevOdSE !== undefined && currentOdSE !== undefined) {
    se_od = (currentOdSE - prevOdSE) / yearsDiff;
  }
  
  if (prevOsSE !== undefined && currentOsSE !== undefined) {
    se_os = (currentOsSE - prevOsSE) / yearsDiff;
  }
  
  // AL 진행 속도 계산
  let al_od: number | undefined;
  let al_os: number | undefined;
  
  if (prevOdData?.axial_length !== undefined && prevOdData.axial_length !== null && 
      currentOdData?.axial_length !== undefined && currentOdData.axial_length !== null) {
    al_od = (currentOdData.axial_length - prevOdData.axial_length) / yearsDiff;
  }
  
  if (prevOsData?.axial_length !== undefined && prevOsData.axial_length !== null && 
      currentOsData?.axial_length !== undefined && currentOsData.axial_length !== null) {
    al_os = (currentOsData.axial_length - prevOsData.axial_length) / yearsDiff;
  }
  
  return { se_od, se_os, al_od, al_os };
}

/**
 * 여러 검사 기록에서 진행률 계산 (첫 번째와 마지막 비교)
 * @param visits 검사 기록 배열 (날짜순 정렬 필요)
 * @returns 진행률 계산 결과
 */
export function calculateProgressionFromVisits(
  visits: MyopiaRecordWithData[]
): ProgressionResult {
  if (visits.length < 2) {
    console.log('[Progression] 방문 기록 부족으로 계산 불가');
    return { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
  }
  
  // 날짜순으로 정렬 (오래된 것부터)
  const sortedVisits = [...visits].sort(
    (a, b) => new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
  );
  
  const firstVisit = sortedVisits[0];
  const lastVisit = sortedVisits[sortedVisits.length - 1];
  
  return calculateProgressionBetween(firstVisit, lastVisit);
}

/**
 * 가장 최근 두 검사 간의 진행률 계산
 * @param visits 검사 기록 배열 (날짜순 정렬 필요)
 * @returns 진행률 계산 결과
 */
export function calculateRecentProgression(
  visits: MyopiaRecordWithData[]
): ProgressionResult {
  if (visits.length < 2) {
    return { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
  }
  
  // 날짜순으로 정렬 (최신순)
  const sortedVisits = [...visits].sort(
    (a, b) => new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
  );
  
  // 가장 최근 두 방문 비교
  return calculateProgressionBetween(sortedVisits[1], sortedVisits[0]);
}

/**
 * 진행률 신뢰도 계산
 * @param firstDate 첫 검사 날짜
 * @param lastDate 마지막 검사 날짜
 * @returns 신뢰도 수준
 */
export function calculateReliability(
  firstDate: Date | string,
  lastDate: Date | string
): 'high' | 'medium' | 'low' | undefined {
  const first = typeof firstDate === 'string' ? new Date(firstDate) : firstDate;
  const last = typeof lastDate === 'string' ? new Date(lastDate) : lastDate;
  
  const daysDiff = differenceInDays(last, first);
  
  if (daysDiff < DATE_CONSTANTS.MIN_EXAM_INTERVAL_DAYS) {
    return undefined;
  }
  
  if (daysDiff >= PROGRESSION_CONSTANTS.HIGH_RELIABILITY_DAYS) {
    return 'high';
  } else if (daysDiff >= PROGRESSION_CONSTANTS.MEDIUM_RELIABILITY_DAYS) {
    return 'medium';
  } else {
    return 'low';
  }
}

