'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TREATMENT_METHOD_LABELS } from '@/types/database';

interface TreatmentColorSettingsProps {
  treatmentColors: Record<string, string>;
  onUpdateColor: (method: string, color: string) => void;
}

export function TreatmentColorSettings({ 
  treatmentColors, 
  onUpdateColor 
}: TreatmentColorSettingsProps) {
  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="pb-6">
        <CardTitle className="text-2xl font-bold text-slate-800">치료방법 색상 설정</CardTitle>
        <CardDescription className="text-base text-slate-600 mt-2">
          차트와 그래프에서 각 치료방법을 구분하기 위한 색상을 지정합니다.
        </CardDescription>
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