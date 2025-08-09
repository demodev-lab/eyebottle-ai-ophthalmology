// 대시보드 통계 관련 Supabase 함수들
// import { createClient } from '@/utils/supabase/client';
import { 
  DashboardStats, 
  TreatmentMethod, 
  RiskLevel 
} from '@/types/database';
import { getPatientsByContext } from './patients-context';
import { getMyopiaRecords, getMyopiaThresholdSettings } from '../supabase-storage';
import { 
  calculateProgressionRateSupabase,
  isActivePatient, 
  isRecentPatient 
} from '@/lib/calculations';

// 대시보드 통계 로드
export async function loadDashboardStats(userId?: string): Promise<DashboardStats> {
  console.log('[Supabase Dashboard] Loading dashboard stats for user:', userId);
  
  try {
    // MyoCare 대시보드는 근시 환자만 표시 - 'myopia' 컨텍스트 사용
    console.log('[Supabase Dashboard] Calling getPatientsByContext with myopia context, userId:', userId);
    const patients = await getPatientsByContext('myopia', userId);
    console.log('[Supabase Dashboard] Received myopia patients:', patients.length, 'patients');
    
    // 임계값 설정 조회
    const settings = await getMyopiaThresholdSettings();
    if (!settings) {
      console.warn('[Supabase Dashboard] No threshold settings found');
      return {
        totalPatients: patients.length,
        highRiskPatients: 0,
        mediumRiskPatients: 0,
        activePatients: 0,
        recentPatients: 0,
        treatmentDistribution: {} as Record<TreatmentMethod, number>,
      };
    }
    
    // 통계 계산을 위한 변수
    let highRisk = 0;
    let mediumRisk = 0;
    let active = 0;
    let recent = 0;
    const treatmentCount: Partial<Record<TreatmentMethod, number>> = {};
    
    // 각 환자에 대한 통계 계산
    for (const patient of patients) {
      // 환자별 검사 기록 조회
      const visits = await getMyopiaRecords(patient.id);
      
      // 활성 환자 확인 (방문 기록이 있는 경우)
      if (visits.length > 0) {
        const latestVisit = visits.sort((a, b) => 
          new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
        )[0];
        
        if (isActivePatient(latestVisit.exam_date)) {
          active++;
          
          // 활성 환자의 위험도 계산
          if (visits.length >= 2) {
            // 최근 2개 방문만 사용하여 진행률 계산
            const sortedVisits = visits.sort((a, b) => 
              new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
            );
            const recentVisits = sortedVisits.slice(-2);
            const progression = calculateProgressionRateSupabase(recentVisits, settings);
            
            if (progression.riskLevel === RiskLevel.RED) {
              highRisk++;
            } else if (progression.riskLevel === RiskLevel.YELLOW) {
              mediumRisk++;
            }
          }
          
          // 활성 환자의 치료방법 분포
          const latestTreatment = latestVisit.myopia_treatments?.[0];
          if (latestTreatment?.treatment_method) {
            const method = latestTreatment.treatment_method as TreatmentMethod;
            treatmentCount[method] = (treatmentCount[method] || 0) + 1;
          } else {
            // 치료방법이 없는 경우 'none'으로 카운트
            treatmentCount[TreatmentMethod.NONE] = (treatmentCount[TreatmentMethod.NONE] || 0) + 1;
          }
        }
      }
      
      // 최근 등록 환자
      if (isRecentPatient(patient.created_at)) {
        recent++;
      }
    }
    
    console.log('[Supabase Dashboard] Stats calculated:', {
      totalPatients: patients.length,
      highRisk,
      mediumRisk,
      active,
      recent
    });
    
    return {
      totalPatients: patients.length,
      highRiskPatients: highRisk,
      mediumRiskPatients: mediumRisk,
      activePatients: active,
      recentPatients: recent,
      treatmentDistribution: treatmentCount as Record<TreatmentMethod, number>,
    };
  } catch (error) {
    console.error('[Supabase Dashboard] Error loading stats:', error);
    return {
      totalPatients: 0,
      highRiskPatients: 0,
      mediumRiskPatients: 0,
      activePatients: 0,
      recentPatients: 0,
      treatmentDistribution: {} as Record<TreatmentMethod, number>,
    };
  }
}

// 아래 함수들은 누락된 의존성으로 인해 현재 사용되지 않음
// TODO: 필요시 구현 또는 제거

