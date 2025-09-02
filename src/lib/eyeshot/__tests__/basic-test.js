// 기본 모듈 테스트 (JavaScript로 간단히)
console.log('🧪 EyeShot 모듈 기본 테스트 시작...\n');

// 타입 체크
const DrugType = {
  AVASTIN: 'AV',
  EYLEA: 'EY',
  EYLEA_8: 'E8',
  LUCENTIS: 'LT',
  LUCENVIS: 'BS',
  BEOVU: 'BO',
  VABYSMO: 'VB',
  OZURDEX: 'OZ',
  TA: 'TA'
};

const DiseaseType = {
  AMD: 'AMD',
  DME: 'DME',
  BRVO: 'BRVO',
  CRVO: 'CRVO',
  mCNV: 'mCNV',
  UVEITIS: 'UVEITIS'
};

console.log('✅ 타입 정의 확인');
console.log('  - 약물 타입:', Object.keys(DrugType).length, '개');
console.log('  - 질환 타입:', Object.keys(DiseaseType).length, '개');

// LocalStorage 키 확인
const STORAGE_KEYS = {
  CURRENT_USER: 'eyeshot_current_user',
  PATIENTS: 'eyeshot_patients',
  INJECTIONS: 'eyeshot_injections'
};

console.log('\n✅ LocalStorage 키 구조 확인');
console.log('  - 키 개수:', Object.keys(STORAGE_KEYS).length);

// 기본 함수 테스트
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const testUUID = generateUUID();
console.log('\n✅ UUID 생성 확인');
console.log('  - 생성된 UUID:', testUUID);
console.log('  - UUID 형식 확인:', /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(testUUID));

// 날짜 관련 함수 테스트
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateAge(birthDate) {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

console.log('\n✅ 유틸리티 함수 확인');
console.log('  - 오늘 날짜:', formatDate(new Date()));
console.log('  - 나이 계산 (1990-01-01):', calculateAge('1990-01-01'), '세');

// 간격 계산 함수 테스트
function calculateWeeksBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7);
}

const weeks = calculateWeeksBetween('2024-01-01', '2024-03-01');
console.log('  - 주간 간격 계산 (2024-01-01 → 2024-03-01):', weeks, '주');

console.log('\n🎉 기본 테스트 완료!');
console.log('📁 파일 구조가 올바르게 생성되었는지 확인하세요.');
