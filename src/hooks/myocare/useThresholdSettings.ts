import { useState, useEffect, useCallback } from 'react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { getMyopiaThresholdSettings, getDisplaySettings } from '@/lib/supabase-storage';
import { TREATMENT_COLORS_SOLID } from '@/constants';
import type { Tables } from '@/types/supabase';

interface UseThresholdSettingsReturn {
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  treatmentColors: Record<string, string>;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

export function useThresholdSettings(): UseThresholdSettingsReturn {
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [treatmentColors, setTreatmentColors] = useState<Record<string, string>>(TREATMENT_COLORS_SOLID);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { supabase, isLoading: authLoading } = useSupabaseAuth();

  const loadSettings = useCallback(async () => {
    if (!supabase || authLoading) {
      console.log('[useThresholdSettings] Waiting for auth...');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[useThresholdSettings] Loading threshold and display settings...');
      
      // 임계값 설정 로드
      const thresholds = await getMyopiaThresholdSettings();
      if (thresholds) {
        console.log('[useThresholdSettings] Threshold settings loaded');
        setThresholdSettings(thresholds);
      }
      
      // 디스플레이 설정 로드 (색상)
      const displaySettings = await getDisplaySettings();
      if (displaySettings?.treatment_colors) {
        const colors = displaySettings.treatment_colors as Record<string, string>;
        console.log('[useThresholdSettings] Treatment colors loaded:', colors);
        setTreatmentColors(colors);
      }
    } catch (err) {
      console.error('[useThresholdSettings] Error loading settings:', err);
      setError(err instanceof Error ? err.message : '설정을 불러오는데 실패했습니다');
    } finally {
      setLoading(false);
    }
  }, [supabase, authLoading]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    thresholdSettings,
    treatmentColors,
    loading,
    error,
    refreshSettings: loadSettings
  };
}