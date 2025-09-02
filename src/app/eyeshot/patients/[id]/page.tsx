'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  MapPin, 
  Shield,
  Syringe,
  Eye,
  FileText,
  Plus,
  Edit,
  TrendingUp,
  Activity
} from 'lucide-react';
import { EMRGenerator } from '@/components/eyeshot/documents/emr-generator';
import { BilateralTimeline } from '@/components/eyeshot/timeline/bilateral-timeline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';
import { InjectionHistory } from '@/components/eyeshot/injections/injection-history';
import { InjectionForm } from '@/components/eyeshot/injections/injection-form';
import { toast } from 'sonner';

export default function EyeShotPatientDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const patientId = params.id as string;
  
  const [patient, setPatient] = useState<EyeShotPatient | null>(null);
  const [injections, setInjections] = useState<EyeShotInjection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInjectionForm, setShowInjectionForm] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');

  // Save current user ID to localStorage when user is available
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem('eyeshot_current_user', user.id);
    }
  }, [user]);

  useEffect(() => {
    loadPatientData();
  }, [patientId]);

  const loadPatientData = () => {
    setLoading(true);
    try {
      const patientData = patientStorage.getById(patientId);
      if (!patientData) {
        toast.error('환자 정보를 찾을 수 없습니다.');
        router.push('/eyeshot/patients');
        return;
      }
      setPatient(patientData);
      
      const injectionData = injectionStorage.getByPatient(patientId);
      setInjections(injectionData);
    } catch {
      toast.error('데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!patient) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push('/eyeshot/patients')}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {patient.name}
                  </h1>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span>차트번호: {patient.chart_number}</span>
                    <span>•</span>
                    <span>{patient.gender === 'M' ? '남성' : '여성'}</span>
                    <span>•</span>
                    <span>{calculateAge(patient.birth_date)}세</span>
                    {patient.is_protected && (
                      <>
                        <span>•</span>
                        <Badge variant="secondary">
                          <Shield className="h-3 w-3 mr-1" />
                          보호환자
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => console.log('정보 수정 기능 준비중')}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  정보 수정
                </Button>
                <Button
                  onClick={() => setShowInjectionForm(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  주사 기록
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="overview">
              <Activity className="h-4 w-4 mr-2" />
              개요
            </TabsTrigger>
            <TabsTrigger value="history">
              <Syringe className="h-4 w-4 mr-2" />
              주사 기록
            </TabsTrigger>
            <TabsTrigger value="timeline">
              <Eye className="h-4 w-4 mr-2" />
              타임라인
            </TabsTrigger>
            <TabsTrigger value="documents">
              <FileText className="h-4 w-4 mr-2" />
              서류
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    환자 정보
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">생년월일</p>
                    <p className="font-medium">
                      {new Date(patient.birth_date).toLocaleDateString('ko-KR')}
                    </p>
                  </div>
                  {patient.phone && (
                    <div>
                      <p className="text-sm text-gray-500">연락처</p>
                      <p className="font-medium flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {patient.phone}
                      </p>
                    </div>
                  )}
                  {patient.address && (
                    <div>
                      <p className="text-sm text-gray-500">주소</p>
                      <p className="font-medium flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {patient.address}
                      </p>
                    </div>
                  )}
                  {patient.notes && (
                    <div>
                      <p className="text-sm text-gray-500">메모</p>
                      <p className="font-medium">{patient.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    치료 통계
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">총 주사 횟수</p>
                    <p className="text-2xl font-bold">{injections.length}회</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">우안(OD)</p>
                      <p className="font-semibold text-red-600">
                        {injections.filter(i => i.eye === 'OD').length}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">좌안(OS)</p>
                      <p className="font-semibold text-green-600">
                        {injections.filter(i => i.eye === 'OS').length}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">양안(OU)</p>
                      <p className="font-semibold text-blue-600">
                        {injections.filter(i => i.eye === 'OU').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Syringe className="h-5 w-5" />
                    주사 기록
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {injections.length > 0 ? (
                    <p className="text-sm text-gray-500">총 {injections.length}회 시행</p>
                  ) : (
                    <p className="text-sm text-gray-500">주사 기록이 없습니다</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <InjectionHistory
              injections={injections}
              onEdit={(injection) => {
                console.log('Edit injection:', injection);
              }}
              onDelete={(injection) => console.log('Delete injection:', injection)}
            />
          </TabsContent>

          <TabsContent value="timeline">
            <BilateralTimeline 
              patient={patient} 
              onInjectionClick={(injection) => {
                console.log('Timeline injection clicked:', injection);
              }}
              onInjectionEdit={(injection) => {
                console.log('Edit injection:', injection);
                // TODO: Open edit modal
              }}
              onInjectionDelete={(injection) => {
                console.log('Delete injection:', injection);
                // TODO: Confirm and delete
              }}
            />
          </TabsContent>

          <TabsContent value="documents">
            <EMRGenerator patient={patient} injections={injections} />
          </TabsContent>
        </Tabs>
      </div>

      {/* 주사 기록 폼 모달 */}
      {patient && (
        <InjectionForm
          patient={patient}
          open={showInjectionForm}
          onOpenChange={setShowInjectionForm}
          onSubmit={() => {
            // 주사 기록 추가 후 데이터 새로고침
            loadPatientData();
          }}
        />
      )}
    </div>
  );
}
