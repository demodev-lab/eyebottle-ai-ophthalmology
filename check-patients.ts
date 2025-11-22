
import { createClient } from '@supabase/supabase-js';
import path from 'path';

// Env vars are loaded via node --env-file=.env.local

// Helper types
type ProgressionResult = {
  riskLevel?: string;
  se_od?: number;
  se_os?: number;
  al_od?: number;
  al_os?: number;
};

// Admin Client 생성 (직접 구현 - 상대 경로 import 문제 회피)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Error: Missing env vars. Check .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function checkPatient(name: string) {
  console.log(`\n\n========== Checking Patient: ${name} ==========`);

  // 1. 환자 검색
  const { data: patients, error: pError } = await supabase
    .from('patients')
    .select('*')
    .ilike('patient_name', `%${name}%`) // patient_name 컬럼 사용
    .order('created_at', { ascending: false });

  if (pError) {
    console.error('Error finding patient:', pError);
    return;
  }

  if (!patients || patients.length === 0) {
    console.log('No patient found.');
    return;
  }

  console.log(`Found ${patients.length} patient(s). Using the first one.`);
  const patient = patients[0];
  console.log('Patient Info:', { 
    id: patient.id, 
    name: patient.patient_name, 
    birth: patient.birth_date 
  });

  // 2. Myopia Records 조회
  const { data: records, error: rError } = await supabase
    .from('myopia_records')
    .select(`
      *,
      myopia_eye_data (*)
    `)
    .eq('patient_id', patient.id)
    .order('exam_date', { ascending: false }); // 최신순

  if (rError) {
    console.error('Error fetching records:', rError);
    return;
  }

  if (!records || records.length === 0) {
    console.log('No myopia records found.');
    return;
  }

  console.log(`Found ${records.length} records.`);
  
  // 데이터 검증 및 출력
  records.forEach((rec, idx) => {
    console.log(`\n[Record #${idx + 1}] Date: ${rec.exam_date}`);
    
    if (!rec.myopia_eye_data || rec.myopia_eye_data.length === 0) {
      console.log('  ⚠️ WARNING: No eye data linked to this record!');
    } else {
      rec.myopia_eye_data.forEach((eye: any) => {
        console.log(`  - ${eye.eye_type}: AL=${eye.axial_length}, Sph=${eye.sphere}, Cyl=${eye.cylinder}`);
        if (eye.axial_length === null || eye.axial_length === undefined) {
          console.log(`    ⚠️ WARNING: Axial Length is missing for ${eye.eye_type}`);
        }
      });
    }
  });

  // 3. 진행률 계산 시뮬레이션 (최신 2개 사용)
  if (records.length >= 2) {
    console.log('\n--- Simulation Logic Check ---');
    // 날짜순 정렬 (오래된 것 -> 최신 것)
    // 로직 상: sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    // records는 현재 exam_date 내림차순(최신 -> 과거)임.
    
    // 최신 2개 가져오기
    const recentTwo = records.slice(0, 2); // [최신, 그전]
    
    // 계산 로직에서는 오래된 것 -> 최신 순으로 정렬해서 씀.
    const sortedForCalc = [...recentTwo].sort((a, b) => 
      new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
    );
    
    const first = sortedForCalc[0]; // 그전 (과거)
    const last = sortedForCalc[1];  // 최신 (현재)
    
    console.log(`Comparing:\n  First(Past): ${first.exam_date}\n  Last(Recent): ${last.exam_date}`);
    
    const daysDiff = (new Date(last.exam_date).getTime() - new Date(first.exam_date).getTime()) / (1000 * 3600 * 24);
    console.log(`  Days Diff: ${daysDiff} days`);
    
    if (daysDiff < 7) {
      console.log('  ⚠️ Issue: Less than 7 days interval. Risk calculation will return NORMAL.');
    }

    // AL 데이터 체크
    const firstOd = first.myopia_eye_data.find((e: any) => e.eye_type === 'OD');
    const lastOd = last.myopia_eye_data.find((e: any) => e.eye_type === 'OD');
    
    const firstOs = first.myopia_eye_data.find((e: any) => e.eye_type === 'OS');
    const lastOs = last.myopia_eye_data.find((e: any) => e.eye_type === 'OS');
    
    console.log('  OD Data Check:', { 
      firstAL: firstOd?.axial_length, 
      lastAL: lastOd?.axial_length,
      valid: (firstOd?.axial_length != null && lastOd?.axial_length != null)
    });

    console.log('  OS Data Check:', { 
      firstAL: firstOs?.axial_length, 
      lastAL: lastOs?.axial_length,
      valid: (firstOs?.axial_length != null && lastOs?.axial_length != null)
    });
    
    const hasValidAL = (firstOd?.axial_length != null && lastOd?.axial_length != null) || 
                       (firstOs?.axial_length != null && lastOs?.axial_length != null);
                       
    if (!hasValidAL) {
      console.log('  ⚠️ Issue: No valid AL progression data pair found. Risk calculation might fail or return NORMAL.');
    } else {
      console.log('  ✅ AL Data seems sufficient for calculation.');
    }
  } else {
    console.log('\n⚠️ Not enough records (need 2+) to calculate progression.');
  }
}

async function main() {
  await checkPatient('사민석');
  await checkPatient('강다현');
}

main();

