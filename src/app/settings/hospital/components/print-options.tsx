'use client';

import { useState, useEffect } from 'react';
import { getUserPrintFlags, updateUserPrintFlags } from '@/lib/supabase-storage';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { InformationCircleIcon } from '@heroicons/react/24/outline';

export interface PrintOptions {
  showHospitalName: boolean;
  showHospitalLogo: boolean;
  showHospitalAddress: boolean;
  showHospitalPhone: boolean;
  showDoctorName: boolean;
  showLicenseNumber: boolean;
  showPrintDate: boolean;
  showCopyright: boolean;
}

const DEFAULT_OPTIONS: PrintOptions = {
  showHospitalName: true,
  showHospitalLogo: true,
  showHospitalAddress: true,
  showHospitalPhone: true,
  showDoctorName: true,    // 의사명은 필수
  showLicenseNumber: true,
  showPrintDate: true,
  showCopyright: true,
};

export function PrintOptionsSection() {
  const [options, setOptions] = useState<PrintOptions>(DEFAULT_OPTIONS);

  // Supabase에서 설정 불러오기
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const flags = await getUserPrintFlags();
        if (!mounted) return;
        setOptions(flags);
      } catch (error) {
        console.error('Failed to load print flags:', error);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // 옵션 변경 시 Supabase 저장
  const handleOptionChange = async (key: keyof PrintOptions, checked: boolean) => {
    const newOptions = { ...options, [key]: checked };
    setOptions(newOptions);
    try {
      await updateUserPrintFlags(newOptions);
      window.dispatchEvent(new Event('printOptionsChanged'));
    } catch (e) {
      console.error('Failed to save print flags:', e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg flex items-start space-x-2">
        <InformationCircleIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <p>의사명은 필수 항목이며 항상 표시됩니다. 나머지 항목은 선택적으로 표시할 수 있습니다.</p>
      </div>

      <div className="grid gap-4">
        {/* 병원 정보 섹션 */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-slate-700">병원 정보</h4>
          <div className="space-y-2 pl-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="showHospitalName"
                checked={options.showHospitalName}
                onCheckedChange={(checked) => 
                  handleOptionChange('showHospitalName', checked as boolean)
                }
              />
              <Label htmlFor="showHospitalName" className="text-sm font-normal cursor-pointer">
                병원명 표시
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showHospitalLogo"
                checked={options.showHospitalLogo}
                onCheckedChange={(checked) => 
                  handleOptionChange('showHospitalLogo', checked as boolean)
                }
              />
              <Label htmlFor="showHospitalLogo" className="text-sm font-normal cursor-pointer">
                병원 로고 표시
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showHospitalAddress"
                checked={options.showHospitalAddress}
                onCheckedChange={(checked) => 
                  handleOptionChange('showHospitalAddress', checked as boolean)
                }
              />
              <Label htmlFor="showHospitalAddress" className="text-sm font-normal cursor-pointer">
                병원 주소 표시
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showHospitalPhone"
                checked={options.showHospitalPhone}
                onCheckedChange={(checked) => 
                  handleOptionChange('showHospitalPhone', checked as boolean)
                }
              />
              <Label htmlFor="showHospitalPhone" className="text-sm font-normal cursor-pointer">
                병원 전화번호 표시
              </Label>
            </div>
          </div>
        </div>

        {/* 의사 정보 섹션 */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-slate-700">의사 정보</h4>
          <div className="space-y-2 pl-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="showDoctorName"
                checked={true}
                disabled
              />
              <Label htmlFor="showDoctorName" className="text-sm font-normal">
                의사명 표시 <span className="text-red-500">*</span>
                <span className="text-xs text-slate-500 ml-1">(필수)</span>
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showLicenseNumber"
                checked={options.showLicenseNumber}
                onCheckedChange={(checked) => 
                  handleOptionChange('showLicenseNumber', checked as boolean)
                }
              />
              <Label htmlFor="showLicenseNumber" className="text-sm font-normal cursor-pointer">
                면허번호 표시
              </Label>
            </div>
          </div>
        </div>

        {/* 기타 정보 섹션 */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-slate-700">기타</h4>
          <div className="space-y-2 pl-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="showPrintDate"
                checked={options.showPrintDate}
                onCheckedChange={(checked) => 
                  handleOptionChange('showPrintDate', checked as boolean)
                }
              />
              <Label htmlFor="showPrintDate" className="text-sm font-normal cursor-pointer">
                인쇄 날짜 표시
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showCopyright"
                checked={options.showCopyright}
                onCheckedChange={(checked) => 
                  handleOptionChange('showCopyright', checked as boolean)
                }
              />
              <Label htmlFor="showCopyright" className="text-sm font-normal cursor-pointer">
                © Eyebottle 표시
              </Label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 옵션을 가져오는 헬퍼 함수 (다른 컴포넌트에서 사용)
export function getPrintOptions(): PrintOptions {
  if (typeof window === 'undefined') {
    return DEFAULT_OPTIONS;
  }
  
  const savedOptions = localStorage.getItem('printOptions');
  if (savedOptions) {
    try {
      return { ...DEFAULT_OPTIONS, ...JSON.parse(savedOptions) };
    } catch (error) {
      console.error('Failed to parse print options:', error);
    }
  }
  return DEFAULT_OPTIONS;
}