/*
// 환자별 위험도 계산 (차트용) - 현재 미사용
// getVisits와 getUserSettings 함수가 정의되지 않아 주석 처리
export async function getPatientRiskDistribution(): Promise<{
  patientId: string;
  patientName: string;
  riskLevel: RiskLevel;
  latestProgression: number;
}[]> {
  console.log('[Supabase Dashboard] Getting patient risk distribution');
  
  try {
    const patients = await getPatients();
    const settings = await getUserSettings();
    const allVisits = await getVisits();
    
    // 환자별로 검사 기록 그룹화
    const visitsByPatient = new Map<string, typeof allVisits>();
    allVisits.forEach(visit => {
      const patientVisits = visitsByPatient.get(visit.patient_id) || [];
      patientVisits.push(visit);
      visitsByPatient.set(visit.patient_id, patientVisits);
    });
    
    const distribution = patients.map(patient => {
      const visits = visitsByPatient.get(patient.id) || [];
      
      let riskLevel = RiskLevel.NORMAL;
      let latestProgression = 0;
      
      if (visits.length >= 2) {
        const sortedVisits = visits.sort((a, b) => 
          new Date(a.visit_date).getTime() - new Date(b.visit_date).getTime()
        );
        const recentVisits = sortedVisits.slice(-2);
        const progression = calculateProgressionRate(recentVisits, settings);
        
        riskLevel = progression.riskLevel;
        // AL 진행률을 우선, 없으면 SE 진행률 사용
        latestProgression = progression.al_od || progression.al_os || 
                           progression.se_od || progression.se_os || 0;
      }
      
      return {
        patientId: patient.id,
        patientName: patient.name,
        riskLevel,
        latestProgression
      };
    });
    
    return distribution;
  } catch (error) {
    console.error('[Supabase Dashboard] Error getting risk distribution:', error);
    return [];
  }
}
*/

/*
// 치료방법별 효과 분석 (차트용) - 현재 미사용
// getVisits, getUserSettings, calculateProgressionRate 함수가 정의되지 않아 주석 처리
export async function getTreatmentEffectiveness(): Promise<{
  method: TreatmentMethod;
  avgProgression: number;
  patientCount: number;
}[]> {
  console.log('[Supabase Dashboard] Getting treatment effectiveness');
  
  try {
    const allVisits = await getVisits();
    const settings = await getUserSettings();
    
    // 치료방법별로 그룹화
    const treatmentGroups = new Map<TreatmentMethod, {
      progressions: number[];
      patientIds: Set<string>;
    }>();
    
    // 환자별로 검사 기록 그룹화
    const visitsByPatient = new Map<string, typeof allVisits>();
    allVisits.forEach(visit => {
      const patientVisits = visitsByPatient.get(visit.patient_id) || [];
      patientVisits.push(visit);
      visitsByPatient.set(visit.patient_id, patientVisits);
    });
    
    // 각 환자의 치료 효과 계산
    visitsByPatient.forEach((visits, patientId) => {
      if (visits.length >= 2) {
        const sortedVisits = visits.sort((a, b) => 
          new Date(a.visit_date).getTime() - new Date(b.visit_date).getTime()
        );
        
        // 치료 방법이 있는 방문 찾기
        const treatmentVisit = sortedVisits.find(v => v.treatment_method);
        if (treatmentVisit && treatmentVisit.treatment_method) {
          // 치료 시작 후의 진행률 계산
          const afterTreatment = sortedVisits.filter(v => 
            new Date(v.visit_date) >= new Date(treatmentVisit.visit_date)
          );
          
          if (afterTreatment.length >= 2) {
            const progression = calculateProgressionRate(
              afterTreatment.slice(0, 2), 
              settings
            );
            
            const progressionValue = progression.al_od || progression.al_os || 
                                   progression.se_od || progression.se_os || 0;
            
            const group = treatmentGroups.get(treatmentVisit.treatment_method) || {
              progressions: [],
              patientIds: new Set()
            };
            
            group.progressions.push(progressionValue);
            group.patientIds.add(patientId);
            treatmentGroups.set(treatmentVisit.treatment_method, group);
          }
        }
      }
    });
    
    // 평균 계산
    const results = Array.from(treatmentGroups.entries()).map(([method, data]) => ({
      method,
      avgProgression: data.progressions.reduce((a, b) => a + b, 0) / data.progressions.length,
      patientCount: data.patientIds.size
    }));
    
    return results;
  } catch (error) {
    console.error('[Supabase Dashboard] Error getting treatment effectiveness:', error);
    return [];
  }
}
*/