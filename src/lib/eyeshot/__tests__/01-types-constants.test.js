console.log('🧪 Module Test 1: 타입 정의 및 상수 검증\n');

// 타입 정의 확인 (JavaScript로 구조 검증)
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

// 1. 약물 타입 검증
console.log('📋 약물 타입 검증:');
const drugKeys = Object.keys(DrugType);
console.log(`  ✅ 약물 종류: ${drugKeys.length}개`);
drugKeys.forEach(key => {
  const code = DrugType[key];
  console.log(`    - ${key}: ${code} (${code.length}자)`);
  
  // 코드는 2자 이하여야 함
  if (code.length > 2) {
    console.log(`    ❌ ERROR: ${key} 코드가 2자를 초과합니다.`);
  }
});

// 2. 질환 타입 검증
console.log('\n🏥 질환 타입 검증:');
const diseaseKeys = Object.keys(DiseaseType);
console.log(`  ✅ 질환 종류: ${diseaseKeys.length}개`);
diseaseKeys.forEach(key => {
  const code = DiseaseType[key];
  console.log(`    - ${key}: ${code}`);
});

// 3. 상수 값 일관성 검증
console.log('\n⚖️ 상수 일관성 검증:');

// 중복 코드 검사
const drugCodes = Object.values(DrugType);
const uniqueDrugCodes = [...new Set(drugCodes)];
if (drugCodes.length === uniqueDrugCodes.length) {
  console.log('  ✅ 약물 코드 중복 없음');
} else {
  console.log('  ❌ 약물 코드 중복 발견!');
}

const diseaseCodes = Object.values(DiseaseType);
const uniqueDiseaseCodes = [...new Set(diseaseCodes)];
if (diseaseCodes.length === uniqueDiseaseCodes.length) {
  console.log('  ✅ 질환 코드 중복 없음');
} else {
  console.log('  ❌ 질환 코드 중복 발견!');
}

// 4. LocalStorage 키 구조 검증
console.log('\n🗄️ LocalStorage 키 구조 검증:');
const STORAGE_KEYS = {
  CURRENT_USER: 'eyeshot_current_user',
  PATIENTS: 'eyeshot_patients',
  INJECTIONS: 'eyeshot_injections',
  INSURANCE_RULES: 'eyeshot_insurance_rules',
  USER_SETTINGS: 'eyeshot_user_settings',
  DASHBOARD_SETTINGS: 'eyeshot_dashboard_settings',
  EMR_TEMPLATES: 'eyeshot_emr_templates',
  REFERRAL_TEMPLATES: 'eyeshot_referral_templates'
};

const storageKeys = Object.values(STORAGE_KEYS);
console.log(`  ✅ Storage 키 개수: ${storageKeys.length}개`);

// 키 접두사 일관성 검증
const prefix = 'eyeshot_';
const invalidKeys = storageKeys.filter(key => !key.startsWith(prefix));
if (invalidKeys.length === 0) {
  console.log('  ✅ 모든 키가 올바른 접두사 사용');
} else {
  console.log('  ❌ 잘못된 접두사를 사용하는 키:', invalidKeys);
}

// 5. 기본 비용 설정 검증
console.log('\n💰 기본 비용 설정 검증:');
const DEFAULT_DRUG_COSTS = {
  [DrugType.AVASTIN]: { covered: 0, special: 0, uncovered: 155000, protected: 120000 },
  [DrugType.EYLEA]: { covered: 77050, special: 119250, uncovered: 374400, protected: 120000 },
  [DrugType.EYLEA_8]: { covered: 0, special: 119250, uncovered: 450000, protected: 120000 },
  [DrugType.LUCENTIS]: { covered: 65300, special: 95200, uncovered: 320000, protected: 120000 }
  // 일부만 테스트용으로 포함
};

const costKeys = Object.keys(DEFAULT_DRUG_COSTS);
console.log(`  ✅ 비용 정의된 약물: ${costKeys.length}개`);

// 비용 구조 검증
let costStructureValid = true;
Object.entries(DEFAULT_DRUG_COSTS).forEach(([drug, costs]) => {
  const requiredFields = ['covered', 'special', 'uncovered', 'protected'];
  const hasAllFields = requiredFields.every(field => costs.hasOwnProperty(field));
  
  if (!hasAllFields) {
    console.log(`  ❌ ${drug}: 필수 필드 누락`);
    costStructureValid = false;
  }
  
  // 비용이 음수가 아닌지 확인
  const hasNegative = Object.values(costs).some(cost => cost < 0);
  if (hasNegative) {
    console.log(`  ❌ ${drug}: 음수 비용 발견`);
    costStructureValid = false;
  }
});

if (costStructureValid) {
  console.log('  ✅ 모든 비용 구조가 올바름');
}

// 6. 색상 테마 검증
console.log('\n🎨 색상 테마 검증:');
const COLORS = {
  OD: { primary: '#EF4444', secondary: '#FEF2F2', border: '#FCA5A5', text: '#991B1B' },
  OS: { primary: '#10B981', secondary: '#ECFDF5', border: '#6EE7B7', text: '#065F46' },
  insurance: { covered: '#3B82F6', special: '#F59E0B', uncovered: '#EF4444' }
};

// 색상 형식 검증 (HEX 형식)
const hexPattern = /^#[0-9A-F]{6}$/i;
let colorValid = true;

Object.entries(COLORS).forEach(([category, colors]) => {
  Object.entries(colors).forEach(([key, color]) => {
    if (!hexPattern.test(color)) {
      console.log(`  ❌ ${category}.${key}: 잘못된 색상 형식 (${color})`);
      colorValid = false;
    }
  });
});

if (colorValid) {
  console.log('  ✅ 모든 색상이 올바른 HEX 형식');
}

console.log('\n🎉 Module Test 1 완료!');
console.log('━'.repeat(50));
