'use client';

import { useEffect, useState, useCallback } from 'react';
import { 
  getMyopiaThresholdSettings,
  saveMyopiaThresholdSettings,
  getEMRSettings,
  saveEMRSettings,
  getDisplaySettings,
  saveDisplaySettings
} from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';
import { Settings } from 'lucide-react';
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

// 기본값: 모든 EMR 변수를 포함
const DEFAULT_EMR_VARIABLES = [
  '[치료방법]',
  '[등가구면 굴절력]',
  '[안축장]',
  '[SE 진행속도]',
  '[AL 진행속도]',
  '[진행위험도]',
  '[안경처방]',
  '[사용자 경과 문구]'
];

// Get treatment method colors from DEFAULT_SETTINGS
// The keys in DEFAULT_SETTINGS.treatmentColors are already the enum values
const TREATMENT_METHOD_COLORS = DEFAULT_SETTINGS.treatmentColors;

// 기본 사용자 경과 문구
const DEFAULT_CUSTOM_COMMENT = '4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료';

export default function SettingsPage() {
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('threshold');
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [_emrSettings, setEMRSettings] = useState<Tables<'emr_template_settings'> | null>(null);
  const [treatmentColors, setTreatmentColors] = useState(TREATMENT_METHOD_COLORS);
  const [emrTemplate, setEMRTemplate] = useState('');
  const [selectedVariables, setSelectedVariables] = useState<string[]>(DEFAULT_EMR_VARIABLES);
  const [customComment, setCustomComment] = useState(DEFAULT_CUSTOM_COMMENT);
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
        // 저장된 값이 있으면 사용, 없으면 기본 예시 문구 사용
        setCustomComment(emr.custom_comment || DEFAULT_CUSTOM_COMMENT);
        // Generate sample template for preview
        const sampleTemplate = generateSampleTemplate(templateVars, emr.custom_comment || DEFAULT_CUSTOM_COMMENT);
        setEMRTemplate(sampleTemplate);
      } else {
        // Create default EMR settings if not exists
        const template = generateTemplate(DEFAULT_EMR_VARIABLES, DEFAULT_CUSTOM_COMMENT);
        const sampleTemplate = generateSampleTemplate(DEFAULT_EMR_VARIABLES, DEFAULT_CUSTOM_COMMENT);
        const newEMR = await saveEMRSettings({
          template_variables: DEFAULT_EMR_VARIABLES,
          template: template,
          custom_comment: DEFAULT_CUSTOM_COMMENT
        });
        setEMRSettings(newEMR);
        setEMRTemplate(sampleTemplate);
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

  // 임계값 설정 저장
  const handleSaveThreshold = async () => {
    console.group('[SettingsPage] Saving threshold settings');
    
    if (!thresholdSettings) {
      console.error('No threshold settings to save');
      console.groupEnd();
      return;
    }

    setSaving(true);
    try {
      await saveMyopiaThresholdSettings({
        se_yellow_threshold: thresholdSettings.se_yellow_threshold || 0.75,
        se_red_threshold: thresholdSettings.se_red_threshold || 1.50,
        al_yellow_threshold: thresholdSettings.al_yellow_threshold || 0.30,
        al_red_threshold: thresholdSettings.al_red_threshold || 0.60,
      });

      console.log('Threshold settings saved successfully');
      alert('임계값 설정이 저장되었습니다.');
    } catch (error) {
      console.error('Error saving threshold settings:', error);
      alert('임계값 설정 저장에 실패했습니다.');
    } finally {
      setSaving(false);
      console.groupEnd();
    }
  };

  // 치료 색상 저장
  const handleSaveTreatmentColors = async () => {
    console.group('[SettingsPage] Saving treatment colors');
    
    setSaving(true);
    try {
      await saveDisplaySettings({
        treatment_colors: treatmentColors
      });

      console.log('Treatment colors saved successfully');
      alert('치료 색상이 저장되었습니다.');
    } catch (error) {
      console.error('Error saving treatment colors:', error);
      alert('치료 색상 저장에 실패했습니다.');
    } finally {
      setSaving(false);
      console.groupEnd();
    }
  };

  // EMR 템플릿 저장
  const handleSaveEMR = async () => {
    console.group('[SettingsPage] Saving EMR settings');
    
    setSaving(true);
    try {
      const template = generateTemplate(selectedVariables, customComment);
      await saveEMRSettings({
        template_variables: selectedVariables,
        template: template,
        custom_comment: customComment
      });

      console.log('EMR settings saved successfully');
      alert('EMR 템플릿이 저장되었습니다.');
    } catch (error) {
      console.error('Error saving EMR settings:', error);
      alert('EMR 템플릿 저장에 실패했습니다.');
    } finally {
      setSaving(false);
      console.groupEnd();
    }
  };

  // 임계값 초기화
  const handleResetThreshold = () => {
    if (confirm('임계값 설정을 초기값으로 되돌리시겠습니까?')) {
      setThresholdSettings({
        ...thresholdSettings!,
        ...DEFAULT_THRESHOLD_SETTINGS,
      });
      alert('임계값 설정이 초기화되었습니다.');
    }
  };

  // 치료 색상 초기화
  const handleResetTreatmentColors = () => {
    if (confirm('치료 색상을 초기값으로 되돌리시겠습니까?')) {
      setTreatmentColors(TREATMENT_METHOD_COLORS);
      alert('치료 색상이 초기화되었습니다.');
    }
  };

  // EMR 템플릿 초기화 - 모든 체크박스를 체크된 상태로
  const handleResetEMR = () => {
    if (confirm('EMR 템플릿을 초기값으로 되돌리시겠습니까?')) {
      // 모든 EMR 변수를 선택된 상태로 설정
      const allVariables = [
        '[치료방법]',
        '[등가구면 굴절력]',
        '[안축장]',
        '[SE 진행속도]',
        '[AL 진행속도]',
        '[진행위험도]',
        '[안경처방]',
        '[사용자 경과 문구]'
      ];
      setSelectedVariables(allVariables);
      setCustomComment(DEFAULT_CUSTOM_COMMENT);
      const newTemplate = generateSampleTemplate(allVariables, DEFAULT_CUSTOM_COMMENT);
      setEMRTemplate(newTemplate);
      alert('EMR 템플릿이 초기화되었습니다. (모든 항목 선택됨)');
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
    if (variables.includes('[등가구면굴절력]')) {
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
    
    // 진행 위험도
    if (variables.includes('[진행위험도]')) {
      template += '\n진행 위험도: [진행위험도]\n';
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

  // 예시 데이터로 템플릿 생성
  const generateSampleTemplate = (variables: string[], comment?: string) => {
    let template = '';
    
    // 치료방법
    if (variables.includes('[치료방법]')) {
      template += '치료방법: 아트로핀 0.01%\n\n';
    }
    
    // SE 정보
    if (variables.includes('[등가구면굴절력]')) {
      template += '우안 S.E.: -3.50 D / 좌안 S.E.: -3.75 D\n';
    }
    
    // AL 정보
    if (variables.includes('[안축장]')) {
      template += '우안 안축장: 25.2 mm / 좌안 안축장: 25.4 mm\n';
    }
    
    // 진행속도
    const hasSEProgress = variables.includes('[SE 진행속도]');
    const hasALProgress = variables.includes('[AL 진행속도]');
    
    if (hasSEProgress || hasALProgress) {
      template += '\n연간 진행속도:\n';
      
      // SE 진행속도
      if (hasSEProgress) {
        template += '우안 S.E.: -0.75 D/yr / 좌안 S.E.: -0.80 D/yr\n';
      }
      
      // AL 진행속도
      if (hasALProgress) {
        template += '우안 A.L.: 0.35 mm/yr / 좌안 A.L.: 0.38 mm/yr\n';
      }
    }
    
    // 진행 위험도
    if (variables.includes('[진행위험도]')) {
      template += '\n진행 위험도: 중위험\n';
    }
    
    // 안경처방
    if (variables.includes('[안경처방]')) {
      template += '\n당일 안경처방함';
    }
    
    // 사용자 경과 문구
    if (variables.includes('[사용자 경과 문구]')) {
      template += comment ? `\n${comment}` : '\n4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료';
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
    
    // 예시 템플릿 자동 업데이트
    const newTemplate = generateSampleTemplate(updatedVariables, customComment);
    setEMRTemplate(newTemplate);
  };

  const handleCustomCommentChange = (comment: string) => {
    setCustomComment(comment);
    // 예시 템플릿 실시간 업데이트
    const newTemplate = generateSampleTemplate(selectedVariables, comment);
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
    <div className="space-y-4">
      {/* 헤더 섹션 - 대시보드/환자관리와 일관된 디자인 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">설정</h1>
              <p className="text-slate-600 font-medium">근시케어 차트의 각종 설정을 관리하세요</p>
            </div>
          </div>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="border-b border-slate-200">
        <SettingsTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* 탭 컨텐츠 */}
      <div className="mt-4">
          {activeTab === 'threshold' && (
            <ThresholdSettings
              thresholdSettings={thresholdSettings}
              onUpdateThreshold={updateThreshold}
              onSave={handleSaveThreshold}
              onReset={handleResetThreshold}
              saving={saving}
            />
          )}
          
          {activeTab === 'treatment-colors' && (
            <TreatmentColorSettings
              treatmentColors={treatmentColors}
              onUpdateColor={updateTreatmentColor}
              onSave={handleSaveTreatmentColors}
              onReset={handleResetTreatmentColors}
              saving={saving}
            />
          )}
          
          {activeTab === 'emr-template' && (
            <EMRTemplateSettings
              selectedVariables={selectedVariables}
              customComment={customComment}
              emrTemplate={emrTemplate}
              onVariableToggle={handleVariableToggle}
              onCustomCommentChange={handleCustomCommentChange}
              onSave={handleSaveEMR}
              onReset={handleResetEMR}
              saving={saving}
            />
          )}
      </div>
    </div>
  );
}