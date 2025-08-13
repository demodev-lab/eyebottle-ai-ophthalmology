/**
 * 수술 정보 파싱 유틸리티
 * 자연어로 입력된 수술 정보를 구조화된 데이터로 변환
 */

import type { 
  ParsedSurgeryInfo, 
  ParsedEyePosition, 
  EyePosition, 
  SurgeryType,
  LensInfo 
} from '@/types/chatbot';
import { parseNaturalDate } from './date-parser';

/**
 * 눈 위치 매핑
 */
const EYE_POSITION_MAP: Record<string, EyePosition> = {
  // OD (우안)
  'od': 'OD',
  '우안': 'OD',
  '오른쪽': 'OD',
  '오른눈': 'OD',
  '우측': 'OD',
  '오른': 'OD',
  'right': 'OD',
  
  // OS (좌안)
  'os': 'OS',
  '좌안': 'OS',
  '왼쪽': 'OS',
  '왼눈': 'OS',
  '좌측': 'OS',
  '왼': 'OS',
  'left': 'OS',
  
  // OU (양안)
  'ou': 'OU',
  '양안': 'OU',
  '양쪽': 'OU',
  '두눈': 'OU',
  '양측': 'OU',
  '양눈': 'OU',
  'both': 'OU',
  'bilateral': 'OU',
};

/**
 * 수술 종류 매핑
 */
const SURGERY_TYPE_MAP: Record<string, SurgeryType> = {
  // 백내장
  '백내장': 'PEA+PCL',
  '백수술': 'PEA+PCL',
  'cat': 'PEA+PCL',
  'pea': 'PEA+PCL',
  'phaco': 'PEA+PCL',
  'cataract': 'PEA+PCL',
  
  // 유리체절제술
  '유리체': 'PPV',
  '망막수술': 'PPV',
  'ppv': 'PPV',
  '유리체절제': 'PPV',
  'vitrectomy': 'PPV',
  
  // 익상편
  '익상편': 'Pterygium',
  'pterygium': 'Pterygium',
  
  // 레이저
  'prp': 'PRP',
  '레이저': 'PRP',
  '범망막': 'PRP',
  '장벽레이저': 'Barrier',
  'barrier': 'Barrier',
  '방벽레이저': 'Barrier',
  '야그': 'YAG',
  'yag': 'YAG',
  '후낭절개': 'YAG',
};

/**
 * 렌즈 정보 매핑
 */
const LENS_MAP: Record<string, Partial<LensInfo>> = {
  // 다초점
  '라라': { type: 'multifocal', brand: 'LARA', isMultifocal: true },
  'lara': { type: 'multifocal', brand: 'LARA', isMultifocal: true },
  '퓨어씨': { type: 'multifocal', brand: 'PureSee', isMultifocal: true },
  'puresee': { type: 'multifocal', brand: 'PureSee', isMultifocal: true },
  '비비티': { type: 'edof', brand: 'Vivity', isMultifocal: true },
  'vivity': { type: 'edof', brand: 'Vivity', isMultifocal: true },
  '시너지': { type: 'multifocal', brand: 'Synergy', isMultifocal: true },
  'synergy': { type: 'multifocal', brand: 'Synergy', isMultifocal: true },
  '판옵틱스': { type: 'multifocal', brand: 'PanOptix', isMultifocal: true },
  'panoptix': { type: 'multifocal', brand: 'PanOptix', isMultifocal: true },
  
  // 단초점
  '아이핸스': { type: 'monofocal', brand: 'Eyhance', isMultifocal: false },
  'eyhance': { type: 'monofocal', brand: 'Eyhance', isMultifocal: false },
  '테크니스': { type: 'monofocal', brand: 'Tecnis', isMultifocal: false },
  'tecnis': { type: 'monofocal', brand: 'Tecnis', isMultifocal: false },
  
  // 난시교정
  '토릭': { type: 'toric', isMultifocal: false },
  'toric': { type: 'toric', isMultifocal: false },
};

/**
 * 눈 위치 파싱
 */
export function parseEyePosition(input: string): ParsedEyePosition {
  const normalizedInput = input.toLowerCase().trim();
  
  for (const [keyword, position] of Object.entries(EYE_POSITION_MAP)) {
    if (normalizedInput.includes(keyword)) {
      return {
        original: input,
        parsed: position,
        confidence: 0.95,
      };
    }
  }

  // 기본값: 양안
  return {
    original: input,
    parsed: 'OU',
    confidence: 0.3,
  };
}

/**
 * 수술 종류 파싱
 */
export function parseSurgeryType(input: string): SurgeryType {
  const normalizedInput = input.toLowerCase().trim();
  
  for (const [keyword, surgeryType] of Object.entries(SURGERY_TYPE_MAP)) {
    if (normalizedInput.includes(keyword)) {
      return surgeryType;
    }
  }

  return 'Other';
}

/**
 * 렌즈 정보 파싱
 */
