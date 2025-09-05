'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { 
  Save, 
  RotateCcw, 
  Syringe, 
  Eye, 
  Calendar,
  User,
  Hash,
  Activity,
  MessageSquare, 
  Copy, 
  CheckCircle2, 
  FileText, 
  AlertTriangle,
  Shield,
  Stethoscope
} from 'lucide-react';
import { settingsStorage } from '@/lib/eyeshot/settings-storage';
import { toast } from 'sonner';

interface EMRTemplateSettingsProps {
  userId: string;
}

// EMR 템플릿 변수 정의
const EMR_VARIABLES = [
  { var: '[최근주사요약]', desc: '마지막 주사 정보 및 경과일', icon: Syringe },
  { var: '[전체치료이력]', desc: '양안 주사 이력 요약', icon: Activity },
  { var: '[주사패턴분석]', desc: '주사 간격 패턴', icon: Calendar },
  { var: '[급여현황]', desc: '급여/비급여 사용 현황', icon: Shield },
  { var: '[치료계획]', desc: '오늘 주사 및 다음 계획', icon: Stethoscope },
  { var: '[주사코드]', desc: 'EMR 입력용 코드', icon: Hash },
  { var: '[시력정보]', desc: '시력 측정값', icon: Eye },
  { var: '[CMT수치]', desc: 'CMT 측정값', icon: Eye },
  { var: '[사용자메모]', desc: '사용자 정의 메모', icon: MessageSquare },
];

