import { patientStorage } from './patient-storage';
import { injectionStorage } from './injection-storage';
import { DrugType, DiseaseType } from '@/types/eyeshot-database';

export function initializeDummyData(userId?: string) {
  // Use passed userId or get from localStorage
  const currentUserId = userId || localStorage.getItem('eyeshot_current_user') || 'test-doctor-id';
  if (typeof window !== 'undefined') {
    localStorage.setItem('eyeshot_patients', JSON.stringify([]));
    localStorage.setItem('eyeshot_injections', JSON.stringify([]));
  }

  const patients = [
    {
      name: '김철수',
      gender: 'M' as const,
      birth_date: '1955-03-15',
      chart_number: 'C2024001',
      is_protected: false
    },
    {
      name: '이영희',
      gender: 'F' as const,
      birth_date: '1960-07-22',
      chart_number: 'C2024002',
      is_protected: true
    },
    {
      name: '박민수',
      gender: 'M' as const,
      birth_date: '1958-11-08',
      chart_number: 'C2024003',
      is_protected: false
    },
    {
      name: '정미란',
      gender: 'F' as const,
      birth_date: '1962-05-30',
      chart_number: 'C2024004',
      is_protected: false
    },
    {
      name: '최상호',
      gender: 'M' as const,
      birth_date: '1957-09-12',
      chart_number: 'C2024005',
      is_protected: false
    }
  ];

  const createdPatients = patients.map(patientData => {
    const patient = patientStorage.create({
      ...patientData,
      user_id: currentUserId
    });
    return patient;
  });

  const patient1 = createdPatients[0];
  const injectionDates1 = [
    '2024-01-15', '2024-02-12', '2024-03-11', '2024-04-08',
    '2024-05-06', '2024-06-17', '2024-08-12'
  ];
  
  injectionDates1.forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient1.id,
      injection_date: date,
      injection_eye: 'OD',
      drug_type: DrugType.EYLEA,
      disease: DiseaseType.AMD,
      insurance_type: 'covered',
      visual_acuity: 0.5 + index * 0.05,
      cmt: 320 - index * 10,
      notes: index === 0 ? '초기 치료 시작' : undefined
    });
    
    if (index > 0) {
      const leftDate = new Date(date);
      leftDate.setDate(leftDate.getDate() + 7);
      injectionStorage.create({
        patient_id: patient1.id,
        injection_date: leftDate.toISOString().split('T')[0],
        injection_eye: 'OS',
        drug_type: DrugType.EYLEA,
        disease: DiseaseType.AMD,
        insurance_type: 'covered',
        visual_acuity: 0.4 + index * 0.05,
        cmt: 350 - index * 12
      });
    }
  });

  const patient2 = createdPatients[1];
  const injectionDates2 = [
    '2024-02-05', '2024-03-04', '2024-04-01', '2024-04-29',
    '2024-06-10', '2024-07-22', '2024-08-26'
  ];
  
  injectionDates2.forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient2.id,
      injection_date: date,
      injection_eye: 'OS',
      drug_type: DrugType.AVASTIN,
      disease: DiseaseType.DME,
      insurance_type: 'uncovered',
      visual_acuity: 0.3 + index * 0.03,
      cmt: 420 - index * 15,
      hba1c: 7.5 - index * 0.1,
      notes: index === 0 ? '당뇨 조절 중' : undefined
    });
  });

  const patient3 = createdPatients[2];
  
  ['2024-01-20', '2024-02-17', '2024-03-16'].forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient3.id,
      injection_date: date,
      injection_eye: 'OD',
      drug_type: DrugType.LUCENTIS,
      disease: DiseaseType.BRVO,
      insurance_type: 'covered',
      visual_acuity: 0.2 + index * 0.1,
      cmt: 480 - index * 30
    });
  });
  
  ['2024-05-20', '2024-08-25'].forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient3.id,
      injection_date: date,
      injection_eye: 'OD',
      drug_type: DrugType.OZURDEX,
      disease: DiseaseType.BRVO,
      insurance_type: 'covered',
      visual_acuity: 0.5 + index * 0.1,
      cmt: 380 - index * 20,
      notes: index === 0 ? '스테로이드 전환' : undefined
    });
  });

  const patient4 = createdPatients[3];
  const injectionDates4 = [
    '2024-03-10', '2024-04-14', '2024-05-19', '2024-07-07', '2024-08-18'
  ];
  
  injectionDates4.forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient4.id,
      injection_date: date,
      injection_eye: 'OD',
      drug_type: DrugType.BEOVU,
      disease: DiseaseType.mCNV,
      insurance_type: 'special',
      visual_acuity: 0.6 + index * 0.05,
      cmt: 280 - index * 8,
      mnv_positive: true
    });
    
    if (index < 3) {
      const leftDate = new Date(date);
      leftDate.setDate(leftDate.getDate() + 14);
      injectionStorage.create({
        patient_id: patient4.id,
        injection_date: leftDate.toISOString().split('T')[0],
        injection_eye: 'OS',
        drug_type: DrugType.BEOVU,
        disease: DiseaseType.mCNV,
        insurance_type: 'special',
        visual_acuity: 0.7 + index * 0.05,
        cmt: 270 - index * 5,
        mnv_positive: true
      });
    }
  });

  const patient5 = createdPatients[4];
  const injectionDates5 = [
    '2024-04-01', '2024-05-01', '2024-06-01', '2024-07-01',
    '2024-08-15', '2024-09-01'
  ];
  
  injectionDates5.forEach((date, index) => {
    injectionStorage.create({
      patient_id: patient5.id,
      injection_date: date,
      injection_eye: 'OD',
      drug_type: DrugType.VABYSMO,
      disease: DiseaseType.AMD,
      insurance_type: index < 4 ? 'special' : 'uncovered',
      visual_acuity: 0.4 + index * 0.08,
      cmt: 340 - index * 15,
      fluid_positive: index < 4,
      notes: index === 4 ? '보험 한도 초과, 비급여 전환' : undefined
    });
  });

  return {
    patients: createdPatients,
    message: '테스트 데이터가 성공적으로 생성되었습니다.',
    summary: {
      totalPatients: createdPatients.length,
      totalInjections: 38,
      diseases: ['AMD', 'DME', 'BRVO', 'mCNV'],
      drugs: ['EYLEA', 'AVASTIN', 'LUCENTIS', 'OZURDEX', 'BEOVU', 'VABYSMO']
    }
  };
}

export function clearAllData() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('eyeshot_patients');
    localStorage.removeItem('eyeshot_injections');
    localStorage.removeItem('eyeshot_insurance_rules');
    localStorage.removeItem('eyeshot_user_settings');
    localStorage.removeItem('eyeshot_dashboard_settings');
    localStorage.removeItem('eyeshot_emr_templates');
    localStorage.removeItem('eyeshot_referral_templates');
  }
}