export function parseLensInfo(input: string): LensInfo | undefined {
  const normalizedInput = input.toLowerCase().trim();
  
  for (const [keyword, lensInfo] of Object.entries(LENS_MAP)) {
    if (normalizedInput.includes(keyword)) {
      return {
        type: lensInfo.type || 'monofocal',
        brand: lensInfo.brand || 'Unknown',
        model: lensInfo.brand || 'Unknown',
        isMultifocal: lensInfo.isMultifocal || false,
      } as LensInfo;
    }
  }

  return undefined;
}

/**
 * 수술 정보 전체 파싱
 */
export function parseSurgeryInfo(input: string): ParsedSurgeryInfo {
  const rawInput = input.trim();
  
  // 날짜 파싱
  const parsedDate = parseNaturalDate(input);
  
  // 눈 위치 파싱
  const parsedEyePosition = parseEyePosition(input);
  
  // 수술 종류 파싱
  const surgeryType = parseSurgeryType(input);
  
  // 렌즈 정보 파싱 (백내장 수술인 경우만)
  const lensInfo = surgeryType === 'PEA+PCL' ? parseLensInfo(input) : undefined;
  
  // 전체 신뢰도 계산
  const confidence = Math.min(
    parsedDate.confidence,
    parsedEyePosition.confidence,
    surgeryType !== 'Other' ? 0.9 : 0.5
  );

  return {
    date: parsedDate,
    eyePosition: parsedEyePosition,
    surgeryType,
    lensInfo,
    confidence,
    rawInput,
  };
}

/**
 * 수술 기록 텍스트 생성
 */
export function generateSurgeryRecord(info: ParsedSurgeryInfo): string {
  const { date, eyePosition, surgeryType, lensInfo } = info;
  
  // 수술명 매핑
  const surgeryNames: Record<SurgeryType, string> = {
    'PEA+PCL': '백내장 수술(수정체유화술 및 인공수정체삽입술)',
    'PPV': '유리체절제술',
    'Pterygium': '익상편 제거술',
    'PRP': '범망막광응고술',
    'Barrier': '방벽레이저 광응고술',
    'YAG': 'YAG 레이저 후낭절개술',
    'Other': '안과 수술',
  };
  
  // 눈 위치 설명
  const eyeDescriptions: Record<EyePosition, string> = {
    'OD': '우안에',
    'OS': '좌안에',
    'OU': '양안에',
  };
  
  const surgeryName = surgeryNames[surgeryType];
  const eyeDesc = eyeDescriptions[eyePosition.parsed];
  
  // localStorage에서 커스텀 템플릿 가져오기 (브라우저 환경에서만)
  let generalTemplate = '상기환자는 본원을 통해, [수술종류]를 [눈] [날짜]에 시행한 분입니다. 추후 외래 통한 지속적인 경과관찰 요합니다.';
  let multifocalTemplate = '상기 환자는 본원에서 [수술종류]를 [눈]에 [날짜]에 시행한 환자입니다. 100% 백내장 치료를 목적으로 약한 조절성 인공수정체([렌즈명])를 삽입하는 수술을 시행하였습니다. 수술 후 6시간 이상의 입원치료가 필요하였으며, 이는 염증의 악화방지, 인공수정체 위치 이탈방지, 산동상태의 경과 및 안압 확인을 위한 것 입니다. 향후 정기적인 경과 관찰 및 약물 치료가 필요합니다.';
  
  if (typeof window !== 'undefined') {
    // 브라우저 환경에서만 localStorage 접근
    const customGeneralTemplate = localStorage.getItem('surgery_template_general');
    const customMultifocalTemplate = localStorage.getItem('surgery_template_multifocal');
    
    if (customGeneralTemplate) {
      generalTemplate = customGeneralTemplate;
    }
    if (customMultifocalTemplate) {
      multifocalTemplate = customMultifocalTemplate;
    }
  }
  
  // 다초점 렌즈 사용 시 특별 텍스트
  if (lensInfo?.isMultifocal) {
    // 템플릿에서 플레이스홀더 치환
    return multifocalTemplate
      .replace('[수술종류]', surgeryName)
      .replace('[눈]', eyeDesc)
      .replace('[날짜]', date.parsed)
      .replace('[렌즈명]', lensInfo.brand || '다초점 인공수정체');
  }
  
  // 일반 수술
  return generalTemplate
    .replace('[수술종류]', surgeryName)
    .replace('[눈]', eyeDesc)
    .replace('[날짜]', date.parsed);
}

/**
 * 수술 정보 요약
 */
export function summarizeSurgeryInfo(info: ParsedSurgeryInfo): string {
  const eyePositions: Record<EyePosition, string> = {
    'OD': '우안',
    'OS': '좌안',
    'OU': '양안',
  };
  
  const surgeryTypes: Record<SurgeryType, string> = {
    'PEA+PCL': '백내장',
    'PPV': '유리체',
    'Pterygium': '익상편',
    'PRP': 'PRP',
    'Barrier': '장벽레이저',
    'YAG': 'YAG',
    'Other': '기타',
  };
  
  const parts = [
    info.date.parsed,
    eyePositions[info.eyePosition.parsed],
    surgeryTypes[info.surgeryType],
  ];
  
  if (info.lensInfo) {
    parts.push(`(${info.lensInfo.brand})`);
  }
  
  return parts.join(' ');
}