/**
 * EMR 템플릿 생성을 위한 헬퍼 함수들
 */

import {
  EyeShotInjection,
  DrugType,
  DiseaseType
} from '@/types/eyeshot-database';

// 약물 약어 매핑
const DRUG_ABBREVIATIONS: Record<DrugType, string> = {
  [DrugType.AVASTIN]: 'Ava',
  [DrugType.EYLEA]: 'Eyl',
  [DrugType.EYLEA_8]: '8mg',
  [DrugType.LUCENTIS]: 'Luc',
  [DrugType.LUCENVIS]: 'Lcs',
  [DrugType.BEOVU]: 'Beo',
  [DrugType.VABYSMO]: 'Vab',
  [DrugType.OZURDEX]: 'Oz',
  [DrugType.TA]: 'TA'
};

// 질환명 한글 매핑
const DISEASE_KOREAN_NAMES: Record<DiseaseType, string> = {
  [DiseaseType.AMD]: 'nAMD',
  [DiseaseType.DME]: 'DME',
  [DiseaseType.BRVO]: 'BRVO',
  [DiseaseType.CRVO]: 'CRVO',
  [DiseaseType.mCNV]: 'mCNV',
  [DiseaseType.UVEITIS]: '포도막염'
};

/**
 * 환자의 전체 주사 이력 조회 (localStorage에서)
 */
export function getAllInjections(patientId: string): EyeShotInjection[] {
  const storageKey = `eyeshot_injections_${patientId}`;
  const stored = localStorage.getItem(storageKey);
  
  if (!stored) {
    return [];
  }
  
  try {
    const injections = JSON.parse(stored) as EyeShotInjection[];
    // 날짜순 정렬 (오래된 것부터)
    return injections.sort((a, b) => 
      new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime()
    );
  } catch (error) {
    console.error('Failed to parse injections:', error);
    return [];
  }
}

/**
 * 날짜 차이를 "X주Y일" 형식으로 변환
 */
export function formatDaysDifference(days: number): string {
  const weeks = Math.floor(days / 7);
  const remainingDays = days % 7;
  
  if (weeks === 0) {
    return `${days}일`;
  } else if (remainingDays === 0) {
    return `${weeks}주`;
  } else {
    return `${weeks}주${remainingDays}일`;
  }
}

/**
 * 마지막 주사 정보 및 경과일 계산
 */
export function getLastInjectionWithDays(
  injections: EyeShotInjection[],
  currentDate: Date = new Date()
): {
  injection_eye: string;
  drug_type: string;
  doseNumber: number;
  daysSince: string;
  rawDays: number;
} | null {
  if (injections.length === 0) {
    return null;
  }
  
  // 가장 최근 주사 찾기
  const lastInjection = injections[injections.length - 1];
  
  // 경과일 계산
  const lastDate = new Date(lastInjection.injection_date);
  const diffTime = currentDate.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // 같은 눈, 같은 약물의 연속 회차 계산
  let doseCount = 1;
  for (let i = injections.length - 2; i >= 0; i--) {
    const prev = injections[i];
    if (prev.injection_eye === lastInjection.injection_eye && prev.drug_type === lastInjection.drug_type) {
      doseCount++;
    } else {
      break;
    }
  }
  
  const eyeKr = lastInjection.injection_eye === 'OD' ? '우' : '좌';
  const drugAbbr = DRUG_ABBREVIATIONS[lastInjection.drug_type];
  
  return {
    injection_eye: eyeKr,
    drug_type: drugAbbr,
    doseNumber: doseCount,
    daysSince: formatDaysDifference(diffDays),
    rawDays: diffDays
  };
}

/**
 * 약물별 주사 횟수 집계
 */
export function getInjectionSummaryByDrug(
  injections: EyeShotInjection[], 
  eye: 'OD' | 'OS'
): {
  disease: string;
  drugs: { name: string; count: number }[];
  total: number;
} | null {
  const eyeInjections = injections.filter(inj => inj.injection_eye === eye);
  
  if (eyeInjections.length === 0) {
    return null;
  }
  
  // 질환 확인 (가장 많이 나타난 질환)
  const diseaseCount = new Map<DiseaseType, number>();
  eyeInjections.forEach(inj => {
    diseaseCount.set(inj.disease, (diseaseCount.get(inj.disease) || 0) + 1);
  });
  
  let mainDisease: DiseaseType | undefined;
  let maxCount = 0;
  diseaseCount.forEach((count, disease) => {
    if (count > maxCount) {
      maxCount = count;
      mainDisease = disease;
    }
  });
  
  // 약물별 카운트
  const drugCount = new Map<DrugType, number>();
  const drugOrder: DrugType[] = []; // 첫 사용 순서 유지
  
  eyeInjections.forEach(inj => {
    if (!drugCount.has(inj.drug_type)) {
      drugOrder.push(inj.drug_type);
    }
    drugCount.set(inj.drug_type, (drugCount.get(inj.drug_type) || 0) + 1);
  });
  
  const drugs = drugOrder.map(drug => ({
    name: DRUG_ABBREVIATIONS[drug],
    count: drugCount.get(drug) || 0
  }));
  
  return {
    disease: mainDisease ? DISEASE_KOREAN_NAMES[mainDisease] : '',
    drugs,
    total: eyeInjections.length
  };
}

