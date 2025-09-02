'use client';

import React, { useState } from 'react';
import { 
  PatientForm, 
  PatientList, 
  PatientSearch,
  SearchFilters 
} from '@/components/eyeshot/patients';
import { 
  DeleteConfirmDialog, 
  StatCard,
  PatientCountCard,
  ErrorMessage 
} from '@/components/eyeshot/common';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EyeShotPatient } from '@/types/eyeshot-database';
import * as patientStorage from '@/lib/eyeshot/patient-storage';
import { useUser } from '@clerk/nextjs';
import { Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function TestComponentsPage() {
  const { user } = useUser();
  const [patients, setPatients] = useState<EyeShotPatient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<EyeShotPatient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<EyeShotPatient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<EyeShotPatient | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // 환자 목록 로드
  React.useEffect(() => {
    loadPatients();
  }, [user]);

  const loadPatients = async () => {
    if (!user?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = patientStorage.getAll(user.id);
      setPatients(data);
      setFilteredPatients(data);
    } catch (err) {
      setError('환자 목록을 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // 환자 추가/수정
  const handleSubmit = async (data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user?.id) return;

    try {
      if (editingPatient) {
        // 수정
        patientStorage.updatePatient(editingPatient.id, data);
        toast.success('환자 정보가 수정되었습니다.');
      } else {
        // 추가
        patientStorage.createPatient({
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
      patientStorage.deletePatient(deletingPatient.id);
      toast.success('환자가 삭제되었습니다.');
      loadPatients();
      setDeletingPatient(null);
    } catch (err) {
      toast.error('삭제에 실패했습니다.');
    }
  };

  // 검색 및 필터
  const handleSearch = (filters: SearchFilters) => {
    let result = [...patients];

    // 검색어 필터
    if (filters.query) {
      const query = filters.query.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.chart_number?.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query)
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
    if (filters.isProtected !== null) {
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* 헤더 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-emerald-700">
            EyeShot 컴포넌트 테스트 - 환자 관리
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-slate-600">
              환자 관리 컴포넌트들의 통합 테스트 페이지입니다.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={loadPatients}
                disabled={isLoading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                새로고침
              </Button>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                새 환자 등록
              </Button>
            </div>
          </div>

          {/* 뷰 모드 전환 */}
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              그리드 뷰
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              리스트 뷰
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <PatientCountCard 
          count={patients.length} 
          trend={{ value: 12, direction: 'up', label: '이번달' }}
        />
        <StatCard
          title="남성 환자"
          value={patients.filter(p => p.gender === 'M').length}
          color="blue"
          description="전체 환자 중"
        />
        <StatCard
          title="여성 환자"
          value={patients.filter(p => p.gender === 'F').length}
          color="purple"
          description="전체 환자 중"
        />
        <StatCard
          title="보호 환자"
          value={patients.filter(p => p.is_protected).length}
          color="amber"
          description="의료급여 대상"
        />
      </div>

      {/* 검색 바 */}
      <Card>
        <CardContent className="pt-6">
          <PatientSearch
            onSearch={handleSearch}
            totalCount={patients.length}
            filteredCount={filteredPatients.length}
            showAdvancedFilters={true}
          />
        </CardContent>
      </Card>

      {/* 에러 메시지 */}
      {error && (
        <ErrorMessage
          type="error"
          title="오류 발생"
          message={error}
          dismissible
          onDismiss={() => setError(null)}
        />
      )}

      {/* 환자 목록 */}
      <PatientList
        patients={filteredPatients}
        isLoading={isLoading}
        error={error}
        viewMode={viewMode}
        onPatientClick={(patient) => {
          toast.info(`${patient.name} 환자 상세 페이지로 이동`);
        }}
        onEditClick={(patient) => {
          setEditingPatient(patient);
          setShowForm(true);
        }}
        onDeleteClick={(patient) => {
          setDeletingPatient(patient);
        }}
        onAddClick={() => setShowForm(true)}
      />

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