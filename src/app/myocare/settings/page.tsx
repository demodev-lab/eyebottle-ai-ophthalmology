'use client';

import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { 
  getMyopiaThresholdSettings,
  saveMyopiaThresholdSettings,
  getEMRSettings,
  saveEMRSettings,
  getDisplaySettings,
  saveDisplaySettings
} from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';
import { Save, RotateCcw } from 'lucide-react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth } from '@clerk/nextjs';
import { DEFAULT_SETTINGS } from '@/types/database';
import { SettingsTabNavigation, type SettingsTab } from './components/settings-tab-navigation';
import { ThresholdSettings } from './components/threshold-settings';
import { TreatmentColorSettings } from './components/treatment-color-settings';
import { EMRTemplateSettings } from './components/emr-template-settings';

// Default settings
const DEFAULT_THRESHOLD_SETTINGS = {
  se_yellow_threshold: 0.75,
  se_red_threshold: 1.50,
  al_yellow_threshold: 0.30,
  al_red_threshold: 0.60,
};

const DEFAULT_EMR_VARIABLES = [
  '[치료방법]',
  '[구면상당치]',
  '[안축장]',
  '[SE 진행속도]',
  '[AL 진행속도]',
  '[안경처방]',
  '[사용자 경과 문구]'
];

// Get treatment method colors from DEFAULT_SETTINGS
// The keys in DEFAULT_SETTINGS.treatmentColors are already the enum values
const TREATMENT_METHOD_COLORS = DEFAULT_SETTINGS.treatmentColors;

