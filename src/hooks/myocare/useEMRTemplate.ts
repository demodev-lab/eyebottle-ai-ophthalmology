import { useState, useEffect, useCallback } from 'react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { getEMRSettings } from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';

interface UseEMRTemplateReturn {
  emrSettings: Tables<'emr_template_settings'> | null;
  loading: boolean;
  error: string | null;
  copyButtonText: string;
  setCopyButtonText: (text: string) => void;
  refreshEMRSettings: () => Promise<void>;
}

export function useEMRTemplate(): UseEMRTemplateReturn {
  const [emrSettings, setEmrSettings] = useState<Tables<'emr_template_settings'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyButtonText, setCopyButtonText] = useState('EMR 복사');
  const { supabase, isLoading: authLoading } = useSupabaseAuth();

  const loadEMRSettings = useCallback(async () => {
    if (!supabase || authLoading) {
      console.log('[useEMRTemplate] Waiting for auth...');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[useEMRTemplate] Loading EMR template settings...');
      const emrData = await getEMRSettings();
      
      if (emrData) {
        console.log('[useEMRTemplate] EMR settings loaded successfully');
        setEmrSettings(emrData);
      } else {
        console.log('[useEMRTemplate] No EMR settings found, using defaults');
        // 기본 템플릿 설정
        setEmrSettings({
          id: '',
          user_id: '',
          template_name: '기본 템플릿',
          template_content: '환자명: [환자명]\n생년월일: [생년월일]\n검사일: [검사일]\n\n진단:\n[위험도]\n\n소견:\n우안: SE [우안 SE]D, AL [우안 AL]mm\n좌안: SE [좌안 SE]D, AL [좌안 AL]mm\n\n치료: [치료방법]\n다음 방문: [다음 방문일]',
          template_variables: ['[환자명]', '[생년월일]', '[검사일]', '[위험도]', '[우안 SE]', '[좌안 SE]', '[우안 AL]', '[좌안 AL]', '[치료방법]', '[다음 방문일]'],
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        } as Tables<'emr_template_settings'>);
      }
    } catch (err) {
      console.error('[useEMRTemplate] Error loading EMR settings:', err);
      setError(err instanceof Error ? err.message : 'EMR 설정을 불러오는데 실패했습니다');
    } finally {
      setLoading(false);
    }
  }, [supabase, authLoading]);

  useEffect(() => {
    loadEMRSettings();
  }, [loadEMRSettings]);

  return {
    emrSettings,
    loading,
    error,
    copyButtonText,
    setCopyButtonText,
    refreshEMRSettings: loadEMRSettings
  };
}