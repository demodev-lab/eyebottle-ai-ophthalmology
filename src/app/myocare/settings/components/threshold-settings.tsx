'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Save, RotateCcw } from 'lucide-react';
import type { Tables } from '@/types/supabase';

interface ThresholdSettingsProps {
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  onUpdateThreshold: (
    type: 'se' | 'al',
    level: 'yellow' | 'red',
    value: string
  ) => void;
  onSave: () => Promise<void>;
  onReset: () => void;
  saving: boolean;
}

export function ThresholdSettings({ 
  thresholdSettings, 
  onUpdateThreshold,
  onSave,
  onReset,
  saving
}: ThresholdSettingsProps) {
  if (!thresholdSettings) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">설정을 불러올 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">진행 임계값 설정</h2>
          <p className="text-base text-slate-600 mt-1">
            연간 진행 속도 임계값을 설정합니다. 설정값을 초과하면 해당 위험도로 분류됩니다.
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
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SE 카드 */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50/70 to-indigo-50/70">
          <CardHeader className="pb-3 pt-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow">
                <span className="text-white font-bold text-lg">SE</span>
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg font-bold text-slate-800">
                  등가 구면 굴절력
                </CardTitle>
                <p className="text-sm text-slate-600">Spherical Equivalent</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            {/* 중위험 섹션 */}
            <div className="bg-yellow-50/60 p-3 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="se-yellow" className="text-sm font-semibold text-slate-700 flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                  중위험 임계값
                </Label>
                <span className="text-xs text-slate-500">기본: 0.75</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="se-yellow"
                    type="number"
                    step="0.01"
                    min="0"
                    max="99.99"
                    value={thresholdSettings.se_yellow_threshold ?? ''}
                    onChange={(e) => onUpdateThreshold('se', 'yellow', e.target.value)}
                    className="w-full h-20 font-bold text-center border-2 border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500 bg-white pr-20"
                    style={{ fontSize: '3rem' }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-600 pointer-events-none">
                    D/yr
                  </div>
                </div>
              </div>
            </div>
            
            {/* 고위험 섹션 */}
            <div className="bg-red-50/60 p-3 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="se-red" className="text-sm font-semibold text-slate-700 flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  고위험 임계값
                </Label>
                <span className="text-xs text-slate-500">기본: 1.50</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="se-red"
                    type="number"
                    step="0.01"
                    min="0"
                    max="99.99"
                    value={thresholdSettings.se_red_threshold ?? ''}
                    onChange={(e) => onUpdateThreshold('se', 'red', e.target.value)}
                    className="w-full h-20 font-bold text-center border-2 border-red-300 focus:border-red-500 focus:ring-red-500 bg-white pr-20"
                    style={{ fontSize: '3rem' }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-600 pointer-events-none">
                    D/yr
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AL 카드 */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-50/70 to-purple-50/70">
          <CardHeader className="pb-3 pt-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow">
                <span className="text-white font-bold text-lg">AL</span>
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg font-bold text-slate-800">
                  안축장
                </CardTitle>
                <p className="text-sm text-slate-600">Axial Length</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            {/* 중위험 섹션 */}
            <div className="bg-yellow-50/60 p-3 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="al-yellow" className="text-sm font-semibold text-slate-700 flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                  중위험 임계값
                </Label>
                <span className="text-xs text-slate-500">기본: 0.30</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="al-yellow"
                    type="number"
                    step="0.01"
                    min="0"
                    max="99.99"
                    value={thresholdSettings.al_yellow_threshold ?? ''}
                    onChange={(e) => onUpdateThreshold('al', 'yellow', e.target.value)}
                    className="w-full h-20 font-bold text-center border-2 border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500 bg-white pr-24"
                    style={{ fontSize: '3rem' }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-600 pointer-events-none">
                    mm/yr
                  </div>
                </div>
              </div>
            </div>
            
            {/* 고위험 섹션 */}
            <div className="bg-red-50/60 p-3 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="al-red" className="text-sm font-semibold text-slate-700 flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  고위험 임계값
                </Label>
                <span className="text-xs text-slate-500">기본: 0.60</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="al-red"
                    type="number"
                    step="0.01"
                    min="0"
                    max="99.99"
                    value={thresholdSettings.al_red_threshold ?? ''}
                    onChange={(e) => onUpdateThreshold('al', 'red', e.target.value)}
                    className="w-full h-20 font-bold text-center border-2 border-red-300 focus:border-red-500 focus:ring-red-500 bg-white pr-24"
                    style={{ fontSize: '3rem' }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-600 pointer-events-none">
                    mm/yr
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}