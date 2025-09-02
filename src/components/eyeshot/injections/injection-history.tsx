'use client';

import { EyeShotPatient } from '@/types/eyeshot-database';

interface InjectionHistoryProps {
  patient: EyeShotPatient;
  onAddInjection?: () => void;
}

export function InjectionHistory({ patient }: InjectionHistoryProps) {
  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">환자 정보를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          주사 기록
        </h3>
      </div>
      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">주사 기록 기능 구현 중</h3>
        <p className="text-gray-600">
          {patient.name} 환자의 주사 기록 기능이 곧 추가됩니다.
        </p>
      </div>
    </div>
  );
}
