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
        setEmrSettings(null);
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