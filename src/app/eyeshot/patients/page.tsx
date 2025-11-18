'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PatientForm, 
  PatientList, 
  PatientSearch
} from '@/components/eyeshot/patients';
import { 
  DeleteConfirmDialog,
  ErrorMessage 
} from '@/components/eyeshot/common';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Users, UserPlus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function EyeShotPatientsPage() {
  const { user } = useUser();
  const router = useRouter();
  const [patients, setPatients] = useState<EyeShotPatient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<EyeShotPatient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<EyeShotPatient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<EyeShotPatient | null>(null);
  const [viewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Ref to avoid stale closure in handleSearch
  const patientsRef = useRef<EyeShotPatient[]>([]);

  // 환자 목록 로드
  const loadPatients = () => {
    if (!user?.id) {
      setError('로그인이 필요합니다.');
      return;
    }
    
    // 현재 사용자 ID를 localStorage에 저장
    localStorage.setItem('eyeshot_current_user', user.id);
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = patientStorage.getAll(user.id);
      patientsRef.current = data;
      setPatients(data);
      setFilteredPatients(data);
    } catch (err) {
      setError('환자 목록을 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadPatients();
    }
  }, [user?.id]);
  
  // 페이지 포커스 또는 visibility 변경 시 데이터 재로드
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user?.id) {
        loadPatients();
      }
    };
    
    const handleFocus = () => {
      if (user?.id) {
        loadPatients();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user?.id]);

  // 환자 추가/수정
  const handleSubmit = async (data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user?.id) return;

    try {
      if (editingPatient) {
        // 수정
        const updated = patientStorage.update(editingPatient.id, data);
        if (updated) {
          toast.success('환자 정보가 수정되었습니다.');
        } else {
          throw new Error('환자 정보 수정에 실패했습니다.');
        }
      } else {
        // 추가
        patientStorage.create({
          ...data,
          user_id: user.id
        });
        toast.success('새 환자가 등록되었습니다.');
      }
      
      loadPatients();
      setShowForm(false);
      setEditingPatient(null);
    } catch (err) {
      toast.error('저장에 실패했습니다.');
      throw err;
    }
  };

  // 환자 삭제
  const handleDelete = async () => {
    if (!deletingPatient) return;

    try {
      const success = patientStorage.delete(deletingPatient.id);
      if (success) {
        toast.success('환자가 삭제되었습니다.');
        loadPatients();
      } else {
        toast.error('환자 삭제에 실패했습니다.');
      }
      setDeletingPatient(null);
    } catch (_err) {
      toast.error('삭제에 실패했습니다.');
    }
  };

  // 검색 필터링
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPatients(patients);
    } else {
      const query = searchTerm.toLowerCase();
      const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.chart_number?.toLowerCase().includes(query)
      );
      setFilteredPatients(filtered);
    }
  }, [searchTerm, patients]);

  // 기존 handleSearch 함수는 PatientSearch 컴포넌트와의 호환성을 위해 유지
  const handleSearch = (filters: {
    query?: string;
    gender?: string;
    ageRange?: 'all' | 'child' | 'adult' | 'senior';
    isProtected?: boolean | null;
    sortBy?: 'name' | 'age' | 'date' | 'recent';
  }) => {
    let result = [...patientsRef.current];

    // 검색어 필터
    if (filters.query) {
      const query = filters.query.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.chart_number?.toLowerCase().includes(query)
      );
    }

    // 성별 필터
    if (filters.gender && filters.gender !== 'all') {
      result = result.filter(p => p.gender === filters.gender);
    }

    // 연령대 필터
    if (filters.ageRange && filters.ageRange !== 'all') {
      result = result.filter(p => {
        const age = calculateAge(p.birth_date);
        switch (filters.ageRange) {
          case 'child': return age <= 18;
          case 'adult': return age > 18 && age < 65;
          case 'senior': return age >= 65;
          default: return true;
        }
      });
    }

    // 보호환자 필터
    if (filters.isProtected !== null && filters.isProtected !== undefined) {
      result = result.filter(p => p.is_protected === filters.isProtected);
    }

    // 정렬
    if (filters.sortBy) {
      result.sort((a, b) => {
        switch (filters.sortBy) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'age':
            return calculateAge(a.birth_date) - calculateAge(b.birth_date);
          case 'date':
            return new Date(a.birth_date).getTime() - new Date(b.birth_date).getTime();
          case 'recent':
          default:
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
    }

    setFilteredPatients(result);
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

  // 환자 상세 페이지로 이동
  const handlePatientClick = (patient: EyeShotPatient) => {
    router.push(`/eyeshot/patients/${patient.id}`);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
      {/* 고정된 헤더 영역 */}
      <div className="bg-white border-b border-slate-200">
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
                <p className="text-sm text-slate-600 font-medium">EyeShot 환자 데이터베이스</p>
              </div>
            </div>

            {/* 중앙: 검색바 */}
            <div className="flex-1 max-w-4xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="환자 이름, 차트 번호 또는 전화번호로 검색..."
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
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                환자 추가
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 컨텐츠 영역 */}
      <div className="flex-1 bg-slate-50 overflow-hidden">
        <div className="container mx-auto px-4 py-3 h-full">
          {/* 에러 메시지 */}
          {error && !user && (
            <ErrorMessage
              type="error"
              title="로그인 필요"
              message={error}
            />
          )}

          {/* 환자 목록 */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-md h-full">
            <PatientList
              patients={filteredPatients}
              isLoading={isLoading}
              error={error}
              viewMode={viewMode}
              onPatientClick={handlePatientClick}
              onEditClick={(patient) => {
                setEditingPatient(patient);
                setShowForm(true);
              }}
              onDeleteClick={(patient) => {
                setDeletingPatient(patient);
              }}
            />
          </div>
        </div>
      </div>

      {/* 환자 등록/수정 폼 */}
      <PatientForm
        open={showForm}
        onOpenChange={(open) => {
          setShowForm(open);
          if (!open) setEditingPatient(null);
        }}
        patient={editingPatient}
        onSubmit={handleSubmit}
        mode={editingPatient ? 'edit' : 'create'}
      />

      {/* 삭제 확인 다이얼로그 */}
      <DeleteConfirmDialog
        open={!!deletingPatient}
        onOpenChange={(open) => !open && setDeletingPatient(null)}
        itemName={deletingPatient?.name || ''}
        onConfirm={handleDelete}
      />
    </div>
  );
}