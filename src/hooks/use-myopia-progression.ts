'use client';

import { useEffect, useState, useCallback } from 'react';
import { 
  getPatientById, 
  getMyopiaRecords, 
  getMyopiaThresholdSettings 
} from '@/lib/supabase-storage';
import { calculateProgressionRateSupabase } from '@/lib/calculations';
import { Tables } from '@/types/supabase';
import { RiskLevel } from '@/types/database';

// 환자의 근시 진행 데이터를 관리하는 커스텀 훅
export function useMyopiaProgression(patientId: string | null) {
  const [patient, setPatient] = useState<Tables<'patients'> | null>(null);
  const [visits, setVisits] = useState<Tables<'myopia_records'>[]>([]);
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [progression, setProgression] = useState<ReturnType<typeof calculateProgressionRateSupabase> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!patientId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // 병렬로 데이터 로드
      const [patientData, records, settings] = await Promise.all([
        getPatientById(patientId),
        getMyopiaRecords(patientId),
        getMyopiaThresholdSettings()
      ]);

      if (!patientData) {
        setError('환자 정보를 찾을 수 없습니다.');
        return;
      }

      setPatient(patientData);
      setThresholdSettings(settings);

      // 방문 날짜 기준으로 오래된 것부터 최신순으로 정렬
      const sortedVisits = [...records].sort((a, b) => {
        return new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime();
      });
      
      setVisits(sortedVisits);

      // 최근 2개 방문으로 진행률 계산
      if (sortedVisits.length >= 2 && settings) {
        const recentVisits = sortedVisits.slice(-2);
        const progressionData = calculateProgressionRateSupabase(recentVisits, settings);
        setProgression(progressionData);
      } else {
        setProgression(null);
      }

    } catch (err) {
      console.error('[useMyopiaProgression] Error loading data:', err);
      setError('데이터를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const reload = () => {
    loadData();
  };

  return {
    patient,
    visits,
    thresholdSettings,
    progression,
    riskLevel: progression?.riskLevel || RiskLevel.NORMAL,
    isLoading,
    error,
    reload
  };
}

// 여러 환자의 진행률을 한번에 계산하는 훅 (patients 페이지용)
export function useMultiplePatientProgressions() {
  const [patients, setPatients] = useState<Tables<'patients'>[]>([]);
  const [progressions, setProgressions] = useState<Map<string, any>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [allPatients, settings] = await Promise.all([
        getPatients(),
        getMyopiaThresholdSettings()
      ]);

      if (!settings) {
        console.warn('[useMultiplePatientProgressions] No threshold settings found');
        setPatients(allPatients);
        setIsLoading(false);
        return;
      }

      const progressionMap = new Map();

      // 각 환자의 진행률 계산
      for (const patient of allPatients) {
        const visits = await getMyopiaRecords(patient.id);
        
        if (visits.length >= 2) {
          const sortedVisits = visits.sort((a, b) => 
            new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
          );
          const recentVisits = sortedVisits.slice(-2);
          const progression = calculateProgressionRateSupabase(recentVisits, settings);
          
          progressionMap.set(patient.id, {
            progression,
            lastVisitDate: sortedVisits[sortedVisits.length - 1].exam_date,
            visitCount: visits.length
          });
        } else if (visits.length === 1) {
          progressionMap.set(patient.id, {
            progression: null,
            lastVisitDate: visits[0].exam_date,
            visitCount: 1
          });
        }
      }

      setPatients(allPatients);
      setProgressions(progressionMap);

    } catch (err) {
      console.error('[useMultiplePatientProgressions] Error loading data:', err);
      setError('데이터를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    patients,
    progressions,
    isLoading,
    error,
    reload: loadData
  };
}

// getPatients import 추가
import { getPatients } from '@/lib/supabase-storage';