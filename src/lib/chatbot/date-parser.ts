/**
 * 날짜 파싱 유틸리티
 * 자연어로 입력된 날짜를 파싱
 */

import { format, parse, addDays, subDays, startOfYear, endOfYear } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { ParsedDate } from '@/types/chatbot';

/**
 * 상대적 날짜 매핑
 */
const RELATIVE_DATE_MAP: Record<string, (base: Date) => Date> = {
  '오늘': (base) => base,
  '금일': (base) => base,
  '어제': (base) => subDays(base, 1),
  '작일': (base) => subDays(base, 1),
  '내일': (base) => addDays(base, 1),
  '명일': (base) => addDays(base, 1),
  '모레': (base) => addDays(base, 2),
  '글피': (base) => addDays(base, 3),
  '그저께': (base) => subDays(base, 2),
  '그끄저께': (base) => subDays(base, 3),
};

/**
 * 특별한 날 매핑 (예시)
 */
const SPECIAL_DAYS_MAP: Record<string, string> = {
  '크리스마스': '12-25',
  '신정': '01-01',
  '설날': '01-01', // 음력이지만 간단히 처리
  '삼일절': '03-01',
  '어린이날': '05-05',
  '현충일': '06-06',
  '광복절': '08-15',
  '개천절': '10-03',
  '한글날': '10-09',
};

/**
 * 자연어 날짜 파싱
 */
export function parseNaturalDate(input: string, baseDate: Date = new Date()): ParsedDate {
  const original = input.trim();
  let parsed: Date | null = null;
  let confidence = 0;

  // 1. 상대적 날짜 확인
  for (const [keyword, dateFunc] of Object.entries(RELATIVE_DATE_MAP)) {
    if (original.includes(keyword)) {
      parsed = dateFunc(baseDate);
      confidence = 0.95;
      break;
    }
  }

  // 2. 특별한 날 확인
  if (!parsed) {
    for (const [holiday, monthDay] of Object.entries(SPECIAL_DAYS_MAP)) {
      if (original.includes(holiday)) {
        const currentYear = baseDate.getFullYear();
        const [month, day] = monthDay.split('-').map(Number);
        parsed = new Date(currentYear, month - 1, day);
        confidence = 0.9;
        
        // "작년", "내년" 등의 수식어 처리
        if (original.includes('작년') || original.includes('지난해')) {
          parsed = new Date(currentYear - 1, month - 1, day);
        } else if (original.includes('내년') || original.includes('다음해')) {
          parsed = new Date(currentYear + 1, month - 1, day);
        }
        break;
      }
    }
  }

  // 3. 다양한 날짜 형식 시도
  if (!parsed) {
    const datePatterns = [
      // ISO 형식
      { pattern: /(\d{4})-(\d{1,2})-(\d{1,2})/, parser: (m: RegExpMatchArray) => 
        new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3])) },
      // 점 구분
      { pattern: /(\d{4})\.(\d{1,2})\.(\d{1,2})/, parser: (m: RegExpMatchArray) => 
        new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3])) },
      // 슬래시 구분
      { pattern: /(\d{4})\/(\d{1,2})\/(\d{1,2})/, parser: (m: RegExpMatchArray) => 
        new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3])) },
      // 한글 형식
      { pattern: /(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/, parser: (m: RegExpMatchArray) => 
        new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3])) },
      // 짧은 형식 (현재 연도 가정)
      { pattern: /(\d{1,2})월\s*(\d{1,2})일/, parser: (m: RegExpMatchArray) => 
        new Date(baseDate.getFullYear(), parseInt(m[1]) - 1, parseInt(m[2])) },
      // 더 짧은 형식
      { pattern: /(\d{1,2})\/(\d{1,2})/, parser: (m: RegExpMatchArray) => 
        new Date(baseDate.getFullYear(), parseInt(m[1]) - 1, parseInt(m[2])) },
    ];

    for (const { pattern, parser } of datePatterns) {
      const match = original.match(pattern);
      if (match) {
        try {
          parsed = parser(match);
          confidence = 0.85;
          break;
        } catch (e) {
          // 파싱 실패 시 다음 패턴 시도
        }
      }
    }
  }

  // 4. "작년", "올해", "내년" 처리
  if (!parsed && original.includes('작년')) {
    parsed = new Date(baseDate.getFullYear() - 1, baseDate.getMonth(), baseDate.getDate());
    confidence = 0.7;
  } else if (!parsed && original.includes('올해')) {
    parsed = baseDate;
    confidence = 0.7;
  } else if (!parsed && original.includes('내년')) {
    parsed = new Date(baseDate.getFullYear() + 1, baseDate.getMonth(), baseDate.getDate());
    confidence = 0.7;
  }

  // 5. 파싱 실패 시 현재 날짜 반환
  if (!parsed) {
    parsed = baseDate;
    confidence = 0.3;
  }

  // 유효한 날짜인지 확인
  if (isNaN(parsed.getTime())) {
    parsed = baseDate;
    confidence = 0.1;
  }

  return {
    original,
    parsed: format(parsed, 'yyyy-MM-dd'),
    confidence,
  };
}

/**
 * 날짜 범위 파싱
 */
export function parseDateRange(input: string): { start: Date; end: Date } | null {
  const rangePatterns = [
    /(\d{4}-\d{1,2}-\d{1,2})\s*~\s*(\d{4}-\d{1,2}-\d{1,2})/,
    /(\d{4}년\s*\d{1,2}월\s*\d{1,2}일)\s*~\s*(\d{4}년\s*\d{1,2}월\s*\d{1,2}일)/,
  ];

  for (const pattern of rangePatterns) {
    const match = input.match(pattern);
    if (match) {
      const startParsed = parseNaturalDate(match[1]);
      const endParsed = parseNaturalDate(match[2]);
      
      if (startParsed.confidence > 0.5 && endParsed.confidence > 0.5) {
        return {
          start: new Date(startParsed.parsed),
          end: new Date(endParsed.parsed),
        };
      }
    }
  }

  return null;
}

/**
 * 한국식 날짜 포맷팅
 */
export function formatKoreanDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy년 M월 d일', { locale: ko });
}

/**
 * 상대적 날짜 설명
 */
export function getRelativeDateDescription(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  const diffDays = Math.floor((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return '오늘';
  if (diffDays === -1) return '어제';
  if (diffDays === 1) return '내일';
  if (diffDays === 2) return '모레';
  if (diffDays === -2) return '그저께';
  
  if (diffDays > 0 && diffDays <= 7) return `${diffDays}일 후`;
  if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)}일 전`;
  
  return formatKoreanDate(d);
}