'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RiskLevel } from '@/types/database';
import { Tables } from '@/types/supabase';
import { getRiskColor, getRiskText } from '@/lib/calculations';
import { calculateProgressionRateSupabase } from '@/lib/calculations';

interface ProgressionStatusCardProps {
  progression: ReturnType<typeof calculateProgressionRateSupabase> | null;
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  visitsCount: number;
}

export function ProgressionStatusCard({ 
  progression, 
  thresholdSettings, 
  visitsCount 
}: ProgressionStatusCardProps) {
  return (
    <Card className={`shadow-md ${
      progression?.riskLevel === RiskLevel.RED ? 'border-red-500 bg-red-50/30' :
      progression?.riskLevel === RiskLevel.YELLOW ? 'border-yellow-500 bg-yellow-50/30' :
      'border-0'
    }`}>
      <CardHeader className="pb-3">
        <div className={`h-1.5 -mt-4 -mx-4 mb-3 ${
          progression?.riskLevel === RiskLevel.RED ? 'bg-red-500' :
          progression?.riskLevel === RiskLevel.YELLOW ? 'bg-yellow-500' :
          'bg-green-500'
        }`} />
        <CardTitle className="text-lg">진행 상태</CardTitle>
      </CardHeader>
      <CardContent>
        {progression ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-2">위험도 평가</p>
              <div className="flex items-center gap-2">
                <Badge
                  className="font-bold px-6 py-2 text-lg"
                  style={{
                    backgroundColor: getRiskColor(progression.riskLevel) + '20',
                    color: getRiskColor(progression.riskLevel),
                    borderColor: getRiskColor(progression.riskLevel),
                  }}
                  variant="outline"
                >
                  {progression.riskLevel === RiskLevel.RED ? '⚠️ ' : 
                   progression.riskLevel === RiskLevel.YELLOW ? '🟡 ' : '🟢 '}
                  {getRiskText(progression.riskLevel)}
                </Badge>
                {progression.reliability && progression.reliability !== 'high' && (
                  <Badge
                    className="text-xs px-3 py-1"
                    variant="outline"
                    style={{
                      backgroundColor: progression.reliability === 'medium' ? '#fef3c7' : '#fee2e2',
                      color: progression.reliability === 'medium' ? '#d97706' : '#dc2626',
                      borderColor: progression.reliability === 'medium' ? '#fbbf24' : '#f87171',
                    }}
                  >
                    {progression.reliability === 'medium' ? '참고값' : '단기 추적'}
                  </Badge>
                )}
              </div>
              {progression.reliability && progression.reliability !== 'high' && (
                <p className="text-xs text-slate-500 mt-2">
                  * 정확한 진행률 분석을 위해서는 3개월 이상의 간격을 권장합니다
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-3">연간 진행속도</p>
              <div className="grid grid-cols-2 gap-4">
                {/* SE 진행률 */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-slate-700">S.E. 진행속도</h4>
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm text-slate-600">우안:</span>
                      <span className={`${
                        Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                        Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                        'text-green-600'
                      }`}>
                        <span className="font-bold text-xl">{progression.se_od !== undefined ? progression.se_od.toFixed(2) : '-'}</span>
                        <span className="text-sm ml-1">D/yr</span>
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm text-slate-600">좌안:</span>
                      <span className={`${
                        Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                        Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                        'text-green-600'
                      }`}>
                        <span className="font-bold text-xl">{progression.se_os !== undefined ? progression.se_os.toFixed(2) : '-'}</span>
                        <span className="text-sm ml-1">D/yr</span>
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="border-l pl-4">
                  {/* AL 진행률 */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-slate-700">A.L. 진행속도</h4>
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm text-slate-600">우안:</span>
                        <span className={`${
                          (progression.al_od || 0) >= (thresholdSettings?.al_red_threshold || 0.60) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                          (progression.al_od || 0) >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                          'text-green-600'
                        }`}>
                          <span className="font-bold text-xl">{progression.al_od !== undefined ? progression.al_od.toFixed(2) : '-'}</span>
                          <span className="text-sm ml-1">mm/yr</span>
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm text-slate-600">좌안:</span>
                        <span className={`${
                          (progression.al_os || 0) >= (thresholdSettings?.al_red_threshold || 0.60) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                          (progression.al_os || 0) >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                          'text-green-600'
                        }`}>
                          <span className="font-bold text-xl">{progression.al_os !== undefined ? progression.al_os.toFixed(2) : '-'}</span>
                          <span className="text-sm ml-1">mm/yr</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-600">총 검사 횟수</p>
              <p className="font-semibold">{visitsCount}회</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-500">진행 분석을 위해서는</p>
            <p className="text-slate-500">1개월 이상 간격의 2회 이상 검사가 필요합니다</p>
            <p className="text-xs text-slate-400 mt-2">
              (3개월 이상 간격을 권장합니다)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}