export function EMRTemplateSettings({ userId }: EMRTemplateSettingsProps) {
  const [selectedVariables, setSelectedVariables] = useState<string[]>([]);
  const [customComment, setCustomComment] = useState('');
  const [emrTemplate, setEmrTemplate] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // 설정 불러오기
  useEffect(() => {
    if (userId) {
      loadSettings();
    }
  }, [userId]);

  // 템플릿 생성 및 미리보기 업데이트
  useEffect(() => {
    updateTemplatePreview();
  }, [selectedVariables, customComment]);

  const loadSettings = () => {
    try {
      const settings = settingsStorage.getEMRSettings(userId);
      if (settings) {
        setSelectedVariables(settings.selectedVariables || []);
        setCustomComment(settings.customComment || '');
      } else {
        // 기본값 설정 - 모든 항목 선택
        setSelectedVariables([
          '[최근주사요약]',
          '[전체치료이력]',
          '[주사패턴분석]',
          '[급여현황]',
          '[치료계획]',
          '[주사코드]',
          '[시력정보]',
          '[CMT수치]',
          '[사용자메모]'
        ]);
      }
    } catch (error) {
      console.error('EMR 설정 로드 실패:', error);
    }
  };

  const updateTemplatePreview = () => {
    let template = '';
    
    // [최근주사요약] - 마지막 주사 정보와 경과일
    if (selectedVariables.includes('[최근주사요약]')) {
      template += '우 Eylea #31 경과 6주\n';
    }
    
    // [전체치료이력] - 양안 주사 이력
    if (selectedVariables.includes('[전체치료이력]')) {
      template += '우 nAMD: Ava x2, Beo x3, 8mg x2, Eyl x31 (총 38회)\n';
      template += '좌 정상\n';
    }
    
    // 구분선
    if (template && (selectedVariables.includes('[주사패턴분석]') || selectedVariables.includes('[급여현황]'))) {
      template += '\n';
    }
    
    // [주사패턴분석] - 주사 간격 패턴
    if (selectedVariables.includes('[주사패턴분석]')) {
      template += '주사간격: 6w 유지\n';
    }
    
    // [급여현황] - 보험 급여 사용 현황
    if (selectedVariables.includes('[급여현황]')) {
      template += '급여 현황: 급여 30회/36회 사용\n';
    }
    
    // 구분선
    if (template && (selectedVariables.includes('[치료계획]') || selectedVariables.includes('[주사코드]'))) {
      template += '\n';
    }
    
    // [치료계획] - 오늘 주사 및 다음 계획
    if (selectedVariables.includes('[치료계획]')) {
      template += 'rec) OD Eylea #32 then 6w\n';
    }
    
    // [주사코드] - EMR 입력용 코드
    if (selectedVariables.includes('[주사코드]')) {
      template += 'IVEY (OD - 32회)\n';
    }
    
    // 검사 결과
    const hasExamResults = selectedVariables.includes('[시력정보]') || selectedVariables.includes('[CMT수치]');
    if (hasExamResults) {
      template += '\n[검사 결과]\n';
      
      if (selectedVariables.includes('[시력정보]')) {
        template += '시력: OD 0.5 / OS 0.7\n';
      }
      
      if (selectedVariables.includes('[CMT수치]')) {
        template += 'CMT: OD 285μm / OS 312μm\n';
      }
    }
    
    // 사용자 메모
    if (selectedVariables.includes('[사용자메모]')) {
      const memo = customComment || '4주 뒤 경과관찰, OCT 및 시력검사 시행 예정';
      template += '\n' + memo;
    }
    
    setEmrTemplate(template.trim());
  };

  const handleVariableToggle = (variable: string) => {
    setSelectedVariables(prev => {
      if (prev.includes(variable)) {
        return prev.filter(v => v !== variable);
      } else {
        return [...prev, variable];
      }
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      settingsStorage.saveEMRSettings(userId, {
        selectedVariables,
        customComment,
        template: emrTemplate
      });
      toast.success('EMR 템플릿 설정이 저장되었습니다.');
    } catch (error) {
      toast.error('설정 저장에 실패했습니다.');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSelectedVariables([
      '[최근주사요약]',
      '[전체치료이력]',
      '[주사패턴분석]',
      '[급여현황]',
      '[치료계획]',
      '[주사코드]',
      '[시력정보]',
      '[CMT수치]',
      '[사용자메모]'
    ]);
    setCustomComment('');
    toast.success('기본값으로 초기화되었습니다.');
  };

  const handleCopyTemplate = () => {
    if (emrTemplate) {
      navigator.clipboard.writeText(emrTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* 좌우 분할 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* 왼쪽: 변수 설정 (60%) */}
        <div className="lg:col-span-3">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">템플릿 항목 선택</h3>
                <p className="text-sm text-slate-600">EMR에 포함할 항목을 선택하세요</p>
              </div>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleReset}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700 h-9 px-3 text-sm font-medium"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  초기화
                </Button>
                <Button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-md h-9 px-3 text-sm font-medium"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? '저장 중...' : '저장'}
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              {/* 2열 그리드로 변수 카드 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {EMR_VARIABLES.map(({ var: variable, desc, icon: Icon }) => {
                  const isChecked = selectedVariables.includes(variable);
                  return (
                    <div 
                      key={variable} 
                      className={`
                        relative flex items-center p-3 rounded-xl border-2 transition-all cursor-pointer
                        ${isChecked 
                          ? 'bg-blue-100 border-blue-500 shadow-md hover:shadow-lg' 
                          : 'bg-white border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:shadow-sm'
                        }
                      `}
                      onClick={() => handleVariableToggle(variable)}
                    >
                      <input
                        type="checkbox"
                        id={`var-${variable}`}
                        checked={isChecked}
                        onChange={() => handleVariableToggle(variable)}
                        className="h-5 w-5 text-blue-600 rounded border-slate-300 focus:ring-2 focus:ring-blue-500 cursor-pointer flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="ml-3 flex items-center flex-1">
                        <div className={`
                          w-9 h-9 rounded-lg flex items-center justify-center mr-2.5 flex-shrink-0
                          ${isChecked ? 'bg-blue-200' : 'bg-slate-100'}
                        `}>
                          <Icon className={`w-5 h-5 ${isChecked ? 'text-blue-700' : 'text-slate-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <code className={`text-base font-bold block ${isChecked ? 'text-blue-900' : 'text-slate-900'}`}>
                            {variable}
                          </code>
                          <span className={`text-sm ${isChecked ? 'text-blue-700 font-medium' : 'text-slate-600'}`}>
                            {desc}
                          </span>
                        </div>
                      </div>
                      {isChecked && (
                        <CheckCircle2 className="absolute right-2 top-2 w-4 h-4 text-blue-600" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* 사용자 메모 입력 */}
              {selectedVariables.includes('[사용자메모]') && (
                <div className="mt-3 p-3 bg-amber-50 rounded-xl border-2 border-amber-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <Label className="text-sm font-semibold text-amber-900 block">
                      사용자 메모 입력
                    </Label>
                    <span className="text-xs text-amber-700">
                      예시 문구를 수정하여 사용하세요
                    </span>
                  </div>
                  <Textarea
                    value={customComment}
                    onChange={(e) => setCustomComment(e.target.value)}
                    placeholder="예: 4주 뒤 경과관찰, OCT 및 시력검사 시행 예정"
                    className="w-full border-amber-300 focus:border-blue-500 focus:ring-blue-500 bg-white font-medium min-h-[80px] text-sm"
                    rows={3}
                  />
                  <p className="text-xs text-amber-700 mt-1.5">
                    💡 위 메모는 EMR 템플릿 하단에 추가됩니다.
                  </p>
                </div>
              )}

              {/* 경고 메시지 */}
              {selectedVariables.length === 0 && (
                <div className="p-3 bg-red-50 rounded-xl border-2 border-red-200">
                  <p className="text-sm text-red-800 font-semibold">
                    ⚠️ 최소 하나 이상의 항목을 선택해주세요
                  </p>
                  <p className="text-xs text-red-600 mt-0.5">
                    항목이 선택되지 않으면 EMR 복사 시 내용이 없습니다.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 오른쪽: 미리보기 (40%) */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-800">템플릿 미리보기</h3>
                <p className="text-sm text-slate-600">예시 데이터로 표시됩니다</p>
              </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyTemplate}
                  disabled={!emrTemplate}
                  className="border-blue-200 bg-white hover:bg-blue-50 text-blue-700"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                      복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      복사
                    </>
                  )}
                </Button>
            </div>
            <div className="bg-gradient-to-br from-blue-50/30 to-indigo-50/30 rounded-lg p-4 border border-blue-100">
              <div className="relative">
                {/* 예시 데이터 라벨 */}
                <div className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-md z-10">
                  예시 데이터
                </div>
                <Textarea
                  value={emrTemplate}
                  readOnly
                  rows={16}
                  className="
                    font-mono text-sm 
                    bg-gradient-to-br from-white to-blue-50/20
                    text-slate-800 
                    border-2 border-blue-200 
                    p-4 rounded-lg
                    resize-none
                    placeholder:text-slate-400
                    focus:outline-none
                  "
                  style={{ 
                    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                    lineHeight: '1.8'
                  }}
                  placeholder={selectedVariables.length === 0 
                    ? "⚠️ 항목을 선택하면 템플릿이 여기에 표시됩니다..." 
                    : "템플릿 생성 중..."}
                />
              </div>

              {/* 템플릿 정보 */}
              {emrTemplate && (
                <div className="mt-3 p-2 bg-white/80 rounded-lg border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span className="flex items-center">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-green-600" />
                      선택된 항목: {selectedVariables.length}개
                    </span>
                    <span>라인 수: {emrTemplate.split('\n').length}</span>
                  </div>
                </div>
              )}

              {/* 사용 안내 */}
              <div className="mt-3 space-y-1.5">
                <div className="p-2 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-xs text-amber-700">
                    📌 위의 파란색 데이터는 예시입니다. 실제 사용 시 환자의 데이터로 자동 교체됩니다.
                  </p>
                </div>
                <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-blue-700">
                    💡 환자 상세 페이지에서 EMR 복사 버튼을 클릭하면 실제 데이터가 채워진 템플릿이 복사됩니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}