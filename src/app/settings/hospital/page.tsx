'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  getUserProfile, 
  saveUserProfile,
  uploadHospitalLogo,
  deleteHospitalLogo
} from '@/lib/supabase-storage';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth } from '@clerk/nextjs';
import { 
  BuildingOfficeIcon, 
  UserIcon, 
  PhoneIcon, 
  MapPinIcon,
  DocumentTextIcon,
  PhotoIcon,
  ArrowLeftIcon,
  Cog6ToothIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { LogoUpload } from './components/logo-upload';
import { PreviewCard } from './components/preview-card';
import { PrintOptionsSection } from './components/print-options';
import { StickyAppHeader } from '@/components/common/app-header';
import type { Tables } from '@/types/supabase';

type UserProfile = Tables<'user_profiles'>;

export default function HospitalSettingsPage() {
  const router = useRouter();
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    doctor_name: '',
    hospital_name: '',
    hospital_address: '',
    hospital_phone: '',
    license_number: '',
    logo_url: ''
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // 프로필 불러오기
  useEffect(() => {
    const loadProfile = async () => {
      if (!isSignedIn || authLoading) return;
      
      try {
        const existingProfile = await getUserProfile();
        if (existingProfile) {
          setProfile(existingProfile);
        }
      } catch (error) {
        console.error('프로필 로드 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isSignedIn, authLoading]);

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoSelect = (file: File) => {
    setLogoFile(file);
    // 미리보기를 위한 임시 URL 생성
    const tempUrl = URL.createObjectURL(file);
    setProfile(prev => ({ ...prev, logo_url: tempUrl }));
  };

  const handleLogoRemove = () => {
    setLogoFile(null);
    if (profile.logo_url?.startsWith('blob:')) {
      URL.revokeObjectURL(profile.logo_url);
    }
    setProfile(prev => ({ ...prev, logo_url: '' }));
  };

  const handleSave = async () => {
    if (!isSignedIn) {
      toast.error('로그인이 필요합니다.');
      return;
    }

    // 필수 필드 체크
    if (!profile.doctor_name || !profile.hospital_name) {
      toast.error('의사명과 병원명은 필수 입력 항목입니다.');
      return;
    }

    setSaving(true);
    try {
      let logoUrl = profile.logo_url;

      // 로고 파일이 있으면 업로드
      if (logoFile) {
        const uploadedUrl = await uploadHospitalLogo(logoFile);
        if (uploadedUrl) {
          logoUrl = uploadedUrl;
        } else {
          toast.error('로고 업로드에 실패했습니다.');
          setSaving(false);
          return;
        }
      }

      // 프로필 저장
      await saveUserProfile({
        doctor_name: profile.doctor_name || '',
        hospital_name: profile.hospital_name || '',
        hospital_address: profile.hospital_address || '',
        hospital_phone: profile.hospital_phone || '',
        license_number: profile.license_number || '',
        logo_url: logoUrl || ''
      });

      toast.success('병원 정보가 저장되었습니다.');
      
      // 임시 URL 정리
      if (profile.logo_url?.startsWith('blob:')) {
        URL.revokeObjectURL(profile.logo_url);
      }
    } catch (error) {
      console.error('저장 실패:', error);
      toast.error('저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 flex items-center justify-center">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 flex items-center justify-center">
        <div className="text-lg">로그인이 필요합니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* 통일된 헤더 시스템 적용 */}
      <StickyAppHeader 
        pageTitle="병원 정보 설정"
      />
      
      {/* 상단 장식용 그라데이션 */}
      <div className="absolute inset-x-0 top-16 h-80 bg-gradient-to-b from-blue-100/40 via-indigo-100/30 to-transparent pointer-events-none" />
      
      <main className="container mx-auto px-6 lg:px-8 py-20 max-w-6xl relative">
        {/* 페이지 타이틀 섹션 */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl blur-lg opacity-50" />
              <div className="relative w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
                <BuildingOfficeIcon className="h-8 w-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-900 to-indigo-900 bg-clip-text text-transparent">
                병원 정보 설정
              </h1>
              <p className="text-slate-600 mt-1">검진 결과서에 표시될 병원 정보를 관리합니다</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 좌측: 입력 폼 */}
          <div className="space-y-6">
            {/* 기본 정보 카드 */}
            <Card className="overflow-hidden border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-slate-800">기본 정보</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="doctor_name" className="text-sm font-medium text-slate-700">
                    의사명 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="doctor_name"
                    value={profile.doctor_name}
                    onChange={(e) => handleInputChange('doctor_name', e.target.value)}
                    placeholder="홍길동"
                    className="mt-1.5 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
                
                <div>
                  <Label htmlFor="license_number" className="text-sm font-medium text-slate-700">면허번호</Label>
                  <Input
                    id="license_number"
                    value={profile.license_number}
                    onChange={(e) => handleInputChange('license_number', e.target.value)}
                    placeholder="12345"
                    className="mt-1.5 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 병원 정보 카드 */}
            <Card className="overflow-hidden border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100">
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <BuildingOfficeIcon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-slate-800">병원 정보</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="hospital_name" className="text-sm font-medium text-slate-700">
                    병원명 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="hospital_name"
                    value={profile.hospital_name}
                    onChange={(e) => handleInputChange('hospital_name', e.target.value)}
                    placeholder="서울안과의원"
                    className="mt-1.5 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
                
                <div>
                  <Label htmlFor="hospital_address" className="text-sm font-medium text-slate-700 flex items-center">
                    <MapPinIcon className="w-4 h-4 mr-1 text-indigo-500" />
                    병원 주소
                  </Label>
                  <Input
                    id="hospital_address"
                    value={profile.hospital_address}
                    onChange={(e) => handleInputChange('hospital_address', e.target.value)}
                    placeholder="서울특별시 강남구 테헤란로 123"
                    className="mt-1.5 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
                
                <div>
                  <Label htmlFor="hospital_phone" className="text-sm font-medium text-slate-700 flex items-center">
                    <PhoneIcon className="w-4 h-4 mr-1 text-indigo-500" />
                    병원 전화번호
                  </Label>
                  <Input
                    id="hospital_phone"
                    value={profile.hospital_phone}
                    onChange={(e) => handleInputChange('hospital_phone', e.target.value)}
                    placeholder="02-1234-5678"
                    className="mt-1.5 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 로고 업로드 카드 */}
            <Card className="overflow-hidden border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100">
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <PhotoIcon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-slate-800">병원 로고</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LogoUpload
                  currentLogoUrl={profile.logo_url}
                  onLogoSelect={handleLogoSelect}
                  onLogoRemove={handleLogoRemove}
                />
              </CardContent>
            </Card>

            {/* 인쇄 옵션 카드 */}
            <Card className="overflow-hidden border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                    <Cog6ToothIcon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-slate-800">인쇄 옵션</span>
                </CardTitle>
                <p className="text-sm text-slate-600 mt-2">
                  인쇄물에 표시할 정보를 선택하세요
                </p>
              </CardHeader>
              <CardContent>
                <PrintOptionsSection />
              </CardContent>
            </Card>

          </div>

          {/* 우측: 미리보기 + 저장 버튼 */}
          <div className="space-y-4">
            {/* Sticky 저장/취소 버튼 */}
            <div className="sticky top-20 z-10">
              <div className="bg-gradient-to-r from-white/95 to-slate-50/95 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50 p-4 hover:shadow-2xl transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-sm font-medium text-slate-600">자동 저장 준비됨</span>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => router.push('/')}
                      disabled={saving}
                      className="px-6 py-2.5 border-slate-300 hover:bg-slate-50 transition-all"
                    >
                      <XMarkIcon className="w-4 h-4 mr-2" />
                      취소
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                    >
                      <CheckIcon className="w-4 h-4 mr-2" />
                      {saving ? '저장 중...' : '저장하기'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 미리보기 카드 */}
            <PreviewCard profile={profile} />
          </div>
        </div>
      </main>
    </div>
  );
}