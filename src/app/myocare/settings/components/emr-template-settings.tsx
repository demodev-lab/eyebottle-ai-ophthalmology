'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Save, RotateCcw, Pill, Eye, Ruler, TrendingUp, Glasses, MessageSquare, Copy, CheckCircle2, FileText, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface EMRTemplateSettingsProps {
  selectedVariables: string[];
  customComment: string;
  emrTemplate: string;
  onVariableToggle: (variable: string) => void;
  onCustomCommentChange: (comment: string) => void;
  onSave: () => Promise<void>;
  onReset: () => void;
  saving: boolean;
}

const EMR_VARIABLES = [
  { var: '[치료방법]', desc: '현재 치료방법', icon: Pill },
  { var: '[등가구면 굴절력]', desc: '우안/좌안 등가구면 굴절력', icon: Eye },
  { var: '[안축장]', desc: '우안/좌안 안축장', icon: Ruler },
  { var: '[SE 진행속도]', desc: '등가구면 굴절력 진행속도', icon: TrendingUp },
  { var: '[AL 진행속도]', desc: '안축장 진행속도', icon: TrendingUp },
  { var: '[진행위험도]', desc: '근시 진행 위험도 평가', icon: AlertTriangle },
  { var: '[안경처방]', desc: '당일 안경처방', icon: Glasses },
  { var: '[사용자 경과 문구]', desc: '사용자 정의', icon: MessageSquare },
];

export function EMRTemplateSettings({ 
  selectedVariables,
  customComment,
  emrTemplate,
  onVariableToggle,
  onCustomCommentChange,
  onSave,
  onReset,
  saving
}: EMRTemplateSettingsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyTemplate = () => {
    if (emrTemplate) {
      navigator.clipboard.writeText(emrTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* 헤더 */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-slate-800">EMR 템플릿 설정</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            환자 정보를 EMR 시스템에 복사할 때 사용할 템플릿을 설정합니다.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={onReset}
            className="border-slate-200 hover:bg-slate-50 text-slate-700 h-10 px-4 text-sm font-medium"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            초기화
          </Button>
          <Button 
            onClick={onSave} 
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md h-10 px-4 text-sm font-medium"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? '저장 중...' : '저장'}
          </Button>
        </div>
      </div>

      {/* 좌우 분할 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* 왼쪽: 변수 설정 (60%) */}
        <div className="lg:col-span-3">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-slate-50">
            <CardHeader className="pb-2 pt-3">
              <CardTitle className="text-lg font-bold text-slate-800">템플릿 변수 선택</CardTitle>
              <CardDescription className="text-sm text-slate-600">
                EMR에 포함할 항목을 선택하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pb-3 pt-2">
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
                      onClick={() => onVariableToggle(variable)}
                    >
                      <input
                        type="checkbox"
                        id={`var-${variable}`}
                        checked={isChecked}
                        onChange={() => onVariableToggle(variable)}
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

              {/* 사용자 경과 문구 입력 */}
              {selectedVariables.includes('[사용자 경과 문구]') && (
                <div className="mt-3 p-3 bg-amber-50 rounded-xl border-2 border-amber-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <Label className="text-sm font-semibold text-amber-900 block">
                      사용자 경과 문구 입력
                    </Label>
                    <span className="text-xs text-amber-700">
                      예시 문구를 수정하여 사용하세요
                    </span>
                  </div>
                  <Input
                    type="text"
                    value={customComment}
                    onChange={(e) => onCustomCommentChange(e.target.value)}
                    placeholder="예: 4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료"
                    className="w-full border-amber-300 focus:border-blue-500 focus:ring-blue-500 bg-white font-medium h-9 text-sm"
                  />
                  <p className="text-xs text-amber-700 mt-1.5">
                    💡 위 문구는 수정 가능한 예시입니다. 환자 상황에 맞게 변경하세요.
                  </p>
                </div>
              )}

              {/* 경고 메시지 */}
              {selectedVariables.length === 0 && (
                <div className="p-3 bg-red-50 rounded-xl border-2 border-red-200">
                  <p className="text-sm text-red-800 font-semibold">
                    ⚠️ 최소 하나 이상의 변수를 선택해주세요
                  </p>
                  <p className="text-xs text-red-600 mt-0.5">
                    변수가 선택되지 않으면 EMR 복사 시 내용이 없습니다.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 오른쪽: 미리보기 (40%) */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50/30 to-indigo-50/30 h-full">
            <CardHeader className="pb-2 pt-3 border-b border-slate-200 bg-white/70">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-800">템플릿 미리보기</CardTitle>
                    <CardDescription className="text-sm text-slate-600">
                      예시 데이터로 표시됩니다
                    </CardDescription>
                  </div>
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
            </CardHeader>
            <CardContent className="pt-2 pb-3">
              <div className="relative">
                {/* 예시 데이터 라벨 */}
                <div className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-md z-10">
                  예시 데이터
                </div>
                <Textarea
                  value={emrTemplate}
                  readOnly
                  rows={14}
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
                    ? "⚠️ 변수를 선택하면 템플릿이 여기에 표시됩니다..." 
                    : "템플릿 생성 중..."}
                />
              </div>

              {/* 템플릿 정보 */}
              {emrTemplate && (
                <div className="mt-3 p-2 bg-white/80 rounded-lg border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span className="flex items-center">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-green-600" />
                      선택된 변수: {selectedVariables.length}개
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
                    💡 차트 페이지에서 EMR 복사 버튼을 클릭하면 실제 환자 데이터가 채워진 템플릿이 클립보드에 복사됩니다.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}