/**
 * 주사 간격 패턴 분석
 */
export function analyzeIntervalPattern(injections: EyeShotInjection[]): string | null {
  if (injections.length < 2) {
    return null;
  }
  
  // 최근 3-4회 주사 간격 분석
  const recentIntervals: number[] = [];
  const lookback = Math.min(4, injections.length);
  
  for (let i = injections.length - 1; i > injections.length - lookback; i--) {
    if (i <= 0) break;
    
    const current = new Date(injections[i].injection_date);
    const previous = new Date(injections[i - 1].injection_date);
    const diffDays = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.round(diffDays / 7);
    recentIntervals.push(diffWeeks);
  }
  
  if (recentIntervals.length === 0) {
    return null;
  }
  
  // 패턴 분석
  const allSame = recentIntervals.every(interval => interval === recentIntervals[0]);
  if (allSame) {
    return `${recentIntervals[0]}w 유지`;
  }
  
  // 단축 또는 연장 패턴
  if (recentIntervals.length >= 2) {
    const recent = recentIntervals[0];
    const previous = recentIntervals[1];
    
    if (recent < previous) {
      return `${previous}w → ${recent}w 단축`;
    } else if (recent > previous) {
      return `${previous}w → ${recent}w 연장`;
    }
  }
  
  // 불규칙 패턴
  const min = Math.min(...recentIntervals);
  const max = Math.max(...recentIntervals);
  return `불규칙 (${min}-${max}w)`;
}

/**
 * 급여 사용 현황
 */
export function getInsuranceSummary(injections: EyeShotInjection[]): {
  covered: number;
  special: number;
  uncovered: number;
  total: number;
} {
  let covered = 0;
  let special = 0;
  let uncovered = 0;
  
  injections.forEach(inj => {
    if (inj.insurance_type === 'covered') {
      covered++;
    } else if (inj.insurance_type === 'special') {
      special++;
    } else {
      uncovered++;
    }
  });
  
  return {
    covered,
    special,
    uncovered,
    total: injections.length
  };
}

/**
 * 오늘 주사 정보 포맷팅
 */
export function formatTodayInjection(
  injection: EyeShotInjection,
  previousInjections: EyeShotInjection[]
): {
  recommendation: string;
  code: string;
  nextInterval?: string;
} {
  const eyeKr = injection.injection_eye === 'OD' ? 'OD' : 'OS';
  const drugName = DRUG_ABBREVIATIONS[injection.drug_type];
  
  // 같은 눈, 같은 약물의 회차 계산
  const sameDrugCount = previousInjections.filter(
    inj => inj.injection_eye === injection.injection_eye && inj.drug_type === injection.drug_type
  ).length + 1;
  
  // 다음 간격 추천 (최근 패턴 기반)
  const recentSameEye = previousInjections.filter(inj => inj.injection_eye === injection.injection_eye);
  let nextInterval = '4w'; // 기본값
  
  if (recentSameEye.length >= 2) {
    const intervals = [];
    for (let i = recentSameEye.length - 1; i > Math.max(0, recentSameEye.length - 3); i--) {
      const current = new Date(recentSameEye[i].injection_date);
      const previous = new Date(recentSameEye[i - 1].injection_date);
      const weeks = Math.round((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24 * 7));
      intervals.push(weeks);
    }
    
    if (intervals.length > 0) {
      nextInterval = `${Math.round(intervals.reduce((a, b) => a + b) / intervals.length)}w`;
    }
  }
  
  // EMR 코드 생성
  let code = '';
  switch(injection.drug_type) {
    case DrugType.EYLEA:
      code = 'IVEY';
      break;
    case DrugType.EYLEA_8:
      code = 'IVE8';
      break;
    case DrugType.LUCENTIS:
    case DrugType.LUCENVIS:
      code = 'IVLT';
      break;
    case DrugType.AVASTIN:
      code = 'IVAV';
      break;
    case DrugType.BEOVU:
      code = 'IVBO';
      break;
    case DrugType.VABYSMO:
      code = 'IVVB';
      break;
    default:
      code = 'IV' + injection.drug_type;
  }
  
  return {
    recommendation: `rec) ${eyeKr} ${drugName} #${sameDrugCount} then ${nextInterval}`,
    code: `${code} (${eyeKr} - ${sameDrugCount}회)`,
    nextInterval
  };
}

/**
 * 전체 치료 이력 포맷팅
 */
export function formatTreatmentHistory(
  injections: EyeShotInjection[]
): {
  od: string;
  os: string;
} {
  const odSummary = getInjectionSummaryByDrug(injections, 'OD');
  const osSummary = getInjectionSummaryByDrug(injections, 'OS');
  
  let odText = '우 정상';
  let osText = '좌 정상';
  
  if (odSummary) {
    const drugsText = odSummary.drugs
      .map(d => `${d.name} x${d.count}`)
      .join(', ');
    odText = `우 ${odSummary.disease}: ${drugsText} (총 ${odSummary.total}회)`;
  }
  
  if (osSummary) {
    const drugsText = osSummary.drugs
      .map(d => `${d.name} x${d.count}`)
      .join(', ');
    osText = `좌 ${osSummary.disease}: ${drugsText} (총 ${osSummary.total}회)`;
  }
  
  return { od: odText, os: osText };
}