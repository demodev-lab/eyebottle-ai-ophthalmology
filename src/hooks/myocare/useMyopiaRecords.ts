import { useState, useEffect, useCallback } from 'react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { getMyopiaRecords, deleteMyopiaRecord } from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

interface UseMyopiaRecordsReturn {
  visits: MyopiaRecordWithData[];
  loading: boolean;
  error: string | null;
  refreshVisits: () => Promise<void>;
  handleSave: (visitId: string, editingData: any) => Promise<void>;
  handleDelete: (visitId: string) => Promise<void>;
}

export function useMyopiaRecords(patientId: string | undefined): UseMyopiaRecordsReturn {
  const [visits, setVisits] = useState<MyopiaRecordWithData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { supabase, isLoading: authLoading } = useSupabaseAuth();

  const loadMyopiaRecords = useCallback(async () => {
    if (!patientId) {
      console.log('[useMyopiaRecords] No patient ID provided');
      setVisits([]);
      setLoading(false);
      return;
    }

    if (!supabase || authLoading) {
      console.log('[useMyopiaRecords] Waiting for auth...');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[useMyopiaRecords] Loading records for patient:', patientId);
      const myopiaRecords = await getMyopiaRecords(patientId);
      
      // 날짜순으로 정렬 (최근 날짜가 먼저)
      const sortedVisits = [...myopiaRecords].sort((a: any, b: any) => {
        const dateA = new Date(a.examination_date || '');
        const dateB = new Date(b.examination_date || '');
        return dateB.getTime() - dateA.getTime();
      });
      
      console.log('[useMyopiaRecords] Loaded and sorted visits:', sortedVisits.length);
      setVisits(sortedVisits);
    } catch (err) {
      console.error('[useMyopiaRecords] Error loading records:', err);
      setError(err instanceof Error ? err.message : '기록을 불러오는데 실패했습니다');
      setVisits([]);
    } finally {
      setLoading(false);
    }
  }, [patientId, supabase, authLoading]);

  const handleSave = useCallback(async (visitId: string, editingData: any) => {
    console.log('[useMyopiaRecords] Saving visit:', visitId, editingData);
    
    try {
      const { updateMyopiaRecord } = await import('@/lib/supabase-storage');
      
      // 데이터 변환 및 저장
      const updates = {
        exam_date: editingData.visit_date,
        od_data: editingData.od_sphere || editingData.od_cylinder || editingData.od_axial_length ? {
          sphere: editingData.od_sphere ? parseFloat(editingData.od_sphere) : undefined,
          cylinder: editingData.od_cylinder ? parseFloat(editingData.od_cylinder) : undefined,
          axial_length: editingData.od_axial_length ? parseFloat(editingData.od_axial_length) : undefined,
        } : undefined,
        os_data: editingData.os_sphere || editingData.os_cylinder || editingData.os_axial_length ? {
          sphere: editingData.os_sphere ? parseFloat(editingData.os_sphere) : undefined,
          cylinder: editingData.os_cylinder ? parseFloat(editingData.os_cylinder) : undefined,
          axial_length: editingData.os_axial_length ? parseFloat(editingData.os_axial_length) : undefined,
        } : undefined,
        treatment: editingData.treatment_method ? {
          treatment_method: editingData.treatment_method,
          new_prescription: editingData.new_prescription || false,
        } : undefined,
      };
      
      await updateMyopiaRecord(visitId, updates);
      console.log('[useMyopiaRecords] Visit saved successfully');
      
      // 저장 후 데이터 새로고침
      await loadMyopiaRecords();
    } catch (err) {
      console.error('[useMyopiaRecords] Error saving visit:', err);
      throw err;
    }
  }, [loadMyopiaRecords]);

  const handleDelete = useCallback(async (visitId: string) => {
    console.log('[useMyopiaRecords] Deleting visit:', visitId);
    
    const isConfirmed = window.confirm('정말로 이 방문 기록을 삭제하시겠습니까?');
    if (!isConfirmed) return;
    
    try {
      await deleteMyopiaRecord(visitId);
      console.log('[useMyopiaRecords] Visit deleted successfully');
      
      // 삭제 후 데이터 새로고침
      await loadMyopiaRecords();
    } catch (err) {
      console.error('[useMyopiaRecords] Error deleting visit:', err);
      alert('방문 기록 삭제에 실패했습니다');
      throw err;
    }
  }, [loadMyopiaRecords]);

  useEffect(() => {
    loadMyopiaRecords();
  }, [loadMyopiaRecords]);

  return {
    visits,
    loading,
    error,
    refreshVisits: loadMyopiaRecords,
    handleSave,
    handleDelete
  };
}