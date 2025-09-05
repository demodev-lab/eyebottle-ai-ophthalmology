'use client';

import { useState } from 'react';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { LoadingSpinner, ErrorMessage } from '@/components/eyeshot/common';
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
  Search, 
  UserPlus, 
  ChevronLeft, 
  ChevronRight,
  Edit2,
  Trash2,
  Eye,
  Phone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { DRUG_NAMES, DISEASE_NAMES } from '@/lib/eyeshot/constants';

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
}: PatientListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = 15;

  // 필터링 및 검색
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = searchQuery === '' || 
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.chart_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // 정렬 (최근 등록순)
  const sortedPatients = [...filteredPatients].sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  // 페이지네이션
  const totalPages = Math.ceil(sortedPatients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPatients = sortedPatients.slice(startIndex, endIndex);

  // 나이 계산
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

  // 환자별 주사 정보 가져오기
  const getPatientInjectionInfo = (patientId: string) => {
    const injections = injectionStorage.getByPatient(patientId);
    
    // 날짜순 정렬 (최신 순)
    const sortedInjections = [...injections].sort((a, b) => 
      new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime()
    );
    
    // 최근 주사 정보
    const lastInjection = sortedInjections[0];
    
    // 양안 주사 횟수 계산
    const odCount = injections.filter(inj => inj.injection_eye === 'OD' || inj.injection_eye === 'BOTH').length;
    const osCount = injections.filter(inj => inj.injection_eye === 'OS' || inj.injection_eye === 'BOTH').length;
    
    // 경과일 계산 (주+일 단위)
    let daysSinceLastVisit = '-';
    if (lastInjection) {
      const lastDate = new Date(lastInjection.injection_date);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lastDate.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        daysSinceLastVisit = '오늘';
      } else if (diffDays === 1) {
        daysSinceLastVisit = '어제';
      } else if (diffDays < 7) {
        daysSinceLastVisit = `${diffDays}일`;
      } else {
        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;
        if (days > 0) {
          daysSinceLastVisit = `${weeks}주 ${days}일`;
        } else {
          daysSinceLastVisit = `${weeks}주`;
        }
      }
    }
    
    return {
      totalCount: injections.length,
      odCount,
      osCount,
      lastDrug: lastInjection ? DRUG_NAMES[lastInjection.drug_type] : '-',
      lastDisease: lastInjection ? DISEASE_NAMES[lastInjection.disease] : '-',
      lastVisitDate: lastInjection ? new Date(lastInjection.injection_date).toLocaleDateString('ko-KR') : '-',
      daysSinceLastVisit
    };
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
      {/* 검색 및 추가 버튼 */}
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="환자명, 차트번호 또는 연락처로 검색..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
          </div>
          
          {onAddClick && (
            <Button 
              onClick={onAddClick}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              새 환자 등록
            </Button>
          )}
        </div>
        
        <div className="mt-2 text-sm text-slate-600">
          총 {patients.length}명의 환자 중 {filteredPatients.length}명 검색됨
        </div>
      </div>

      {/* 환자 목록 테이블 */}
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
                className="bg-blue-600 hover:bg-blue-700"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                첫 환자 등록하기
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-[80px]">차트번호</TableHead>
                  <TableHead>환자명</TableHead>
                  <TableHead className="w-[60px] text-center">성별</TableHead>
                  <TableHead className="w-[60px] text-center">나이</TableHead>
                  <TableHead className="w-[120px]">연락처</TableHead>
                  <TableHead className="w-[90px] text-center">최근 약물</TableHead>
                  <TableHead className="w-[90px] text-center">최근 질환</TableHead>
                  <TableHead className="w-[80px] text-center">우안(OD)</TableHead>
                  <TableHead className="w-[80px] text-center">좌안(OS)</TableHead>
                  <TableHead className="w-[80px] text-center">총 주사</TableHead>
                  <TableHead className="w-[100px] text-center">마지막 방문</TableHead>
                  <TableHead className="w-[100px] text-center">경과일</TableHead>
                  <TableHead className="w-[60px] text-center">보호</TableHead>
                  <TableHead className="w-[100px] text-center">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedPatients.map((patient) => {
                  const injectionInfo = getPatientInjectionInfo(patient.id);
                  
                  return (
                    <TableRow 
                      key={patient.id}
                      className="hover:bg-slate-50 cursor-pointer"
                      onClick={() => onPatientClick?.(patient)}
                    >
                      <TableCell className="font-medium text-sm">
                        {patient.chart_number || '-'}
                      </TableCell>
                      <TableCell className="font-medium">
                        {patient.name}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium",
                          patient.gender === 'M' 
                            ? "bg-blue-100 text-blue-700" 
                            : "bg-pink-100 text-pink-700"
                        )}>
                          {patient.gender}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {calculateAge(patient.birth_date)}세
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {patient.phone || '-'}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-xs font-medium text-slate-700">
                          {injectionInfo.lastDrug}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-xs font-medium text-slate-700">
                          {injectionInfo.lastDisease}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                          injectionInfo.odCount > 0 
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        )}>
                          {injectionInfo.odCount}회
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                          injectionInfo.osCount > 0 
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        )}>
                          {injectionInfo.osCount}회
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                          injectionInfo.totalCount > 0 
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        )}>
                          {injectionInfo.totalCount}회
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {injectionInfo.lastVisitDate}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "text-xs font-medium",
                          injectionInfo.daysSinceLastVisit === '오늘' && "text-green-600",
                          injectionInfo.daysSinceLastVisit === '어제' && "text-blue-600",
                          injectionInfo.daysSinceLastVisit.match(/^\d+일$/) && "text-slate-600",
                          injectionInfo.daysSinceLastVisit.includes('주') && (() => {
                            const weeks = parseInt(injectionInfo.daysSinceLastVisit.split('주')[0]);
                            if (weeks <= 4) return "text-orange-500";
                            if (weeks <= 12) return "text-orange-600";
                            if (weeks <= 26) return "text-red-500";
                            if (weeks <= 52) return "text-red-600";
                            return "text-red-700";
                          })(),
                        )}>
                          {injectionInfo.daysSinceLastVisit}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {patient.is_protected && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            보호
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onPatientClick?.(patient)}
                            className="h-7 w-7 p-0"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          {onEditClick && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEditClick(patient)}
                              className="h-7 w-7 p-0"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {onDeleteClick && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteClick(patient)}
                              className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
                          currentPage === pageNum && 'bg-blue-600 hover:bg-blue-700'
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