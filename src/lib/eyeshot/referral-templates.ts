import { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';
import { injectionStorage } from './injection-storage';
import { STORAGE_KEYS } from './constants';
import { getCurrentUser } from './storage';

export interface ReferralLetterData {
  patient: EyeShotPatient;
  referringDoctor: {
    name: string;
    hospital: string;
    department: string;
    phone?: string;
    email?: string;
  };
  targetHospital?: string;
  targetDoctor?: string;
  reason: string;
  clinicalFindings: string;
  treatmentHistory: string;
  currentMedications?: string;
  attachments?: string[];
  additionalNotes?: string;
  date: string;
}

// 약물 이름 매핑
const DRUG_NAMES: Record<string, string> = {
  'AV': '아바스틴 (Avastin)',
  'EY': '아일리아 2mg (Eylea)',
  'E8': '아일리아 8mg HD (Eylea HD)',
  'LT': '루센티스 (Lucentis)',
  'BS': '루센비에스 (Lucenvis)',
  'BO': '비오뷰 (Beovu)',
  'VB': '바비스모 (Vabysmo)',
  'OZ': '오저덱스 (Ozurdex)',
  'TA': '트리암시놀론 (TA)'
};

// 질환 이름 매핑
const DISEASE_NAMES: Record<string, string> = {
  'AMD': '황반변성 (습성)',
  'DME': '당뇨황반부종',
  'BRVO': '망막분지정맥폐쇄',
  'CRVO': '망막중심정맥폐쇄',
  'mCNV': '근시성 맥락막신생혈관',
  'UVEITIS': '포도막염'
};

export function generateReferralLetter(data: ReferralLetterData): string {
  const age = calculateAge(data.patient.birth_date);
  const injections = injectionStorage.getByPatientId(data.patient.id);
  
  return `
의뢰서

${data.date}

수신: ${data.targetHospital || '(수신 병원)'} ${data.targetDoctor || ''}
발신: ${data.referringDoctor.hospital} ${data.referringDoctor.department}
      ${data.referringDoctor.name}

----------------------------------------

환자 정보:
- 성명: ${data.patient.name}
- 성별/나이: ${data.patient.gender === 'M' ? '남' : '여'} / ${age}세
- 생년월일: ${formatDate(data.patient.birth_date)}
- 차트번호: ${data.patient.chart_number || '없음'}
- 연락처: ${data.patient.phone || '없음'}

의뢰 사유:
${data.reason}

임상 소견:
${data.clinicalFindings}

치료 경과:
${data.treatmentHistory}

${injections.length > 0 ? generateInjectionSummary(injections) : ''}

${data.currentMedications ? `현재 복용 약물:\n${data.currentMedications}\n` : ''}

${data.additionalNotes ? `추가 소견:\n${data.additionalNotes}\n` : ''}

${data.attachments?.length ? `첨부 자료:\n${data.attachments.map(a => `- ${a}`).join('\n')}\n` : ''}

----------------------------------------

귀원에서의 진료를 의뢰드리며, 치료 결과에 대한 회신을 부탁드립니다.

${data.referringDoctor.name}
${data.referringDoctor.hospital} ${data.referringDoctor.department}
${data.referringDoctor.phone ? `Tel: ${data.referringDoctor.phone}` : ''}
${data.referringDoctor.email ? `Email: ${data.referringDoctor.email}` : ''}
`;
}

export function generateSimpleReferralLetter(
  patient: EyeShotPatient,
  reason: string,
  doctorName: string = '담당의',
  hospitalName: string = '안과'
): string {
  const age = calculateAge(patient.birth_date);
  const injections = injectionStorage.getByPatientId(patient.id);
  const today = new Date().toLocaleDateString('ko-KR');
  
  // 가장 최근 주사 정보
  const recentInjections = injections
    .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime())
    .slice(0, 5);
  
  // 주요 질환 추출
  const diseases = [...new Set(injections.map(i => i.disease))];
  const mainDisease = diseases.length > 0 ? DISEASE_NAMES[diseases[0]] || diseases[0] : '해당없음';
  
  return `
진료 의뢰서

작성일: ${today}

■ 환자 정보
성명: ${patient.name} (${patient.gender === 'M' ? '남' : '여'}, ${age}세)
생년월일: ${formatDate(patient.birth_date)}
차트번호: ${patient.chart_number || '-'}

■ 의뢰 사유
${reason}

■ 주요 진단
${mainDisease}

■ 치료 경과
${generateInjectionSummary(injections)}

■ 최근 주사 기록
${recentInjections.length > 0 ? recentInjections.map(inj => 
  `- ${formatDate(inj.injection_date)}: ${inj.eye} ${DRUG_NAMES[inj.drug] || inj.drug} (${inj.insurance_type === 'covered' ? '급여' : inj.insurance_type === 'special' ? '특례' : '비급여'})`
).join('\n') : '주사 기록 없음'}

위 환자를 귀원에 의뢰하오니 진료 부탁드립니다.

${hospitalName}
${doctorName}
`;
}

