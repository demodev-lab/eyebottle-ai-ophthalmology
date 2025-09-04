'use client';

import React, { useEffect, useState } from 'react';
import { getUserProfile } from '@/lib/supabase-storage';
import type { Tables } from '@/types/supabase';
import type { PrintOptions } from '@/app/settings/hospital/components/print-options';
import { getUserPrintFlags } from '@/lib/supabase-storage';
import { DefaultEyeIcon } from '@/components/icons/default-eye-icon';

type UserProfile = Tables<'user_profiles'>;

interface PrintFooterProps {
  /** 푸터에 표시할 기관명 */
  organizationName?: string;
  /** 기관 웹사이트 URL */
  websiteUrl?: string;
  /** 기관 설명 */
  description?: string;
  /** 커스텀 클래스명 */
  className?: string;
}

export function PrintFooter({
  organizationName = '아이보틀 근시진행관리 시스템',
  websiteUrl = 'eyebottle.kr',
  description = 'AI 기반 근시 진행 예측 및 관리 플랫폼',
  className = ''
}: PrintFooterProps) {
  const [hospitalInfo, setHospitalInfo] = useState<Partial<UserProfile> | null>(null);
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

  useEffect(() => {
    const loadHospitalInfo = async () => {
      try {
        const profile = await getUserProfile();
        if (profile) {
          setHospitalInfo(profile);
        }
      } catch (error) {
        console.error('Failed to load hospital info:', error);
      }
    };
    loadHospitalInfo();
    
    // 인쇄 옵션 불러오기 - Supabase
    (async () => {
      try {
        const flags = await getUserPrintFlags();
        setPrintOptions(flags);
      } catch (e) {
        console.error('Failed to load print flags:', e);
      }
    })();
  }, []);

  return (
    <footer className={`hidden print:block mt-12 pt-6 border-t-2 border-slate-400 ${className}`}>
      {/* 3단 레이아웃: 로고 | 병원정보 | 의사 서명 */}
      <div className="flex justify-between items-end">
        {/* 제일 왼쪽: 로고 */}
        {printOptions.showHospitalLogo && (
          <div className="mr-4">
            {hospitalInfo?.logo_url ? (
              <img 
                src={hospitalInfo.logo_url} 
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
          <div className="text-xs">
            {printOptions.showHospitalName && (
              <p className="font-bold text-slate-800 text-sm mb-1">
                {hospitalInfo?.hospital_name || organizationName}
              </p>
            )}
            {printOptions.showHospitalAddress && hospitalInfo?.hospital_address && (
              <p className="text-slate-600">{hospitalInfo.hospital_address}</p>
            )}
            {printOptions.showHospitalPhone && hospitalInfo?.hospital_phone && (
              <p className="text-slate-600">Tel: {hospitalInfo.hospital_phone}</p>
            )}
            {!hospitalInfo?.hospital_name && printOptions.showHospitalName && (
              <>
                <p className="text-slate-600">{websiteUrl}</p>
                <p className="text-slate-600">{description}</p>
              </>
            )}
          </div>
        </div>

        {/* 중앙: 빈 공간 또는 추가 정보 */}
        <div className="flex-1 text-center">
          {printOptions.showCopyright && (
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} Eyebottle. All rights reserved.</p>
          )}
        </div>

        {/* 오른쪽: 의사 서명 영역 */}
        <div className="flex-1 text-right">
          <div className="inline-block text-left">
            {printOptions.showPrintDate && (
              <p id="print-date" className="text-xs text-slate-600 mb-2"></p>
            )}
            {printOptions.showDoctorName && hospitalInfo?.doctor_name && (
              <div className="border-t border-slate-400 pt-2 mt-2 min-w-[150px]">
                <p className="text-sm font-medium text-slate-800">
                  {hospitalInfo.doctor_name} (인)
                </p>
                {printOptions.showLicenseNumber && hospitalInfo.license_number && (
                  <p className="text-xs text-slate-600 mt-1">
                    면허번호: {hospitalInfo.license_number}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}