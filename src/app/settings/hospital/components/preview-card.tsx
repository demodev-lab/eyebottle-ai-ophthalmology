'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EyeIcon } from '@heroicons/react/24/outline';
import type { PrintOptions } from './print-options';
import { getUserPrintFlags } from '@/lib/supabase-storage';
import { DefaultEyeIcon } from '@/components/icons/default-eye-icon';

interface PreviewCardProps {
  profile: {
    doctor_name?: string;
    hospital_name?: string;
    hospital_address?: string;
    hospital_phone?: string;
    license_number?: string;
    logo_url?: string;
  };
}

export function PreviewCard({ profile }: PreviewCardProps) {
  const [printOptions, setPrintOptions] = useState<PrintOptions>({
    showHospitalName: true,
    showHospitalLogo: true,
    showHospitalAddress: true,
    showHospitalPhone: true,
    showDoctorName: true,
    showLicenseNumber: true,
    showPrintDate: true,
    showCopyright: true,
  });

  // localStorage 변경 감지
  useEffect(() => {
    const handleStorageChange = () => {};

    // storage 이벤트는 다른 탭에서의 변경만 감지하므로
    // 같은 탭에서의 변경을 위해 커스텀 이벤트 사용
    window.addEventListener('storage', handleStorageChange);
    
    // 커스텀 이벤트 리스너 추가
    const handlePrintOptionsChange = async () => {
      try {
        const flags = await getUserPrintFlags();
        setPrintOptions(flags);
      } catch (e) {
        console.error('Failed to load print flags:', e);
      }
    };
    window.addEventListener('printOptionsChanged', handlePrintOptionsChange);

    // 초기 로드
    (async () => {
      try {
        const flags = await getUserPrintFlags();
        setPrintOptions(flags);
      } catch (e) {
        console.error('Failed to load print flags:', e);
      }
    })();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('printOptionsChanged', handlePrintOptionsChange);
    };
  }, []);
  return (
    <Card className="sticky top-36 border-0 shadow-2xl bg-gradient-to-br from-white to-slate-50/50 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
        <CardTitle className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
            <EyeIcon className="w-5 h-5 text-white" />
          </div>
          <span className="text-slate-800">인쇄물 미리보기</span>
        </CardTitle>
        <p className="text-sm text-slate-600 mt-2">
          검진 결과서에 이렇게 표시됩니다
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="border-2 border-slate-200 rounded-xl p-6 bg-white shadow-inner">
          {/* 검진 결과 제목 - 헤더 제거하고 바로 시작 */}
          <div className="text-center py-4">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              검진 결과서
            </h2>
            <p className="text-sm text-slate-500">
              검사일: {new Date().toLocaleDateString('ko-KR')}
            </p>
          </div>

          {/* 환자 정보 */}
          <div className="bg-slate-50 rounded p-3 mb-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-slate-600">환자명:</span>
                <span className="ml-2 font-medium">홍길동</span>
              </div>
              <div>
                <span className="text-slate-600">생년월일:</span>
                <span className="ml-2 font-medium">1990-01-01</span>
              </div>
              <div>
                <span className="text-slate-600">담당의:</span>
                <span className="ml-2 font-medium">
                  {profile.doctor_name || '담당의'}
                </span>
              </div>
            </div>
          </div>

          {/* 샘플 내용 */}
          <div className="border border-slate-100 rounded p-4 mb-6 bg-slate-50/50">
            <p className="text-center text-sm text-slate-500 mb-3">검진 내용 영역</p>
            <div className="space-y-2">
              <div className="h-2 bg-slate-200 rounded w-3/4"></div>
              <div className="h-2 bg-slate-200 rounded w-full"></div>
              <div className="h-2 bg-slate-200 rounded w-5/6"></div>
              <div className="h-2 bg-slate-200 rounded w-2/3"></div>
            </div>
          </div>

          {/* 푸터 영역 - 3단 구성 */}
          <div className="border-t-2 border-slate-400 pt-4 mt-8">
            <div className="flex justify-between items-end text-xs">
              {/* 제일 왼쪽: 로고 */}
              {printOptions.showHospitalLogo && (
                <div className="mr-4">
                  {profile.logo_url ? (
                    <img
                      src={profile.logo_url}
                      alt="병원 로고"
                      className="w-12 h-12 object-contain"
                    />
                  ) : (
                    <DefaultEyeIcon className="w-12 h-12" />
                  )}
                </div>
              )}
              
              {/* 왼쪽: 병원 정보 */}
              <div className="flex-1">
                <div className="space-y-1">
                  {printOptions.showHospitalName && (
                    <p className="font-bold text-sm text-slate-800">
                      {profile.hospital_name || '아이보틀 근시진행관리 시스템'}
                    </p>
                  )}
                  {printOptions.showHospitalAddress && profile.hospital_address && (
                    <p className="text-slate-600">{profile.hospital_address}</p>
                  )}
                  {printOptions.showHospitalPhone && profile.hospital_phone && (
                    <p className="text-slate-600">Tel: {profile.hospital_phone}</p>
                  )}
                  {!profile.hospital_name && printOptions.showHospitalName && (
                    <>
                      <p className="text-slate-600">eyebottle.kr</p>
                      <p className="text-slate-600">AI 기반 근시 진행 예측 및 관리 플랫폼</p>
                    </>
                  )}
                </div>
              </div>

              {/* 중앙: 저작권 */}
              <div className="flex-1 text-center">
                {printOptions.showCopyright && (
                  <p className="text-slate-500">© 2025 Eyebottle</p>
                )}
              </div>

              {/* 오른쪽: 의사 서명 */}
              <div className="flex-1 text-right">
                {printOptions.showDoctorName && profile.doctor_name && (
                  <div className="inline-block text-left">
                    {printOptions.showPrintDate && (
                      <p className="text-slate-600 mb-2">
                        {new Date().toLocaleDateString('ko-KR')}
                      </p>
                    )}
                    <div className="border-t border-slate-400 pt-2 min-w-[120px]">
                      <p className="font-medium text-sm text-slate-800">
                        {profile.doctor_name} (인)
                      </p>
                      {printOptions.showLicenseNumber && profile.license_number && (
                        <p className="text-slate-600 mt-1">
                          면허번호: {profile.license_number}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 안내 메시지 */}
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
          <p className="text-sm text-blue-700 flex items-start">
            <span className="text-blue-500 mr-2">💡</span>
            실제 인쇄물에서는 A4 용지에 맞춰 자동으로 레이아웃이 조정됩니다.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}