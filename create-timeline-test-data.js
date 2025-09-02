// Test data creation script for timeline testing
console.log('Creating test data for timeline...');

// Generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Create test patient
const patient = {
  id: generateId(),
  name: '김타임라인',
  birth_date: '1960-03-15',
  gender: 'M',
  chart_number: 'TL001',
  phone: '010-1234-5678',
  address: '서울시 강남구',
  is_protected: false,
  notes: '양안 주사 치료 중',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

// Save patient to localStorage
const patients = JSON.parse(localStorage.getItem('eyeshot_patients') || '[]');
patients.push(patient);
localStorage.setItem('eyeshot_patients', JSON.stringify(patients));

console.log('Created patient:', patient.name);

// Create multiple injections for both eyes
const injections = [
  // Right eye (OD) injections - EYLEA for AMD
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-06-01',
    eye: 'OD',
    drug: 'EY',
    disease: 'AMD',
    dose_number: 1,
    interval_weeks: 0,
    insurance_type: 'covered',
    insurance_valid: true,
    visual_acuity: 0.5,
    cmt: 320,
    notes: '첫 번째 우안 아일리아 주사',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-07-01',
    eye: 'OD',
    drug: 'EY',
    disease: 'AMD',
    dose_number: 2,
    interval_weeks: 4,
    insurance_type: 'covered',
    insurance_valid: true,
    visual_acuity: 0.6,
    cmt: 310,
    notes: '4주 간격',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-08-01',
    eye: 'OD',
    drug: 'EY',
    disease: 'AMD',
    dose_number: 3,
    interval_weeks: 4,
    insurance_type: 'covered',
    insurance_valid: true,
    visual_acuity: 0.7,
    cmt: 300,
    notes: '4주 간격 유지',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-10-01',
    eye: 'OD',
    drug: 'EY',
    disease: 'AMD',
    dose_number: 4,
    interval_weeks: 8,
    insurance_type: 'covered',
    insurance_valid: true,
    visual_acuity: 0.7,
    cmt: 290,
    notes: '8주 간격으로 연장',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-12-01',
    eye: 'OD',
    drug: 'EY',
    disease: 'AMD',
    dose_number: 5,
    interval_weeks: 8,
    insurance_type: 'covered',
    insurance_valid: true,
    visual_acuity: 0.8,
    cmt: 280,
    notes: '안정적 유지',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Left eye (OS) injections - Mixed drugs for DME
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-06-15',
    eye: 'OS',
    drug: 'AV',
    disease: 'DME',
    dose_number: 1,
    interval_weeks: 0,
    insurance_type: 'uncovered',
    insurance_valid: false,
    visual_acuity: 0.3,
    cmt: 450,
    notes: '좌안 아바스틴 시작',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-07-15',
    eye: 'OS',
    drug: 'AV',
    disease: 'DME',
    dose_number: 2,
    interval_weeks: 4,
    insurance_type: 'uncovered',
    insurance_valid: false,
    visual_acuity: 0.4,
    cmt: 420,
    notes: '당뇨황반부종',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-08-20',
    eye: 'OS',
    drug: 'VB',
    disease: 'DME',
    dose_number: 1,
    interval_weeks: 5,
    insurance_type: 'special',
    insurance_valid: true,
    visual_acuity: 0.5,
    cmt: 380,
    notes: '바비스모로 변경',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-09-25',
    eye: 'OS',
    drug: 'VB',
    disease: 'DME',
    dose_number: 2,
    interval_weeks: 5,
    insurance_type: 'special',
    insurance_valid: true,
    visual_acuity: 0.6,
    cmt: 350,
    notes: '바비스모 2회차',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: generateId(),
    patient_id: patient.id,
    user_id: 'demo-user',
    injection_date: '2024-11-05',
    eye: 'OS',
    drug: 'VB',
    disease: 'DME',
    dose_number: 3,
    interval_weeks: 6,
    insurance_type: 'special',
    insurance_valid: true,
    visual_acuity: 0.6,
    cmt: 330,
    notes: '호전 중',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Save injections to localStorage
const existingInjections = JSON.parse(localStorage.getItem('eyeshot_injections') || '[]');
const allInjections = [...existingInjections, ...injections];
localStorage.setItem('eyeshot_injections', JSON.stringify(allInjections));

console.log(`Created ${injections.length} injections for both eyes`);
console.log('Test data created successfully!');
console.log('Patient ID:', patient.id);