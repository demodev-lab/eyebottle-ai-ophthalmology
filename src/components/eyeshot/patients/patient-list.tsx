'use client';

import { useState } from 'react';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { PatientCard } from './patient-card';
import { LoadingSpinner, ErrorMessage } from '@/components/eyeshot/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, UserPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PatientListProps {
  patients: EyeShotPatient[];
  isLoading?: boolean;
  error?: string | null;
  onPatientClick?: (patient: EyeShotPatient) => void;
  onEditClick?: (patient: EyeShotPatient) => void;
  onDeleteClick?: (patient: EyeShotPatient) => void;
  onAddClick?: () => void;
  viewMode?: 'grid' | 'list';
}

export function PatientList({
  patients,
  isLoading = false,
  error = null,
  onPatientClick,
  onEditClick,
  onDeleteClick,
  onAddClick,
  viewMode = 'grid'
}: PatientListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'recent'>('recent');
  const [filterGender, setFilterGender] = useState<'all' | 'M' | 'F'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = viewMode === 'grid' ? 12 : 10;

  // 필터링 및 검색
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = searchQuery === '' || 
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.chart_number?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGender = filterGender === 'all' || patient.gender === filterGender;
    
    return matchesSearch && matchesGender;
  });

  // 정렬
  const sortedPatients = [...filteredPatients].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'date':
        return new Date(a.birth_date).getTime() - new Date(b.birth_date).getTime();
      case 'recent':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  // 페이지네이션
  const totalPages = Math.ceil(sortedPatients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPatients = sortedPatients.slice(startIndex, endIndex);

  // 통계
  const stats = {
    total: patients.length,
    male: patients.filter(p => p.gender === 'M').length,
    female: patients.filter(p => p.gender === 'F').length,
    protected: patients.filter(p => p.is_protected).length
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" message="환자 목록을 불러오는 중..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage
        type="error"
        title="환자 목록 로딩 실패"
        message={error}
        action={{
          label: '다시 시도',
          onClick: () => window.location.reload()
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 상단 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <p className="text-sm text-slate-600">전체 환자</p>
          <p className="text-2xl font-bold text-slate-900">{stats.total}명</p>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <p className="text-sm text-blue-600">남성</p>
          <p className="text-2xl font-bold text-blue-900">{stats.male}명</p>
        </div>
        <div className="bg-pink-50 rounded-lg border border-pink-200 p-4">
          <p className="text-sm text-pink-600">여성</p>
          <p className="text-2xl font-bold text-pink-900">{stats.female}명</p>
        </div>
        <div className="bg-amber-50 rounded-lg border border-amber-200 p-4">
          <p className="text-sm text-amber-600">보호환자</p>
          <p className="text-2xl font-bold text-amber-900">{stats.protected}명</p>
        </div>
      </div>

      {/* 검색 및 필터 */}
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* 검색 */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="환자명 또는 차트번호로 검색..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
          </div>

          {/* 필터 및 정렬 */}
          <div className="flex gap-2">
            <Select value={filterGender} onValueChange={(value: any) => {
              setFilterGender(value);
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-32">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="성별" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="M">남성</SelectItem>
                <SelectItem value="F">여성</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="정렬" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">최근 등록순</SelectItem>
                <SelectItem value="name">이름순</SelectItem>
                <SelectItem value="date">나이순</SelectItem>
              </SelectContent>
            </Select>

            {onAddClick && (
              <Button 
                onClick={onAddClick}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                새 환자
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 환자 목록 */}
      {paginatedPatients.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12">
          <div className="text-center">
            <UserPlus className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {searchQuery ? '검색 결과가 없습니다' : '등록된 환자가 없습니다'}
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              {searchQuery 
                ? '다른 검색어를 시도해보세요.'
                : '새 환자를 등록하여 주사 기록 관리를 시작하세요.'}
            </p>
            {!searchQuery && onAddClick && (
              <Button 
                onClick={onAddClick}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                첫 환자 등록하기
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className={cn(
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-3'
          )}>
            {paginatedPatients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={() => onPatientClick?.(patient)}
                onEdit={() => onEditClick?.(patient)}
                onDelete={() => onDeleteClick?.(patient)}
                viewMode={viewMode}
              />
            ))}
          </div>

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                총 {filteredPatients.length}명 중 {startIndex + 1}-{Math.min(endIndex, filteredPatients.length)}명 표시
              </p>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'w-8 h-8 p-0',
                          currentPage === pageNum && 'bg-emerald-600 hover:bg-emerald-700'
                        )}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}