function generateInjectionSummary(injections: EyeShotInjection[]): string {
  if (injections.length === 0) return '';
  
  // 통계 계산
  const totalCount = injections.length;
  const odCount = injections.filter(i => i.eye === 'OD').length;
  const osCount = injections.filter(i => i.eye === 'OS').length;
  
  // 약물별 통계
  const drugCounts = injections.reduce((acc, inj) => {
    const drugName = DRUG_NAMES[inj.drug] || inj.drug;
    acc[drugName] = (acc[drugName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // 날짜 범위
  const dates = injections.map(i => new Date(i.injection_date));
  const firstDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const lastDate = new Date(Math.max(...dates.map(d => d.getTime())));
  
  return `
주사 치료 요약:
- 총 주사 횟수: ${totalCount}회 (우안: ${odCount}회, 좌안: ${osCount}회)
- 치료 기간: ${formatDate(firstDate.toISOString())} ~ ${formatDate(lastDate.toISOString())}
- 사용 약물: ${Object.entries(drugCounts).map(([drug, count]) => `${drug} ${count}회`).join(', ')}
`;
}

function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 의뢰서 템플릿 저장/불러오기
export function saveReferralTemplate(name: string, template: Partial<ReferralLetterData>, userId?: string) {
  const user = userId || getCurrentUser() || 'default';
  const templates = getReferralTemplates(user);
  templates[name] = template;
  const key = `${STORAGE_KEYS.REFERRAL_TEMPLATES}${user}`;
  localStorage.setItem(key, JSON.stringify(templates));
  
  // 기존 전역 키에서 마이그레이션 (1회만)
  migrateReferralTemplates(user);
}

export function getReferralTemplates(userId?: string): Record<string, Partial<ReferralLetterData>> {
  if (typeof window === 'undefined') return {};
  
  const user = userId || getCurrentUser() || 'default';
  const key = `${STORAGE_KEYS.REFERRAL_TEMPLATES}${user}`;
  
  // 먼저 사용자별 키 확인
  let stored = localStorage.getItem(key);
  
  // 사용자별 키가 없으면 전역 키에서 마이그레이션 시도
  if (!stored) {
    const globalStored = localStorage.getItem('eyeshot_referral_templates');
    if (globalStored) {
      // 전역 데이터를 사용자 키로 복사
      localStorage.setItem(key, globalStored);
      // 전역 키 삭제
      localStorage.removeItem('eyeshot_referral_templates');
      stored = globalStored;
    }
  }
  
  return stored ? JSON.parse(stored) : {};
}

export function deleteReferralTemplate(name: string, userId?: string) {
  const user = userId || getCurrentUser() || 'default';
  const templates = getReferralTemplates(user);
  delete templates[name];
  const key = `${STORAGE_KEYS.REFERRAL_TEMPLATES}${user}`;
  localStorage.setItem(key, JSON.stringify(templates));
}

// 전역 키에서 사용자별 키로 마이그레이션
function migrateReferralTemplates(userId: string) {
  if (typeof window === 'undefined') return;
  
  const globalKey = 'eyeshot_referral_templates';
  const userKey = `${STORAGE_KEYS.REFERRAL_TEMPLATES}${userId}`;
  
  // 전역 키 데이터가 있고 사용자 키가 없을 때만 마이그레이션
  const globalData = localStorage.getItem(globalKey);
  const userData = localStorage.getItem(userKey);
  
  if (globalData && !userData) {
    localStorage.setItem(userKey, globalData);
    localStorage.removeItem(globalKey);
  }
}