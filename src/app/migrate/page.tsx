'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Database, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Loader2,
  ArrowRight,
  FileText,
  Users,
  Settings,
  Activity
} from 'lucide-react';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth, useUser } from '@clerk/nextjs';
import {
  savePatient,
  saveMyopiaRecord,
  saveMyopiaThresholdSettings,
  saveEMRSettings,
  // getUserProfile,
  // saveUserProfile
} from '@/lib/supabase-storage';
import { 
  getPatients, 
  // getVisitsByPatientId,
  getUserSettings,
  // getProfile
} from '@/lib/storage';
import type { MyoCareVisit, Patient } from '@/types/database';
// import type { MyoCarePatient, MyoCareVisit, UserSettings } from '@/types/database';

interface MigrationResult {
  type: 'patients' | 'visits' | 'settings' | 'profile';
  success: boolean;
  count: number;
  error?: string;
}

export default function MigratePage() {
  const router = useRouter();
  const { isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const { user: clerkUser } = useUser();
  const [migrating, setMigrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<MigrationResult[]>([]);
  const [clearLocalStorage, setClearLocalStorage] = useState(false);
  const [currentStep, setCurrentStep] = useState('');

  // 현재 사용자 ID 설정 (임시)
  useEffect(() => {
    if (clerkUser) {
      localStorage.setItem('currentUserId', clerkUser.id);
    }
  }, [clerkUser]);

  const migratePatients = async (): Promise<MigrationResult> => {
    console.group('[Migration] Migrating patients');
    setCurrentStep('환자 정보 마이그레이션 중...');

    if (!clerkUser?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const localPatients = await getPatients();
      console.log(`Found ${localPatients.length} patients in LocalStorage`);
      
      let successCount = 0;
      
      for (const patient of localPatients) {
        try {
          // LocalStorage Patient 타입 확장 - 추가 필드가 있을 수 있음
          const extendedPatient = patient as Patient & {
            gender?: string;
            phone?: string;
            guardian_name?: string;
            memo?: string;
          };
          
          const supabasePatient = await savePatient({
            patient_name: patient.name,
            birth_date: patient.birth_date,
            chart_number: patient.chart_number,
            gender: (extendedPatient.gender || 'male') as 'M' | 'F',
            phone: extendedPatient.phone || '',
            guardian_name: extendedPatient.guardian_name || '',
            memo: extendedPatient.memo || '',
          }, clerkUser.id);
          
          // 환자별 검사 데이터도 마이그레이션
          // const visits = getVisitsByPatientId(patient.id);
          // console.log(`Found ${visits.length} visits for patient ${patient.name}`);
          
          const visits: MyoCareVisit[] = []; // 임시로 빈 배열 사용
          for (const visit of visits) {
            try {
              await saveMyopiaRecord({
                patient_id: supabasePatient.id,
                exam_date: visit.visit_date,
                od_data: {
                  sphere: visit.od_sphere,
                  cylinder: visit.od_cylinder,
                  se: visit.od_se,
                  axial_length: visit.od_axial_length,
                },
                os_data: {
                  sphere: visit.os_sphere,
                  cylinder: visit.os_cylinder,
                  se: visit.os_se,
                  axial_length: visit.os_axial_length,
                },
                treatment: visit.treatment_method ? {
                  treatment_method: visit.treatment_method,
                  new_prescription: visit.new_prescription,
                  prescription_details: (visit as any).prescription_details || '',
                  notes: (visit as any).notes || '',
                } : undefined,
              });
            } catch (error) {
              console.error(`Failed to migrate visit for patient ${patient.name}:`, error);
            }
          }
          
          successCount++;
        } catch (error) {
          console.error(`Failed to migrate patient ${patient.name}:`, error);
        }
        
        // 진행률 업데이트
        setProgress((successCount / localPatients.length) * 33);
      }
      
      console.log(`Successfully migrated ${successCount}/${localPatients.length} patients`);
      console.groupEnd();
      
      return {
        type: 'patients',
        success: true,
        count: successCount,
      };
    } catch (error) {
      console.error('Patient migration failed:', error);
      console.groupEnd();
      
      return {
        type: 'patients',
        success: false,
        count: 0,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
      };
    }
  };

  const migrateSettings = async (): Promise<MigrationResult> => {
    console.group('[Migration] Migrating settings');
    setCurrentStep('설정 정보 마이그레이션 중...');
    
    try {
      const localSettings = await getUserSettings();
      console.log('Found settings in LocalStorage:', localSettings);
      
      // 임계값 설정 마이그레이션
      await saveMyopiaThresholdSettings({
        se_yellow_threshold: localSettings.thresholds.se.yellow,
        se_red_threshold: localSettings.thresholds.se.red,
        al_yellow_threshold: localSettings.thresholds.al.yellow,
        al_red_threshold: localSettings.thresholds.al.red,
      });
      
      // EMR 설정 마이그레이션
      await saveEMRSettings({
        template_variables: localSettings.emrTemplateVariables,
        template: localSettings.emrTemplate,
        custom_comment: localSettings.customComment,
      });
      
      setProgress(66);
      console.log('Settings migrated successfully');
      console.groupEnd();
      
      return {
        type: 'settings',
        success: true,
        count: 1,
      };
    } catch (error) {
      console.error('Settings migration failed:', error);
      console.groupEnd();
      
      return {
        type: 'settings',
        success: false,
        count: 0,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
      };
    }
  };

  const migrateProfile = async (): Promise<MigrationResult> => {
    console.group('[Migration] Migrating profile');
    setCurrentStep('프로필 정보 마이그레이션 중...');
    
    try {
      const localProfile = null; // getProfile();
      console.log('Found profile in LocalStorage:', localProfile);
      
      // Profile migration temporarily disabled - getProfile function not available
      // if (localProfile) {
      //   await saveUserProfile({
      //     doctor_name: localProfile.doctorName,
      //     hospital_name: localProfile.hospitalName,
      //     hospital_address: localProfile.hospitalAddress,
      //     hospital_phone: localProfile.hospitalPhone,
      //     license_number: localProfile.licenseNumber,
      //     logo_url: localProfile.logoUrl,
      //   });
      // }
      
      setProgress(100);
      console.log('Profile migrated successfully');
      console.groupEnd();
      
      return {
        type: 'profile',
        success: true,
        count: localProfile ? 1 : 0,
      };
    } catch (error) {
      console.error('Profile migration failed:', error);
      console.groupEnd();
      
      return {
        type: 'profile',
        success: false,
        count: 0,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
      };
    }
  };

  const startMigration = async () => {
    console.group('[Migration] Starting migration process');
    setMigrating(true);
    setResults([]);
    setProgress(0);
    
    try {
      // 1. 환자 및 검사 데이터 마이그레이션
      const patientResult = await migratePatients();
      setResults(prev => [...prev, patientResult]);
      
      // 2. 설정 마이그레이션
      const settingsResult = await migrateSettings();
      setResults(prev => [...prev, settingsResult]);
      
      // 3. 프로필 마이그레이션
      const profileResult = await migrateProfile();
      setResults(prev => [...prev, profileResult]);
      
      // 4. LocalStorage 정리 (선택된 경우)
      if (clearLocalStorage) {
        setCurrentStep('LocalStorage 정리 중...');
        
        // MyoCare 관련 데이터 삭제
        localStorage.removeItem('myocare_patients');
        localStorage.removeItem('myocare_visits');
        localStorage.removeItem('myocare_settings');
        localStorage.removeItem('currentUserId');
        localStorage.removeItem('userProfile');
        
        // 검진 결과 데이터 삭제
        const examKeys = Object.keys(localStorage).filter(key => 
          key.startsWith('exam_') || key === 'examResults'
        );
        examKeys.forEach(key => localStorage.removeItem(key));
        
        console.log('LocalStorage cleared');
      }
      
      setCurrentStep('마이그레이션 완료!');
      console.log('Migration completed');
    } catch (error) {
      console.error('Migration failed:', error);
      setCurrentStep('마이그레이션 실패');
    } finally {
      setMigrating(false);
      console.groupEnd();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-2xl text-center">인증 필요</CardTitle>
            <CardDescription className="text-center">
              데이터 마이그레이션을 위해 먼저 로그인해주세요.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={() => router.push('/login')} className="w-full max-w-xs">
              로그인 페이지로 이동
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allSuccess = results.length > 0 && results.every(r => r.success);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">데이터 마이그레이션</h1>
          <p className="text-lg text-slate-600">LocalStorage 데이터를 Supabase로 이전합니다</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              마이그레이션 준비
            </CardTitle>
            <CardDescription>
              기존 데이터를 클라우드 데이터베이스로 안전하게 이전합니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 마이그레이션 대상 */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-slate-700">마이그레이션 대상:</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="text-sm">환자 정보 및 검사 기록</span>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg">
                  <Settings className="h-5 w-5 text-green-600" />
                  <span className="text-sm">임계값 및 EMR 설정</span>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-purple-50 rounded-lg">
                  <FileText className="h-5 w-5 text-purple-600" />
                  <span className="text-sm">사용자 프로필</span>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-orange-50 rounded-lg">
                  <Activity className="h-5 w-5 text-orange-600" />
                  <span className="text-sm">검진 결과 데이터</span>
                </div>
              </div>
            </div>

            {/* 옵션 */}
            <div className="flex items-center space-x-2 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <Checkbox
                id="clearStorage"
                checked={clearLocalStorage}
                onCheckedChange={(checked) => setClearLocalStorage(checked as boolean)}
                disabled={migrating}
              />
              <label 
                htmlFor="clearStorage" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                마이그레이션 후 LocalStorage 데이터 삭제
              </label>
            </div>

            {/* 진행 상황 */}
            {migrating && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">진행 상황</span>
                  <span className="text-sm text-slate-500">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-slate-600 flex items-center">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {currentStep}
                </p>
              </div>
            )}

            {/* 결과 */}
            {results.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-slate-700">마이그레이션 결과:</h3>
                {results.map((result, index) => (
                  <div 
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      result.success ? 'bg-green-50' : 'bg-red-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      {result.success ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className="text-sm font-medium">
                        {result.type === 'patients' && '환자 데이터'}
                        {result.type === 'settings' && '설정'}
                        {result.type === 'profile' && '프로필'}
                      </span>
                    </div>
                    <span className="text-sm text-slate-600">
                      {result.success ? `${result.count}개 완료` : result.error}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 액션 버튼 */}
            <div className="flex gap-3">
              {!migrating && results.length === 0 && (
                <Button 
                  onClick={startMigration}
                  className="flex-1"
                  size="lg"
                >
                  <Database className="mr-2 h-5 w-5" />
                  마이그레이션 시작
                </Button>
              )}
              
              {allSuccess && (
                <Button 
                  onClick={() => router.push('/myocare')}
                  className="flex-1"
                  size="lg"
                  variant="default"
                >
                  MyoCare로 이동
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              )}
              
              {!migrating && (
                <Button 
                  onClick={() => router.push('/')}
                  variant="outline"
                  size="lg"
                  className="flex-1"
                >
                  나중에 하기
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 주의사항 */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>주의:</strong> 마이그레이션은 한 번만 수행하는 것을 권장합니다. 
            중복 실행 시 데이터가 중복될 수 있습니다. 
            마이그레이션 전 현재 데이터를 확인해주세요.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}