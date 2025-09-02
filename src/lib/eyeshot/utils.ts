// ==================== 날짜 관련 유틸리티 ====================
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateKorean(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${year}년 ${month}월 ${day}일`;
}

export function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

// ==================== 간격 계산 유틸리티 ====================
export function calculateWeeksBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7);
}

export function calculateDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function formatInterval(weeks: number): string {
  if (weeks === 0) return '당일';
  if (weeks < 4) return `${weeks}주`;
  
  const months = Math.floor(weeks / 4);
  const remainingWeeks = weeks % 4;
  
  if (remainingWeeks === 0) {
    return `${months}개월`;
  }
  return `${months}개월 ${remainingWeeks}주`;
}

// ==================== UUID 생성 ====================
export function generateUUID(): string {
  // crypto.randomUUID()가 지원되는 경우 사용
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // 폴백: 간단한 UUID v4 생성
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// ==================== 숫자 포맷팅 ====================
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    minimumFractionDigits: 0
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ko-KR').format(num);
}

// ==================== 눈 표시 유틸리티 ====================
export function getEyeLabel(eye: 'OD' | 'OS'): string {
  return eye === 'OD' ? '우안' : '좌안';
}

export function getEyeColor(eye: 'OD' | 'OS'): string {
  return eye === 'OD' ? '#EF4444' : '#10B981';
}

// ==================== 보험 상태 유틸리티 ====================
export function getInsuranceLabel(status: 'covered' | 'special' | 'uncovered'): string {
  switch (status) {
    case 'covered':
      return '급여';
    case 'special':
      return '특례';
    case 'uncovered':
      return '비급여';
    default:
      return '미정';
  }
}

export function getInsuranceColor(status: 'covered' | 'special' | 'uncovered'): string {
  switch (status) {
    case 'covered':
      return '#3B82F6'; // 파란색
    case 'special':
      return '#F59E0B'; // 주황색
    case 'uncovered':
      return '#EF4444'; // 빨간색
    default:
      return '#6B7280'; // 회색
  }
}

// ==================== 검색 유틸리티 ====================
export function searchPatients(patients: any[], query: string): any[] {
  const lowerQuery = query.toLowerCase().trim();
  
  if (!lowerQuery) return patients;
  
  return patients.filter(patient => {
    const name = patient.name?.toLowerCase() || '';
    const chartNumber = patient.chart_number?.toLowerCase() || '';
    
    return name.includes(lowerQuery) || chartNumber.includes(lowerQuery);
  });
}

// ==================== 정렬 유틸리티 ====================
export function sortByDate(items: any[], field: string, order: 'asc' | 'desc' = 'desc'): any[] {
  return [...items].sort((a, b) => {
    const dateA = new Date(a[field]).getTime();
    const dateB = new Date(b[field]).getTime();
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

export function sortByName(items: any[], field: string, order: 'asc' | 'desc' = 'asc'): any[] {
  return [...items].sort((a, b) => {
    const nameA = (a[field] || '').toLowerCase();
    const nameB = (b[field] || '').toLowerCase();
    
    if (order === 'asc') {
      return nameA.localeCompare(nameB, 'ko');
    }
    return nameB.localeCompare(nameA, 'ko');
  });
}
