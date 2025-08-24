'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RiskLevel } from '@/types/database';
import { Tables } from '@/types/supabase';
import { getRiskText } from '@/lib/calculations';
import { calculateProgressionRateSupabase } from '@/lib/calculations';

interface ProgressionStatusCardProps {
  progression: ReturnType<typeof calculateProgressionRateSupabase> | null;
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  visitsCount: number;
}

export function ProgressionStatusCard({ 
  progression, 
  thresholdSettings, 
  visitsCount: _visitsCount 
}: ProgressionStatusCardProps) {
  return (
    <Card className={`shadow-md bg-white/95 border ${
      progression?.riskLevel === RiskLevel.RED ? 'border-red-400' :
      progression?.riskLevel === RiskLevel.YELLOW ? 'border-yellow-400' :
      'border-slate-200/60'
    } hover:shadow-md transition-shadow print:shadow-none`}>
      <CardHeader className="py-0 print:py-1 print:px-2">
        <div className={`h-0.5 -mt-4 -mx-4 rounded-t-lg print:hidden ${
          progression?.riskLevel === RiskLevel.RED ? 'bg-gradient-to-r from-red-500 to-red-600' :
          progression?.riskLevel === RiskLevel.YELLOW ? 'bg-gradient-to-r from-yellow-500 to-amber-500' :
          'bg-gradient-to-r from-green-500 to-emerald-500'
        }`} />
        <CardTitle className="text-base print:text-lg">근시 진행 상태</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 pb-0.5 print:px-2 print:pb-2">
        {progression ? (
          <div className="space-y-0.5">
            {/* 메인 위험도 표시 */}
            <div className="text-center py-0 rounded ${
              progression.riskLevel === RiskLevel.RED ? 'bg-red-50' :
              progression.riskLevel === RiskLevel.YELLOW ? 'bg-yellow-50' :
              'bg-green-50'
            }">
              <p className="text-xs text-slate-600">현재 위험도</p>
              <div className="flex items-center justify-center gap-1.5">
                <div className={`w-3 h-3 rounded-full ${
                  progression.riskLevel === RiskLevel.RED ? 'bg-red-500' :
                  progression.riskLevel === RiskLevel.YELLOW ? 'bg-yellow-500' :
                  'bg-green-500'
                } animate-pulse`} />
                <span className={`text-2xl font-bold print:text-xl ${
                  progression.riskLevel === RiskLevel.RED ? 'text-red-600' :
                  progression.riskLevel === RiskLevel.YELLOW ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {getRiskText(progression.riskLevel)}
                </span>
              </div>
              {progression.reliability && progression.reliability !== 'high' && (
                <p className="text-[10px] text-slate-500">
                  {progression.reliability === 'medium' ? '(참고값)' : '(단기 추적)'}
                </p>
              )}
            </div>
            {/* 진행 속도 데이터 - 컴팩트 그리드 */}
            <div className="grid grid-cols-2 gap-0.5">
              {/* SE 진행률 */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded px-0.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-700">SE 진행</span>
                  </div>
                  <span className="text-[10px] text-slate-500">D/yr</span>
                </div>
                <div className="grid grid-cols-2 text-center">
                  <div>
                    <p className="text-[9px] text-slate-500">OD</p>
                    <p className={`font-bold text-xl ${
                      Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'text-red-600' :
                      Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {progression.se_od !== undefined ? progression.se_od.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500">OS</p>
                    <p className={`font-bold text-xl ${
                      Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'text-red-600' :
                      Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {progression.se_os !== undefined ? progression.se_os.toFixed(2) : '-'}
                    </p>
                  </div>
                </div>
              </div>
                
              {/* AL 진행률 */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50/50 rounded px-0.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-700">AL 진행</span>
                  </div>
                  <span className="text-[10px] text-slate-500">mm/yr</span>
                </div>
                <div className="grid grid-cols-2 text-center">
                  <div>
                    <p className="text-[9px] text-slate-500">OD</p>
                    <p className={`font-bold text-xl ${
                      (progression.al_od || 0) >= (thresholdSettings?.al_red_threshold || 0.60) ? 'text-red-600' :
                      (progression.al_od || 0) >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {progression.al_od !== undefined ? progression.al_od.toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500">OS</p>
                    <p className={`font-bold text-xl ${
                      (progression.al_os || 0) >= (thresholdSettings?.al_red_threshold || 0.60) ? 'text-red-600' :
                      (progression.al_os || 0) >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {progression.al_os !== undefined ? progression.al_os.toFixed(2) : '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-0.5">
            <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
            </div>
            <p className="text-xs text-slate-500">진행 분석을 위해</p>
            <p className="text-xs text-slate-500">2회 이상 검사 필요</p>
            <p className="text-[10px] text-slate-400">
              (3개월 이상 간격 권장)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}