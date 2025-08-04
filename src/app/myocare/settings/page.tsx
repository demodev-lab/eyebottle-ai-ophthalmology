'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  getMyopiaThresholdSettings,
  saveMyopiaThresholdSettings,
  getEMRSettings,
  saveEMRSettings
} from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';
import { Save, RotateCcw } from 'lucide-react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth } from '@clerk/nextjs';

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
  '[AL 진행속도]'
];

// Treatment method colors
const TREATMENT_METHOD_COLORS: Record<string, string> = {
  glasses: '#3b82f6',
  ortho_k: '#8b5cf6',
  atropine_001: '#10b981',
  atropine_005: '#f59e0b',
  atropine_01: '#ef4444',
  misight: '#ec4899',
  stellest: '#6366f1',
  combination: '#6b7280',
  none: '#94a3b8'
};

// Treatment method labels
const TREATMENT_METHOD_LABELS: Record<string, string> = {
  glasses: '안경',
  ortho_k: '드림렌즈',
  atropine_001: '아트로핀 0.01%',
  atropine_005: '아트로핀 0.05%',
  atropine_01: '아트로핀 0.1%',
  misight: 'MiSight',
  stellest: '스텔레스트',
  combination: '복합치료',
  none: '치료안함'
};

export default function SettingsPage() {
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [_emrSettings, setEMRSettings] = useState<Tables<'emr_template_settings'> | null>(null);
  const [_treatmentColors, setTreatmentColors] = useState(TREATMENT_METHOD_COLORS);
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
      ..._treatmentColors,
      [method]: color,
    });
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
      <div className="space-y-6 max-w-4xl w-full">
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

      {/* 진행 임계값 설정 */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-6">
          <CardTitle className="text-2xl font-bold text-slate-800">진행 임계값 설정</CardTitle>
          <CardDescription className="text-base text-slate-600 mt-2">
            연간 진행 속도에 따른 위험도 판단 기준을 설정합니다. 
            임계값을 초과하면 해당 위험도로 분류됩니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
            <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">SE</span>
              </div>
              구면 상당치 (Spherical Equivalent) 임계값
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="se-yellow" className="text-base font-medium text-slate-700 flex items-center mb-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></div>
                  중위험 경고선 (D/yr)
                </Label>
                <Input
                  id="se-yellow"
                  type="number"
                  step="0.01"
                  min="0"
                  max="99.99"
                  value={thresholdSettings.se_yellow_threshold ?? ''}
                  onChange={(e) => updateThreshold('se', 'yellow', e.target.value)}
                  className="h-12 text-lg font-medium border-2 border-yellow-200 focus:border-yellow-500 focus:ring-yellow-500"
                />
                <p className="text-sm text-slate-600 mt-2">기본값: 0.75 D/yr</p>
              </div>
              <div>
                <Label htmlFor="se-red" className="text-base font-medium text-slate-700 flex items-center mb-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                  고위험 경고선 (D/yr)
                </Label>
                <Input
                  id="se-red"
                  type="number"
                  step="0.01"
                  min="0"
                  max="99.99"
                  value={thresholdSettings.se_red_threshold ?? ''}
                  onChange={(e) => updateThreshold('se', 'red', e.target.value)}
                  className="h-12 text-lg font-medium border-2 border-red-200 focus:border-red-500 focus:ring-red-500"
                />
                <p className="text-sm text-slate-600 mt-2">기본값: 1.50 D/yr</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
            <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">AL</span>
              </div>
              안축장 (Axial Length) 임계값
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="al-yellow" className="text-base font-medium text-slate-700 flex items-center mb-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></div>
                  중위험 경고선 (mm/yr)
                </Label>
                <Input
                  id="al-yellow"
                  type="number"
                  step="0.01"
                  min="0"
                  max="99.99"
                  value={thresholdSettings.al_yellow_threshold ?? ''}
                  onChange={(e) => updateThreshold('al', 'yellow', e.target.value)}
                  className="h-12 text-lg font-medium border-2 border-yellow-200 focus:border-yellow-500 focus:ring-yellow-500"
                />
                <p className="text-sm text-slate-600 mt-2">기본값: 0.30 mm/yr</p>
              </div>
              <div>
                <Label htmlFor="al-red" className="text-base font-medium text-slate-700 flex items-center mb-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                  고위험 경고선 (mm/yr)
                </Label>
                <Input
                  id="al-red"
                  type="number"
                  step="0.01"
                  min="0"
                  max="99.99"
                  value={thresholdSettings.al_red_threshold ?? ''}
                  onChange={(e) => updateThreshold('al', 'red', e.target.value)}
                  className="h-12 text-lg font-medium border-2 border-red-200 focus:border-red-500 focus:ring-red-500"
                />
                <p className="text-sm text-slate-600 mt-2">기본값: 0.60 mm/yr</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 치료 색상표 */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-6">
          <CardTitle className="text-2xl font-bold text-slate-800">치료방법 색상 설정</CardTitle>
          <CardDescription className="text-base text-slate-600 mt-2">
            차트와 그래프에서 각 치료방법을 구분하기 위한 색상을 지정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(TREATMENT_METHOD_LABELS).map(([key, label]) => (
              <div key={key} className="bg-slate-50 p-5 rounded-xl hover:bg-slate-100 transition-colors">
                <Label htmlFor={`color-${key}`} className="text-base font-semibold text-slate-800 block mb-3">
                  {label}
                </Label>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Input
                      id={`color-${key}`}
                      type="color"
                      value={_treatmentColors[key]}
                      onChange={(e) =>
                        updateTreatmentColor(key, e.target.value)
                      }
                      className="w-20 h-12 p-1 cursor-pointer border-2 border-slate-300 rounded-lg"
                    />
                  </div>
                  <div 
                    className="flex-1 h-12 rounded-lg border-2 border-slate-200 flex items-center justify-center font-medium text-base"
                    style={{ 
                      backgroundColor: _treatmentColors[key] + '20', 
                      color: _treatmentColors[key] 
                    }}
                  >
                    {label}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">💡 팁:</span> 치료방법별로 구분이 쉽도록 서로 다른 색상 계열을 사용하는 것이 좋습니다.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* EMR 복사 문구 */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-6">
          <CardTitle className="text-2xl font-bold text-slate-800">EMR 템플릿 설정</CardTitle>
          <CardDescription className="text-base text-slate-600 mt-2">
            환자 정보를 EMR 시스템에 복사할 때 사용할 템플릿을 설정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-5 rounded-xl mb-6 border border-amber-200">
            <p className="text-base text-amber-800 font-semibold mb-3 flex items-center">
              <span className="text-xl mr-2">💡</span> 사용 가능한 변수
            </p>
            <p className="text-sm text-amber-700 mb-3">아래 변수들을 선택하여 EMR 복사 시 포함할 항목을 지정하세요:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { var: '[치료방법]', desc: '현재 치료방법' },
                { var: '[구면상당치]', desc: '우안/좌안 S.E. (구면상당치)' },
                { var: '[안축장]', desc: '우안/좌안 안축장' },
                { var: '[SE 진행속도]', desc: '우안/좌안 S.E. 진행속도' },
                { var: '[AL 진행속도]', desc: '우안/좌안 A.L. 진행속도' },
                { var: '[안경처방]', desc: '당일 안경처방 여부' },
                { var: '[사용자 경과 문구]', desc: '사용자 정의 문구' },
              ].map(({ var: variable, desc }) => {
                const isChecked = selectedVariables.includes(variable);
                return (
                  <div key={variable} className="flex items-center space-x-3 bg-white p-3 rounded-lg border border-amber-200">
                    <input
                      type="checkbox"
                      id={`var-${variable}`}
                      checked={isChecked}
                      onChange={() => {
                        const updatedVariables = isChecked
                          ? selectedVariables.filter(v => v !== variable)
                          : [...selectedVariables, variable];
                        setSelectedVariables(updatedVariables);
                        
                        // 템플릿 자동 업데이트
                        const newTemplate = generateTemplate(updatedVariables, customComment);
                        setEMRTemplate(newTemplate);
                      }}
                      className="h-5 w-5 text-blue-600 rounded border-amber-300 focus:ring-2 focus:ring-blue-500"
                    />
                    <label htmlFor={`var-${variable}`} className="flex-1 cursor-pointer">
                      <code className="text-sm text-amber-900 font-mono block">
                        {variable}
                      </code>
                      <span className="text-xs text-amber-600">{desc}</span>
                    </label>
                  </div>
                );
              })}
            </div>
            
            {/* 변수가 선택되지 않았을 때 경고 메시지 */}
            {selectedVariables.length === 0 && (
              <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-800 font-medium flex items-center">
                  <span className="text-xl mr-2">⚠️</span>
                  최소 하나 이상의 변수를 선택해주세요.
                </p>
                <p className="text-xs text-red-600 mt-1 ml-7">
                  변수가 선택되지 않으면 EMR 복사 시 내용이 없습니다.
                </p>
              </div>
            )}
            
            {/* 사용자 경과 문구 입력 필드 */}
            {selectedVariables.includes('[사용자 경과 문구]') && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-amber-200">
                <Label className="text-sm font-medium text-amber-900 mb-2 block">
                  사용자 경과 문구 입력
                </Label>
                <Input
                  type="text"
                  value={customComment}
                  onChange={(e) => {
                    const newComment = e.target.value;
                    setCustomComment(newComment);
                    // 템플릿 실시간 업데이트
                    const newTemplate = generateTemplate(selectedVariables, newComment);
                    setEMRTemplate(newTemplate);
                  }}
                  placeholder="예: 4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료"
                  className="w-full border-amber-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
          <div className="space-y-3">
            <Label className="text-base font-medium text-slate-700">템플릿 내용</Label>
            <Textarea
              value={emrTemplate}
              readOnly
              rows={12}
              className="font-mono text-base border-slate-200 bg-slate-50 p-4"
              placeholder={selectedVariables.length === 0 
                ? "⚠️ 변수를 선택하지 않아 템플릿이 비어있습니다." 
                : "체크박스를 선택하엌 템플릿을 구성하세요..."}
            />
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}