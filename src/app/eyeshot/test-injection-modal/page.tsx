'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InjectionModalV2 } from '@/components/eyeshot/injections/injection-modal-v2';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { Syringe, Users, TestTube } from 'lucide-react';

export default function TestInjectionModalPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<EyeShotPatient | null>(null);
  const [patients, setPatients] = useState<EyeShotPatient[]>([]);
  const [injectionCount, setInjectionCount] = useState(0);

  const loadData = useCallback(() => {
    const userId = localStorage.getItem('eyeshot_current_user');
    const allPatients = patientStorage.getAll(userId || undefined);
    setPatients(allPatients);

    const allInjections = injectionStorage.getAll();
    setInjectionCount(allInjections.length);

    // Select first patient by default
    if (allPatients.length > 0 && !selectedPatient) {
      setSelectedPatient(allPatients[0]);
    }
  }, [selectedPatient]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTestModal = () => {
    if (!selectedPatient) {
      alert('환자를 먼저 선택해주세요.');
      return;
    }
    setShowModal(true);
  };

  const handleSuccess = () => {
    loadData();
    setShowModal(false);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TestTube className="h-6 w-6 text-blue-600" />
          3단계 주사 모달 테스트
        </h1>
        <p className="text-gray-600 mt-2">
          PRD 사양에 맞춘 개선된 3단계 주사 기록 모달을 테스트합니다.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              등록된 환자
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{patients.length}</span>
              <span className="text-gray-500">명</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              총 주사 기록
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Syringe className="h-5 w-5 text-green-600" />
              <span className="text-2xl font-bold">{injectionCount}</span>
              <span className="text-gray-500">건</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>테스트 환자 선택</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {patients.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>등록된 환자가 없습니다.</p>
              <p className="text-sm mt-2">
                먼저 대시보드에서 테스트 데이터를 생성하거나 환자를 등록해주세요.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {patients.slice(0, 5).map((patient) => (
                  <div
                    key={patient.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedPatient?.id === patient.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-medium">{patient.name}</span>
                        <span className="text-sm text-gray-500 ml-2">
                          ({patient.gender === 'M' ? '남' : '여'}, 차트: {patient.chart_number || '없음'})
                        </span>
                      </div>
                      {selectedPatient?.id === patient.id && (
                        <span className="text-sm text-blue-600 font-medium">선택됨</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t">
                <Button
                  onClick={handleTestModal}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={!selectedPatient}
                >
                  <Syringe className="h-4 w-4 mr-2" />
                  3단계 주사 모달 열기
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 모달 특징 설명 */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">개선된 3단계 모달 특징</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span><strong>Step 1:</strong> 기본 정보 (날짜, 주사 부위, 보험 구분)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span><strong>Step 2:</strong> 약물 및 질환 선택 (시각적 카드 UI)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span><strong>Step 3:</strong> 검사 데이터 및 메모 (선택사항)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span>양안 동시 주사 기록 지원</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span>진행 상태 표시 (Progress indicator)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">✓</span>
              <span>입력 정보 요약 표시</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Injection Modal */}
      {selectedPatient && (
        <InjectionModalV2
          patient={selectedPatient}
          open={showModal}
          onOpenChange={setShowModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}