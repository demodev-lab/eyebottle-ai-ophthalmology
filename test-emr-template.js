/**
 * EMR 템플릿 모듈 테스트 스크립트
 */

// EMR 템플릿 함수들을 JavaScript로 변환하여 테스트
const DrugType = {
  AVASTIN: 'avastin',
  EYLEA: 'eylea',
  LUCENTIS: 'lucentis',
  BEOVU: 'beovu',
  VABYSMO: 'vabysmo',
  OZURDEX: 'ozurdex',
  TRIESENCE: 'triesence',
  ILUVIEN: 'iluvien',
  JETREA: 'jetrea'
};

const DiseaseType = {
  AMD: 'wetAMD',
  DME: 'DME',
  BRVO: 'BRVO',
  CRVO: 'CRVO',
  mCNV: 'mCNV',
  CSC: 'CSC'
};

// 기본 EMR 템플릿
const DEFAULT_EMR_TEMPLATE = `[주사 기록]
환자명: {patientName} ({patientGender}, {patientAge}세)
차트번호: {chartNumber}
주사일: {injectionDate}
주사 부위: {eyeKorean}
약물: {drugKorean}
질환: {diseaseKorean}
회차: {sessionCount}회

[검사 결과]
시력: {visualAcuity}
CMT: {cmt}μm

[보험 정보]
구분: {insuranceKorean}`;

// 약물 한글명 매핑
const DRUG_KOREAN_NAMES = {
  [DrugType.AVASTIN]: '아바스틴',
  [DrugType.EYLEA]: '아일리아', 
  [DrugType.LUCENTIS]: '루센티스',
  [DrugType.BEOVU]: '베오뷰',
  [DrugType.VABYSMO]: '바비스모',
  [DrugType.OZURDEX]: '오저덱스',
  [DrugType.TRIESENCE]: '트리에센스',
  [DrugType.ILUVIEN]: '일루비엔',
  [DrugType.JETREA]: '제트레아'
};

// 질환 한글명 매핑
const DISEASE_KOREAN_NAMES = {
  [DiseaseType.AMD]: '습성 나이관련 황반변성',
  [DiseaseType.DME]: '당뇨황반부종',
  [DiseaseType.BRVO]: '분지망막정맥폐쇄',
  [DiseaseType.CRVO]: '중심망막정맥폐쇄',
  [DiseaseType.mCNV]: '근시성 맥락막신생혈관',
  [DiseaseType.CSC]: '중심장액맥락망막병증'
};

// 보험 타입 한글명 매핑
const INSURANCE_KOREAN_NAMES = {
  covered: '급여',
  special: '특례',
  uncovered: '비급여',
  protected: '보호환자'
};

// 눈 한글명 매핑
const EYE_KOREAN_NAMES = {
  right: '우안',
  left: '좌안', 
  both: '양안'
};

/**
 * 환자 나이 계산
 */
function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * EMR 템플릿 변수 생성
 */
function createEMRVariables(patient, injection) {
  const age = calculateAge(patient.birthDate);
  
  return {
    patientName: patient.name,
    patientGender: patient.gender === 'male' ? '남' : '여',
    patientAge: age,
    chartNumber: patient.chartNumber || '미등록',
    injectionDate: injection.injectionDate,
    eye: injection.eye,
    eyeKorean: EYE_KOREAN_NAMES[injection.eye],
    drug: injection.drugType,
    drugKorean: DRUG_KOREAN_NAMES[injection.drugType],
    disease: injection.diseaseType,
    diseaseKorean: DISEASE_KOREAN_NAMES[injection.diseaseType],
    sessionCount: injection.sessionCount || 1,
    visualAcuity: injection.visualAcuity || '',
    cmt: injection.cmt || '',
    hba1c: injection.hba1c || '',
    insuranceType: injection.insuranceType,
    insuranceKorean: INSURANCE_KOREAN_NAMES[injection.insuranceType],
    notes: injection.notes
  };
}

/**
 * 템플릿 변수 치환
 */
function replaceTemplateVariables(template, variables) {
  let result = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result = result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    }
  });
  
  // 미사용 변수 제거
  result = result.replace(/{[^}]+}/g, '');
  
  return result.trim();
}

/**
 * EMR 텍스트 생성 (메인 함수)
 */
function generateEMRText(patient, injection, customTemplate) {
  const variables = createEMRVariables(patient, injection);
  const template = customTemplate || DEFAULT_EMR_TEMPLATE;
  
  return replaceTemplateVariables(template, variables);
}

// 테스트 데이터
const testPatient = {
  id: '640ad0ad-6f59-4566-81ff-ad1f02944e7a',
  name: '이EMR',
  gender: 'male',
  birthDate: '1950-01-15',
  chartNumber: null,
  phone: null,
  isProtected: false
};

const testInjection = {
  id: 'test-injection-1',
  patientId: testPatient.id,
  injectionDate: '2025-09-01',
  drugType: 'avastin',
  eye: 'right',
  diseaseType: 'wetAMD',
  insuranceType: 'covered',
  sessionCount: 1,
  visualAcuity: 0.8,
  cmt: 280,
  notes: '정상적인 주사 시행'
};

// 테스트 실행
console.log('=== EMR 템플릿 모듈 테스트 시작 ===\n');

// 1. 나이 계산 테스트
const age = calculateAge(testPatient.birthDate);
console.log('1. 나이 계산 테스트:');
console.log(`   환자 생년월일: ${testPatient.birthDate}`);
console.log(`   계산된 나이: ${age}세\n`);

// 2. 템플릿 변수 생성 테스트
const variables = createEMRVariables(testPatient, testInjection);
console.log('2. 템플릿 변수 생성 테스트:');
console.log('   생성된 변수들:');
Object.entries(variables).forEach(([key, value]) => {
  console.log(`     ${key}: ${value}`);
});
console.log('');

// 3. EMR 텍스트 생성 테스트
const emrText = generateEMRText(testPatient, testInjection);
console.log('3. EMR 텍스트 생성 테스트:');
console.log('   생성된 EMR 텍스트:');
console.log('   ' + '='.repeat(40));
console.log(emrText.split('\n').map(line => '   ' + line).join('\n'));
console.log('   ' + '='.repeat(40));

console.log('\n✅ EMR 템플릿 모듈 테스트 완료!');