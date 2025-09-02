'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft,
  Search,
  Filter,
  Download,
  Plus,
  Settings,
  Calendar,
  Eye,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TimelineChart } from '@/components/eyeshot/timeline/timeline-chart';
import { InjectionScheduler } from '@/components/eyeshot/timeline/injection-scheduler';
import { TreatmentProgressBar } from '@/components/eyeshot/timeline/treatment-progress-bar';
import { InsuranceTracker } from '@/components/eyeshot/timeline/insurance-tracker';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

export default function EyeShotTimelinePage() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('timeline');
  const [loading, setLoading] = useState(true);

  // Mock user ID - in production, get from auth context
  const userId = 'user123';

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = () => {
    setLoading(true);
    try {
      const allPatients = patientStorage.getAll(userId);
      
      // Filter patients with injections
      const patientsWithInjections = allPatients.filter(patient => {
        const injections = injectionStorage.getInjectionsByPatient(patient.id);
        return injections.length > 0;
      });

      setPatients(patientsWithInjections);
      
      // Auto-select first patient if available
      if (patientsWithInjections.length > 0 && !selectedPatient) {
        setSelectedPatient(patientsWithInjections[0]);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setSelectedPatient(patient);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query) {
      loadPatients();
      return;
    }

    const filtered = patients.filter(patient => 
      patient.name.toLowerCase().includes(query.toLowerCase()) ||
      patient.chartNumber.includes(query)
    );
    
    setPatients(filtered);
  };

  const handleAddInjection = () => {
    if (selectedPatient) {
      router.push(`/eyeshot/injections?patientId=${selectedPatient.id}`);
    } else {
      router.push('/eyeshot/injections');
    }
  };

  const handleExportTimeline = () => {
    if (!selectedPatient) return;
    
    // Export timeline data
    console.log('Exporting timeline for:', selectedPatient.name);
  };

  const handleDocumentGenerate = (type: string) => {
    if (!selectedPatient) return;
    
    // Navigate to document generation
    router.push(`/eyeshot/documents?patientId=${selectedPatient.id}&type=${type}`);
  };

  const handleInjectionClick = (injection: InjectionRecord) => {
    console.log('Injection clicked:', injection);
    // Could navigate to injection detail or open modal
  };

  const handleScheduleUpdate = (schedules: any[]) => {
    console.log('Schedule updated:', schedules);
    // Could save schedules or notify user
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">타임라인을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push('/eyeshot/dashboard')}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    치료 타임라인
                  </h1>
                  <p className="text-sm text-gray-500">
                    주사 이력 시각화 및 일정 관리
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Button onClick={handleAddInjection}>
                  <Plus className="h-4 w-4 mr-2" />
                  주사 기록
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportTimeline}
                  disabled={!selectedPatient}
                >
                  <Download className="h-4 w-4 mr-2" />
                  내보내기
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Patient selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="환자 검색 (이름 또는 차트번호)"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select
              value={selectedPatient?.id || ''}
              onValueChange={handlePatientSelect}
            >
              <SelectTrigger className="w-64">
                <SelectValue placeholder="환자를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {patients.map(patient => {
                  const injectionCount = injectionStorage.getInjectionsByPatient(patient.id).length;
                  return (
                    <SelectItem key={patient.id} value={patient.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{patient.name} ({patient.chartNumber})</span>
                        <span className="text-xs text-gray-500 ml-2">
                          {injectionCount}회
                        </span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {selectedPatient && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>{selectedPatient.gender === 'M' ? '남' : '여'}</span>
                <span>•</span>
                <span>{new Date().getFullYear() - new Date(selectedPatient.birthDate).getFullYear()}세</span>
                {selectedPatient.isProtected && (
                  <>
                    <span>•</span>
                    <span className="text-amber-600">보호환자</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {!selectedPatient ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Eye className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              환자를 선택하세요
            </h3>
            <p className="text-gray-500">
              타임라인을 확인할 환자를 선택해주세요
            </p>
            {patients.length === 0 && (
              <div className="mt-6">
                <p className="text-sm text-gray-500 mb-4">
                  주사 기록이 있는 환자가 없습니다
                </p>
                <Button onClick={() => router.push('/eyeshot/injections')}>
                  주사 기록 추가
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="timeline">
                <Calendar className="h-4 w-4 mr-2" />
                타임라인
              </TabsTrigger>
              <TabsTrigger value="schedule">
                <Calendar className="h-4 w-4 mr-2" />
                일정 관리
              </TabsTrigger>
              <TabsTrigger value="progress">
                <TrendingUp className="h-4 w-4 mr-2" />
                치료 진행
              </TabsTrigger>
              <TabsTrigger value="insurance">
                <Eye className="h-4 w-4 mr-2" />
                보험 심사
              </TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="space-y-6">
              <TimelineChart
                patient={selectedPatient}
                height={400}
                showControls={true}
                onInjectionClick={handleInjectionClick}
              />
              
              {/* Summary statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">총 주사 횟수</p>
                      <p className="text-2xl font-bold">
                        {injectionStorage.getInjectionsByPatient(selectedPatient.id).length}
                      </p>
                    </div>
                    <Eye className="h-8 w-8 text-gray-300" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">치료 기간</p>
                      <p className="text-2xl font-bold">
                        {(() => {
                          const injections = injectionStorage.getInjectionsByPatient(selectedPatient.id);
                          if (injections.length === 0) return '0';
                          
                          const dates = injections.map(i => new Date(i.date));
                          const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
                          const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
                          const months = Math.round(
                            (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
                          );
                          
                          return `${months}개월`;
                        })()}
                      </p>
                    </div>
                    <Calendar className="h-8 w-8 text-gray-300" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">마지막 주사</p>
                      <p className="text-2xl font-bold">
                        {(() => {
                          const lastInjection = injectionStorage.getLastInjection(selectedPatient.id);
                          if (!lastInjection) return '-';
                          
                          const days = Math.floor(
                            (new Date().getTime() - new Date(lastInjection.date).getTime()) / 
                            (1000 * 60 * 60 * 24)
                          );
                          
                          return `${days}일 전`;
                        })()}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-gray-300" />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="schedule" className="space-y-6">
              <InjectionScheduler
                patient={selectedPatient}
                onScheduleUpdate={handleScheduleUpdate}
              />
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              <TreatmentProgressBar
                patient={selectedPatient}
                showDetails={true}
              />
            </TabsContent>

            <TabsContent value="insurance" className="space-y-6">
              <InsuranceTracker
                patient={selectedPatient}
                showAlerts={true}
                onDocumentGenerate={handleDocumentGenerate}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}