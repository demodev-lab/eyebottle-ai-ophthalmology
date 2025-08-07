'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  getPatients,
  savePatient,
  updatePatient,
  deletePatient,
  getMyopiaRecords,
  getMyopiaThresholdSettings
} from '@/lib/supabase-storage';
import { 
  calculateProgressionRateSupabase,
  calculateAge,
  daysSinceLastVisit,
  getRiskText
} from '@/lib/calculations';
import { 
  // TREATMENT_METHOD_LABELS,
  RiskLevel
} from '@/types/database';
import type { Tables } from '@/types/supabase';
import { Search, UserPlus, Users, Edit2, Trash2, Activity, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { NewPatientModal } from '@/components/myocare/patients/new-patient-modal-supabase';
import { EditPatientModal } from '@/components/myocare/patients/edit-patient-modal-supabase';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth } from '@clerk/nextjs';

// Type for patient with additional computed fields
type PatientWithStats = Tables<'patients'> & {
  lastVisitDate?: string;
  visitCount?: number;
  riskLevel?: RiskLevel;
  progressionRate?: number;
  daysSinceVisit?: number;
};

export default function PatientsPage() {
  const router = useRouter();
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const [patients, setPatients] = useState<PatientWithStats[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<PatientWithStats[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Tables<'patients'> | null>(null);
  const [_thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);

  const filterPatients = useCallback(() => {
    console.group('[PatientsPage] Filtering patients');
    console.log('Search term:', searchTerm);
    
    if (!searchTerm.trim()) {
      setFilteredPatients(patients);
    } else {
      const filtered = patients.filter(patient => 
        patient.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.chart_number?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPatients(filtered);
    }
    console.log(`Filtered patients count`);
    console.groupEnd();
  }, [patients, searchTerm]);

  useEffect(() => {
    filterPatients();
  }, [filterPatients]);

  const loadPatients = useCallback(async () => {
    console.group('[PatientsPage] Loading patients');
    
    if (authLoading || !isSignedIn || !supabase) {
      console.log('Auth not ready or no user');
      console.groupEnd();
      return;
    }

    try {
      setLoading(true);
      
      // Load threshold settings
      const settings = await getMyopiaThresholdSettings();
      setThresholdSettings(settings);
      
      // Load patients
      const loadedPatients = await getPatients();
      console.log(`Loaded ${loadedPatients.length} patients`);
      
      // Load additional stats for each patient
      const patientsWithStats = await Promise.all(
        loadedPatients.map(async (patient) => {
          try {
            const visits = await getMyopiaRecords(patient.id);
            const sortedVisits = visits.sort((a, b) => 
              new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
            );
            
            const lastVisit = sortedVisits[0];
            const stats: PatientWithStats = {
              ...patient,
              visitCount: visits.length,
              lastVisitDate: lastVisit?.exam_date,
              daysSinceVisit: lastVisit ? daysSinceLastVisit(lastVisit.exam_date) : undefined,
            };

            // Calculate progression rate if we have enough visits
            if (sortedVisits.length >= 2 && settings) {
              // Use the most recent 2 visits for progression calculation
              const recentVisits = sortedVisits.slice(0, 2).reverse(); // Get last 2 visits in chronological order
              const progressionData = calculateProgressionRateSupabase(
                recentVisits,
                settings
              );
              
              if (progressionData) {
                // Use AL progression instead of SE for risk assessment
                stats.progressionRate = progressionData.al_od || 
                                      progressionData.al_os || 0;
                stats.riskLevel = progressionData.riskLevel;
              }
            }

            return stats;
          } catch (error) {
            console.error(`Error loading stats for patient ${patient.id}:`, error);
            return patient as PatientWithStats;
          }
        })
      );

      setPatients(patientsWithStats);
      setFilteredPatients(patientsWithStats);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, [authLoading, isSignedIn, supabase]);

  useEffect(() => {
    loadPatients();
  }, [isSignedIn, authLoading, loadPatients]);

  const handleDeletePatient = async (patientId: string) => {
    console.group('[PatientsPage] Deleting patient');
    console.log('Patient ID:', patientId);
    
    if (confirm('정말로 이 환자를 삭제하시겠습니까? 모든 검사 기록도 함께 삭제됩니다.')) {
      try {
        await deletePatient(patientId);
        console.log('Patient deleted successfully');
        toast.success('환자 정보가 삭제되었습니다.');
        await loadPatients();
      } catch (error) {
        console.error('Error deleting patient:', error);
        toast.error('환자 삭제 중 오류가 발생했습니다.');
        alert('환자 삭제 중 오류가 발생했습니다.');
      }
    }
    console.groupEnd();
  };

  const handleNewPatient = async (patientData: Omit<Tables<'patients'>, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    console.group('[PatientsPage] Creating new patient');
    
    try {
      await savePatient({
        patient_name: patientData.patient_name,
        birth_date: patientData.birth_date,
        gender: patientData.gender as 'M' | 'F',
        chart_number: patientData.chart_number || undefined,
        phone: patientData.phone || undefined,
        guardian_name: patientData.guardian_name || undefined,
        guardian_phone: patientData.guardian_phone || undefined,
      });
      console.log('Patient created successfully');
      setShowNewPatientModal(false);
      toast.success('새 환자가 등록되었습니다.');
      await loadPatients();
    } catch (error) {
      console.error('Error creating patient:', error);
      toast.error('환자 등록 중 오류가 발생했습니다.');
      alert('환자 등록 중 오류가 발생했습니다.');
    }
    console.groupEnd();
  };

  const handleEditPatient = async (patientId: string, updates: Partial<Tables<'patients'>>) => {
    console.group('[PatientsPage] Updating patient');
    console.log('Patient ID:', patientId);
    
    try {
      await updatePatient(patientId, updates);
      console.log('Patient updated successfully');
      setEditingPatient(null);
      toast.success('환자 정보가 수정되었습니다.');
      await loadPatients();
    } catch (error) {
      console.error('Error updating patient:', error);
      toast.error('환자 정보 수정 중 오류가 발생했습니다.');
      alert('환자 정보 수정 중 오류가 발생했습니다.');
    }
    console.groupEnd();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">인증 확인 중...</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">로그인이 필요합니다.</div>
      </div>
    );
  }

  // 통계 계산
  const totalPatients = patients.length;
  const activePatients = patients.filter(p => p.daysSinceVisit && p.daysSinceVisit <= 180).length;
  const highRiskPatients = patients.filter(p => p.riskLevel === RiskLevel.RED).length;
  const recentPatients = patients.filter(p => p.daysSinceVisit && p.daysSinceVisit <= 30).length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* 헤더 섹션 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">환자 관리</h1>
              <p className="text-slate-600 font-medium">MyoCare 환자 데이터베이스</p>
            </div>
          </div>
        </div>
        <Button 
          onClick={() => setShowNewPatientModal(true)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          새 환자 등록
        </Button>
      </div>

      {/* 통계 카드 섹션 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">전체 환자</p>
                  <p className="text-xl font-bold text-slate-900">{totalPatients}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-violet-100 rounded-lg">
                  <Activity className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">활성 환자</p>
                  <p className="text-xl font-bold text-violet-600">{activePatients}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">고위험군</p>
                  <p className="text-xl font-bold text-red-600">{highRiskPatients}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">최근 방문</p>
                  <p className="text-xl font-bold text-emerald-600">{recentPatients}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 검색 섹션 */}
      <Card className="bg-white/95 border border-slate-200/60 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="환자 이름 또는 차트 번호로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-50/50 border-slate-200 focus:bg-white transition-colors"
            />
          </div>
        </CardContent>
      </Card>

      {/* 환자 목록 테이블 */}
      <Card className="bg-white/95 border border-slate-200/60 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              환자 목록을 불러오는 중...
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              {searchTerm ? '검색 결과가 없습니다.' : '등록된 환자가 없습니다.'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableHead className="font-semibold">이름</TableHead>
                  <TableHead className="font-semibold">생년월일</TableHead>
                  <TableHead className="font-semibold">차트번호</TableHead>
                  <TableHead className="font-semibold">최근 방문</TableHead>
                  <TableHead className="font-semibold">위험도</TableHead>
                  <TableHead className="text-center font-semibold">검사 입력</TableHead>
                  <TableHead className="text-center font-semibold">차트 보기</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 h-auto"
                          onClick={() => setEditingPatient(patient)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 h-auto text-destructive"
                          onClick={() => handleDeletePatient(patient.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                        <span>{patient.patient_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(patient.birth_date).toLocaleDateString('ko-KR')}
                      <span className="text-muted-foreground ml-1">
                        ({calculateAge(patient.birth_date)}세)
                      </span>
                    </TableCell>
                    <TableCell>
                      {patient.chart_number || '#' + patient.id.slice(0, 6)}
                    </TableCell>
                    <TableCell>
                      {patient.lastVisitDate ? 
                        new Date(patient.lastVisitDate).toLocaleDateString('ko-KR') : 
                        '-'
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {patient.riskLevel ? (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            patient.riskLevel === RiskLevel.RED 
                              ? 'bg-red-100 text-red-800' 
                              : patient.riskLevel === RiskLevel.YELLOW 
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {getRiskText(patient.riskLevel)}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-sm">기록 없음</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-sm hover:shadow transition-all"
                        onClick={() => router.push(`/myocare/patients/${patient.id}/visits/new`)}
                      >
                        검사 입력
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-slate-300 hover:bg-slate-50 hover:border-slate-400 transition-all"
                        onClick={() => router.push(`/myocare/patients/${patient.id}/chart`)}
                      >
                        차트 보기
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {showNewPatientModal && (
        <NewPatientModal
          isOpen={showNewPatientModal}
          onClose={() => setShowNewPatientModal(false)}
          onSave={handleNewPatient}
        />
      )}

      {editingPatient && (
        <EditPatientModal
          isOpen={!!editingPatient}
          onClose={() => setEditingPatient(null)}
          patient={editingPatient}
          onSave={(updates) => handleEditPatient(editingPatient.id, updates)}
        />
      )}
    </div>
  );
}