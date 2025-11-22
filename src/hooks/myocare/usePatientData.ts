import { useState, useEffect, useCallback } from 'react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { getPatientById } from '@/lib/supabase/patients';
import type { Patient } from '@/types/database';

interface UsePatientDataReturn {
  patient: Patient | null;
  loading: boolean;
  error: string | null;
  refreshPatient: () => Promise<void>;
}

export function usePatientData(patientId: string | undefined): UsePatientDataReturn {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { supabase, isLoading: authLoading } = useSupabaseAuth();

  const loadPatientData = useCallback(async () => {
    if (!patientId) {
      console.log('[usePatientData] No patient ID provided');
      setError('환자 ID가 없습니다');
      setLoading(false);
      return;
    }

    if (!supabase || authLoading) {
      console.log('[usePatientData] Waiting for auth...');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[usePatientData] Loading patient data for ID:', patientId);
      const patientData = await getPatientById(patientId);
      
      if (!patientData) {
        throw new Error('환자 정보를 찾을 수 없습니다');
      }
      
      console.log('[usePatientData] Patient data loaded successfully');
      setPatient(patientData);
    } catch (err) {
      console.error('[usePatientData] Error loading patient:', err);
      setError(err instanceof Error ? err.message : '환자 정보를 불러오는데 실패했습니다');
      setPatient(null);
    } finally {
      setLoading(false);
    }
  }, [patientId, supabase, authLoading]);

  useEffect(() => {
    loadPatientData();
  }, [loadPatientData]);

  return {
    patient,
    loading,
    error,
    refreshPatient: loadPatientData
  };
}