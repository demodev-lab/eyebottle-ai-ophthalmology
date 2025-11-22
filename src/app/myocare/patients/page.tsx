'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
  getMyopiaRecords,
  getMyopiaThresholdSettings
} from '@/lib/supabase-storage';
import {
  getMyopiaPatients,
  createPatient,
  updatePatient,
  deletePatient
} from '@/lib/supabase/patient-service';
import type { Patient } from '@/types/database';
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
import { Search, UserPlus, Users, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PatientFormModal } from '@/components/myocare/patients/patient-form-modal';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth, useUser } from '@clerk/nextjs';
import { ensureUserAndGetId } from '@/lib/auth/clerk-supabase-helper';

import { PatientWithStats } from '@/types/database';

export default function PatientsPage() {
  const router = useRouter();
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const { user: clerkUser } = useUser();
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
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
      const lowerTerm = searchTerm.toLowerCase();
      const filtered = patients.filter(p => 
        (p.patient_name || p.name)?.toLowerCase().includes(lowerTerm) ||
        p.chart_number?.toLowerCase().includes(lowerTerm)
      );
      setFilteredPatients(filtered);
    }
    console.log('[PatientsPage] Filtered patients updated');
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
      
      // Load patients with myopia context - only patients with myopia records
      const loadedPatients = await getMyopiaPatients();
      console.log(`Loaded ${loadedPatients.length} patients with myopia records`);
      
      // Load additional stats for each patient
      const patientsWithStats = await Promise.all(
        loadedPatients.map(async (patient: any) => {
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
              myopia_exam_count: patient.myopia_exam_count || visits.length,
              general_exam_count: patient.general_exam_count || 0,
            };

            // Align risk calculation with chart page (latest 2 visits, same helper)
            if (sortedVisits.length >= 2) {
              const recentVisits = sortedVisits.slice(0, 2).reverse();
              const progressionData = calculateProgressionRateSupabase(
                recentVisits,
                settings || {} as Tables<'myopia_threshold_settings'>
              );

              if (progressionData) {
                stats.progressionRate =
                  progressionData.al_od ??
                  progressionData.al_os ??
                  progressionData.se_od ??
                  progressionData.se_os ??
                  0;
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

  // Clerk 사용자가 변경될 때 Supabase user ID 동기화
  useEffect(() => {
    const syncSupabaseUser = async () => {
      if (clerkUser && isSignedIn) {
        console.log('[PatientsPage] Syncing Supabase user with Clerk user');
        const userId = await ensureUserAndGetId(clerkUser);
        setSupabaseUserId(userId);
        console.log('[PatientsPage] Supabase user ID:', userId);
      } else {
        setSupabaseUserId(null);
      }
    };
    
    syncSupabaseUser();
  }, [clerkUser, isSignedIn]);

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
      } catch (error: any) {
        console.error('Error deleting patient:', error);
        
        // 사용자 친화적인 에러 메시지 표시
        const errorMessage = error.message || '환자 삭제 중 오류가 발생했습니다.';
        toast.error(errorMessage);
        alert(errorMessage);
      }
    }
    console.groupEnd();
  };

  const handleNewPatient = async (patientData: Omit<Tables<'patients'>, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    console.group('[PatientsPage] Creating new patient');
    
    if (!supabaseUserId) {
      console.error('No Supabase user ID available');
      toast.error('사용자 인증 정보를 확인할 수 없습니다. 다시 로그인해주세요.');
      console.groupEnd();
      return;
    }
    
    try {
      await createPatient({
        patient_name: patientData.patient_name,
        birth_date: patientData.birth_date,
        gender: patientData.gender as 'M' | 'F',
        chart_number: patientData.chart_number || undefined,
        phone: patientData.phone || undefined,
        memo: patientData.memo || undefined,
        context: 'myopia',  // MyoCare 환자는 항상 'myopia' 컨텍스트
      }, supabaseUserId);
      console.log('Patient created successfully with myopia context');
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

    if (!supabaseUserId) {
      console.error('No Supabase user ID available');
      toast.error('사용자 인증 정보를 확인할 수 없습니다. 다시 로그인해주세요.');
      console.groupEnd();
      return;
    }

    // Convert null to undefined for fields that don't accept null
    const sanitizedUpdates: Partial<Patient> = {
      ...updates,
      chart_number: updates.chart_number === null ? undefined : updates.chart_number,
      gender: updates.gender as 'M' | 'F' | undefined,
    };

    try {
      await updatePatient(patientId, sanitizedUpdates, supabaseUserId);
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


  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* 고정된 헤더 영역 */}
      <div className="bg-white border-b border-slate-200 flex-shrink-0">
        {/* 통합된 헤더 섹션 */}
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center gap-6">
            {/* 왼쪽: 타이틀 영역 */}
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">환자 관리</h1>
                <p className="text-sm text-slate-600 font-medium">MyoCare 환자 데이터베이스</p>
              </div>
            </div>

            {/* 중앙: 검색바 */}
            <div className="flex-1 max-w-4xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="환자 이름 또는 차트 번호로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-10 text-base bg-gray-50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all w-full"
                />
              </div>
            </div>

            {/* 오른쪽: 정보 및 버튼 */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="text-right">
                <div className="text-sm text-slate-600">
                  총 <span className="font-semibold text-slate-900">{patients.length}</span>명
                </div>
                <div className="text-xs text-slate-500">
                  {new Date().toLocaleDateString('ko-KR')}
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
          </div>
        </div>
      </div>

      {/* 컨텐츠 영역 - flex-1로 남은 공간 모두 사용 */}
      <div className="flex-1 bg-slate-50 overflow-hidden">
        <div className="container mx-auto px-4 py-3 h-full">
          {/* 환자 목록 테이블 - 높이 100% */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-md flex flex-col h-full">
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
                <>
                  {/* 헤더 전용 테이블 (고정) */}
                  <div className="border-b-2 border-slate-200 pr-4">
                    <Table className="min-w-[920px]">
                      <TableHeader>
                        <TableRow className="bg-slate-100 hover:bg-slate-100">
                          <TableHead className="bg-slate-100 w-[150px] font-bold text-sm p-4">이름</TableHead>
                          <TableHead className="bg-slate-100 w-[120px] font-bold text-sm p-4">생년월일</TableHead>
                          <TableHead className="bg-slate-100 w-[120px] font-bold text-sm p-4">차트번호</TableHead>
                          <TableHead className="bg-slate-100 w-[120px] font-bold text-sm p-4">최근 방문</TableHead>
                          <TableHead className="bg-slate-100 w-[100px] font-bold text-sm p-4">위험도</TableHead>
                          <TableHead className="bg-slate-100 w-[100px] text-center font-bold text-sm p-4">검사 입력</TableHead>
                          <TableHead className="bg-slate-100 w-[100px] text-center font-bold text-sm p-4">차트 보기</TableHead>
                          <TableHead className="bg-slate-100 w-[100px] text-center font-bold text-sm p-4">관리</TableHead>
                        </TableRow>
                      </TableHeader>
                    </Table>
                  </div>

                  {/* 스크롤 가능한 바디 - 남은 공간 자동 채우기 */}
                  <div className="flex-1 overflow-y-auto">
                    <Table className="min-w-[920px]">
                      <TableBody>
                    {filteredPatients.map((patient) => (
                      <TableRow key={patient.id} className="hover:bg-blue-50 transition-colors">
                        <TableCell className="w-[150px] font-medium p-4">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-slate-900">{patient.name || patient.patient_name}</span>
                            <div className="flex gap-1">
                              {(patient.myopia_exam_count ?? 0) > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                  🔬 {patient.myopia_exam_count}
                                </span>
                              )}
                              {(patient.general_exam_count ?? 0) > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                  📋 {patient.general_exam_count}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="w-[120px] p-4">
                          <div className="space-y-1">
                            <div className="text-sm font-medium">{new Date(patient.birth_date).toLocaleDateString('ko-KR')}</div>
                            <div className="text-xs text-slate-500">
                              {calculateAge(patient.birth_date)}세
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="w-[120px] p-4">
                          <span className="text-sm font-medium text-slate-700">
                            {patient.chart_number || '#' + patient.id.slice(0, 6)}
                          </span>
                        </TableCell>
                        <TableCell className="w-[120px] p-4">
                          {patient.lastVisitDate ? (
                            <div className="space-y-1">
                              <div className="text-sm font-medium">
                                {new Date(patient.lastVisitDate).toLocaleDateString('ko-KR')}
                              </div>
                              {patient.daysSinceVisit && patient.daysSinceVisit <= 7 ? (
                                <div className="text-xs text-emerald-600 font-medium">
                                  {patient.daysSinceVisit}일 전
                                </div>
                              ) : patient.daysSinceVisit && patient.daysSinceVisit <= 30 ? (
                                <div className="text-xs text-blue-600">
                                  {patient.daysSinceVisit}일 전
                                </div>
                              ) : patient.daysSinceVisit ? (
                                <div className="text-xs text-slate-500">
                                  {patient.daysSinceVisit}일 전
                                </div>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="w-[100px] p-4">
                          <div className="flex items-center gap-2">
                            {patient.riskLevel ? (
                              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border ${
                                patient.riskLevel === RiskLevel.RED 
                                  ? 'bg-red-50 text-red-900 border-red-200' 
                                  : patient.riskLevel === RiskLevel.YELLOW 
                                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              }`}>
                                {getRiskText(patient.riskLevel)}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-sm">기록 없음</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="w-[100px] text-center p-4">
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all px-3 py-1 font-medium text-xs"
                            onClick={() => router.push(`/myocare/patients/${patient.id}/visits/new`)}
                          >
                            검사 입력
                          </Button>
                        </TableCell>
                        <TableCell className="w-[100px] text-center p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-slate-300 hover:bg-blue-50 hover:border-blue-400 transition-all px-3 py-1 font-medium text-xs"
                            onClick={() => router.push(`/myocare/patients/${patient.id}/chart`)}
                          >
                            차트 보기
                          </Button>
                        </TableCell>
                        <TableCell className="w-[100px] text-center p-4">
                          <div className="flex justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-2 h-8 w-8 hover:bg-blue-50"
                              onClick={() => setEditingPatient(patient as unknown as Tables<'patients'>)}
                            >
                              <Edit2 className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-2 h-8 w-8 hover:bg-red-50"
                              onClick={() => handleDeletePatient(patient.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <PatientFormModal
        isOpen={showNewPatientModal}
        onClose={() => setShowNewPatientModal(false)}
        mode="create"
        onSave={handleNewPatient}
      />

      {editingPatient && (
        <PatientFormModal
          isOpen={!!editingPatient}
          onClose={() => setEditingPatient(null)}
          mode="edit"
          patient={editingPatient}
          onSave={(updates) => handleEditPatient(editingPatient.id, updates)}
        />
      )}
    </div>
  );
}
