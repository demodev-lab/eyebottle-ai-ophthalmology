'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Save, RotateCcw } from 'lucide-react';
import { TREATMENT_METHOD_LABELS } from '@/types/database';

interface TreatmentColorSettingsProps {
  treatmentColors: Record<string, string>;
  onUpdateColor: (method: string, color: string) => void;
  onSave: () => Promise<void>;
  onReset: () => void;
  saving: boolean;
}

export function TreatmentColorSettings({ 
  treatmentColors, 
  onUpdateColor,
  onSave,
  onReset,
  saving
}: TreatmentColorSettingsProps) {
  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="pb-6">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl font-bold text-slate-800">치료방법 색상 설정</CardTitle>
            <CardDescription className="text-base text-slate-600 mt-2">
              차트와 그래프에서 각 치료방법을 구분하기 위한 색상을 지정합니다.
            </CardDescription>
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
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(TREATMENT_METHOD_LABELS).map(([key, label]) => (
            <div key={key} className="bg-slate-50 p-4 rounded-xl hover:bg-slate-100 transition-colors">
              <Label htmlFor={`color-${key}`} className="text-base font-semibold text-slate-800 block mb-3">
                {label}
              </Label>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Input
                    id={`color-${key}`}
                    type="color"
                    value={treatmentColors[key]}
                    onChange={(e) =>
                      onUpdateColor(key, e.target.value)
                    }
                    className="w-20 h-12 p-1 cursor-pointer border-2 border-slate-300 rounded-lg"
                  />
                </div>
                <div 
                  className="flex-1 h-12 rounded-lg border-2 border-slate-200 flex items-center justify-center font-medium text-base"
                  style={{ 
                    backgroundColor: treatmentColors[key] + '20', 
                    color: treatmentColors[key] 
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
  );
}