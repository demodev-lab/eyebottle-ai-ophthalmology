/**
 * 환자 정보 카드 섹션 컴포넌트
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateAge, calculateSE } from '@/lib/calculations';
import { TREATMENT_METHOD_LABELS } from '@/types/database';
import { ProgressionStatusCard } from './progression-status-card';
import type { Tables } from '@/types/supabase';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

interface PatientInfoCardsProps {
  patient: Tables<'patients'>;
  visits: MyopiaRecordWithData[];
  progression: any;
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
}

export function PatientInfoCards({
  patient,
  visits,
  progression,
  thresholdSettings,
}: PatientInfoCardsProps) {
  const age = calculateAge(patient.birth_date);
  
  // 최근 검사 정보 (visits는 최신순으로 정렬되어 있으므로 [0]이 가장 최근)
  const latestVisit = visits.length > 0 ? visits[0] : null;
  const latestOdData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD') : null;
  const latestOsData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS') : null;
  const latestTreatment = latestVisit ? latestVisit.myopia_treatments[0] : null;
  const odSE = latestOdData ? calculateSE(latestOdData.sphere ?? 0, latestOdData.cylinder ?? 0) : undefined;
  const osSE = latestOsData ? calculateSE(latestOsData.sphere ?? 0, latestOsData.cylinder ?? 0) : undefined;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* 환자 정보 카드 */}
      <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">환자 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-2xl font-bold text-slate-800 mb-2">{patient.name || patient.patient_name}</p>
              <p className="text-sm text-slate-600">{patient.birth_date} ({age}세)</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">차트번호</p>
              <p className="font-semibold">{patient.chart_number || '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 최근 검사 결과 카드 */}
      <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">최근 검사 결과</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-slate-600">검사일</p>
              <p className="font-semibold text-lg">{latestVisit?.exam_date || '-'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">우안 등가구면 굴절력</p>
                <p className="font-bold text-blue-600">
                  {odSE !== undefined ? `${odSE.toFixed(2)}D` : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">좌안 등가구면 굴절력</p>
                <p className="font-bold text-blue-600">
                  {osSE !== undefined ? `${osSE.toFixed(2)}D` : '-'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">우안 안축장</p>
                <p className="font-bold text-blue-600">
                  {latestOdData?.axial_length !== undefined && latestOdData.axial_length !== null 
                    ? `${latestOdData.axial_length.toFixed(2)}mm` 
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">좌안 안축장</p>
                <p className="font-bold text-blue-600">
                  {latestOsData?.axial_length !== undefined && latestOsData.axial_length !== null 
                    ? `${latestOsData.axial_length.toFixed(2)}mm` 
                    : '-'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-600">치료방법</p>
              <div>
                {latestTreatment?.treatment_method ? (
                  latestTreatment.treatment_method.includes('atropine') ? (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">아트로핀</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-bold">
                        {latestTreatment.treatment_method
                          .replace('atropine_', '')
                          .replace(/_/g, '.')}%
                      </span>
                    </div>
                  ) : (
                    <p className="font-semibold">
                      {TREATMENT_METHOD_LABELS[latestTreatment.treatment_method as keyof typeof TREATMENT_METHOD_LABELS]}
                    </p>
                  )
                ) : (
                  <p className="font-semibold">-</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 진행 상태 카드 */}
      <ProgressionStatusCard 
        progression={progression}
        thresholdSettings={thresholdSettings}
        visitsCount={visits.length}
      />
    </div>
  );
}