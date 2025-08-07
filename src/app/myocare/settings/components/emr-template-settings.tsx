'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface EMRTemplateSettingsProps {
  selectedVariables: string[];
  customComment: string;
  emrTemplate: string;
  onVariableToggle: (variable: string) => void;
  onCustomCommentChange: (comment: string) => void;
}

const EMR_VARIABLES = [
  { var: '[치료방법]', desc: '현재 치료방법' },
  { var: '[구면상당치]', desc: '우안/좌안 S.E. (구면상당치)' },
  { var: '[안축장]', desc: '우안/좌안 안축장' },
  { var: '[SE 진행속도]', desc: '우안/좌안 S.E. 진행속도' },
  { var: '[AL 진행속도]', desc: '우안/좌안 A.L. 진행속도' },
  { var: '[안경처방]', desc: '당일 안경처방 여부' },
  { var: '[사용자 경과 문구]', desc: '사용자 정의 문구' },
];

export function EMRTemplateSettings({ 
  selectedVariables,
  customComment,
  emrTemplate,
  onVariableToggle,
  onCustomCommentChange
}: EMRTemplateSettingsProps) {
  return (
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {EMR_VARIABLES.map(({ var: variable, desc }) => {
              const isChecked = selectedVariables.includes(variable);
              return (
                <div key={variable} className="flex items-center space-x-3 bg-white p-3 rounded-lg border border-amber-200">
                  <input
                    type="checkbox"
                    id={`var-${variable}`}
                    checked={isChecked}
                    onChange={() => onVariableToggle(variable)}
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
                onChange={(e) => onCustomCommentChange(e.target.value)}
                placeholder="예: 4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료"
                className="w-full border-amber-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          )}
        </div>
        <div className="space-y-3">
          <Label className="text-base font-medium text-slate-700">템플릿 미리보기</Label>
          <Textarea
            value={emrTemplate}
            readOnly
            rows={10}
            className="font-mono text-base border-slate-200 bg-slate-50 p-4"
            placeholder={selectedVariables.length === 0 
              ? "⚠️ 변수를 선택하지 않아 템플릿이 비어있습니다." 
              : "체크박스를 선택하여 템플릿을 구성하세요..."}
          />
        </div>
      </CardContent>
    </Card>
  );
}