export default function SettingsPage() {
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('threshold');
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [_emrSettings, setEMRSettings] = useState<Tables<'emr_template_settings'> | null>(null);
  const [treatmentColors, setTreatmentColors] = useState(TREATMENT_METHOD_COLORS);
  const [emrTemplate, setEMRTemplate] = useState('');
  const [selectedVariables, setSelectedVariables] = useState<string[]>(DEFAULT_EMR_VARIABLES);
  const [customComment, setCustomComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    console.group('[SettingsPage] Loading settings');
    
    if (authLoading || !isSignedIn || !supabase) {
      console.log('Auth not ready or no user');
      console.groupEnd();
      return;
    }

    try {
      // Load threshold settings
      const thresholds = await getMyopiaThresholdSettings();
      if (thresholds) {
        setThresholdSettings(thresholds);
      } else {
        // Create default settings if not exists
        const newSettings = await saveMyopiaThresholdSettings(DEFAULT_THRESHOLD_SETTINGS);
        setThresholdSettings(newSettings);
      }

      // Load EMR settings
      const emr = await getEMRSettings();
      if (emr) {
        setEMRSettings(emr as Tables<'emr_template_settings'>);
        const templateVars = (emr.template_variables as string[]) || DEFAULT_EMR_VARIABLES;
        setSelectedVariables(templateVars);
        setCustomComment(emr.custom_comment || '');
        // Generate template based on saved variables
        const template = generateTemplate(templateVars, emr.custom_comment || '');
        setEMRTemplate(template);
      } else {
        // Create default EMR settings if not exists
        const template = generateTemplate(DEFAULT_EMR_VARIABLES, '');
        const newEMR = await saveEMRSettings({
          template_variables: DEFAULT_EMR_VARIABLES,
          template: template,
          custom_comment: ''
        });
        setEMRSettings(newEMR);
        setEMRTemplate(template);
      }

      // Load display settings (treatment colors)
      const displaySettings = await getDisplaySettings();
      setTreatmentColors(displaySettings.treatment_colors);

      console.log('Settings loaded successfully');
    } catch (error) {
      console.error('Error loading settings:', error);
      alert('설정을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, [authLoading, isSignedIn, supabase]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    console.group('[SettingsPage] Saving settings');
    
    if (!thresholdSettings) {
      console.error('No threshold settings to save');
      console.groupEnd();
      return;
    }

    setSaving(true);
    try {
      // Save threshold settings
      await saveMyopiaThresholdSettings({
        se_yellow_threshold: thresholdSettings.se_yellow_threshold || 0.75,
        se_red_threshold: thresholdSettings.se_red_threshold || 1.50,
        al_yellow_threshold: thresholdSettings.al_yellow_threshold || 0.30,
        al_red_threshold: thresholdSettings.al_red_threshold || 0.60,
      });

      // Save EMR settings
      const template = generateTemplate(selectedVariables, customComment);
      await saveEMRSettings({
        template_variables: selectedVariables,
        template: template,
        custom_comment: customComment
      });

      // Save display settings (treatment colors)
      await saveDisplaySettings({
        treatment_colors: treatmentColors
      });

      console.log('Settings saved successfully');
      alert('설정이 저장되었습니다.');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('설정 저장에 실패했습니다.');
    } finally {
      setSaving(false);
      console.groupEnd();
    }
  };

  const handleReset = () => {
    if (confirm('모든 설정을 초기값으로 되돌리시겠습니까?')) {
      // Reset threshold settings
      setThresholdSettings({
        ...thresholdSettings!,
        ...DEFAULT_THRESHOLD_SETTINGS,
      });
      
      // Reset EMR settings
      setSelectedVariables(DEFAULT_EMR_VARIABLES);
      setCustomComment('');
      const newTemplate = generateTemplate(DEFAULT_EMR_VARIABLES, '');
      setEMRTemplate(newTemplate);
      
      // Reset treatment colors
      setTreatmentColors(TREATMENT_METHOD_COLORS);
    }
  };

  // 선택된 변수들을 기반으로 템플릿 생성
  const generateTemplate = (variables: string[], comment?: string) => {
    let template = '';
    
    // 치료방법
    if (variables.includes('[치료방법]')) {
      template += '치료방법: [치료방법]\n\n';
    }
    
    // SE 정보
    if (variables.includes('[구면상당치]')) {
      template += '우안 S.E.: [SE_OD] D / 좌안 S.E.: [SE_OS] D\n';
    }
    
    // AL 정보
    if (variables.includes('[안축장]')) {
      template += '우안 안축장: [AL_OD] mm / 좌안 안축장: [AL_OS] mm\n';
    }
    
    // 진행속도
    const hasSEProgress = variables.includes('[SE 진행속도]');
    const hasALProgress = variables.includes('[AL 진행속도]');
    
    if (hasSEProgress || hasALProgress) {
      template += '\n연간 진행속도:\n';
      
      // SE 진행속도
      if (hasSEProgress) {
        template += '우안 S.E.: [SE_PROGRESS_OD] D/yr / 좌안 S.E.: [SE_PROGRESS_OS] D/yr\n';
      }
      
      // AL 진행속도
      if (hasALProgress) {
        template += '우안 A.L.: [AL_PROGRESS_OD] mm/yr / 좌안 A.L.: [AL_PROGRESS_OS] mm/yr\n';
      }
    }
    
    // 안경처방
    if (variables.includes('[안경처방]')) {
      template += '\n당일 안경처방함';
    }
    
    // 사용자 경과 문구
    if (variables.includes('[사용자 경과 문구]')) {
      template += comment ? `\n${comment}` : '\n[사용자 경과 문구]';
    }
    
    return template.trim();
  };

  const updateThreshold = (
    type: 'se' | 'al',
    level: 'yellow' | 'red',
    value: string
  ) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || !thresholdSettings) return;

    // DB 필드가 NUMERIC(4,2)로 제한되어 있으므로 최대값 99.99로 제한
    const clampedValue = Math.min(Math.max(numValue, 0), 99.99);

    const key = `${type}_${level}_threshold` as keyof Tables<'myopia_threshold_settings'>;
    setThresholdSettings({
      ...thresholdSettings,
      [key]: clampedValue,
    });
  };

  const updateTreatmentColor = (method: string, color: string) => {
    setTreatmentColors({
      ...treatmentColors,
      [method]: color,
    });
  };

  const handleVariableToggle = (variable: string) => {
    const updatedVariables = selectedVariables.includes(variable)
      ? selectedVariables.filter(v => v !== variable)
      : [...selectedVariables, variable];
    setSelectedVariables(updatedVariables);
    
    // 템플릿 자동 업데이트
    const newTemplate = generateTemplate(updatedVariables, customComment);
    setEMRTemplate(newTemplate);
  };

  const handleCustomCommentChange = (comment: string) => {
    setCustomComment(comment);
    // 템플릿 실시간 업데이트
    const newTemplate = generateTemplate(selectedVariables, comment);
    setEMRTemplate(newTemplate);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로그인이 필요합니다.</div>
      </div>
    );
  }

  if (!thresholdSettings) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">설정을 불러올 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <div className="space-y-6 max-w-7xl w-full">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-4xl font-bold text-slate-800">설정</h1>
            <p className="text-lg text-slate-600 mt-1">근시케어 차트의 각종 설정을 관리하세요</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={handleReset}
              className="border-slate-200 hover:bg-slate-50 text-slate-700 h-12 px-5 text-base font-medium"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              초기화
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md h-12 px-6 text-base font-medium"
            >
              <Save className="mr-2 h-5 w-5" />
              {saving ? '저장 중...' : '설정 저장'}
            </Button>
          </div>
        </div>

        {/* 탭 네비게이션 */}
        <div className="border-b border-slate-200">
          <SettingsTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* 탭 컨텐츠 */}
        <div className="mt-6">
          {activeTab === 'threshold' && (
            <ThresholdSettings
              thresholdSettings={thresholdSettings}
              onUpdateThreshold={updateThreshold}
            />
          )}
          
          {activeTab === 'treatment-colors' && (
            <TreatmentColorSettings
              treatmentColors={treatmentColors}
              onUpdateColor={updateTreatmentColor}
            />
          )}
          
          {activeTab === 'emr-template' && (
            <EMRTemplateSettings
              selectedVariables={selectedVariables}
              customComment={customComment}
              emrTemplate={emrTemplate}
              onVariableToggle={handleVariableToggle}
              onCustomCommentChange={handleCustomCommentChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}