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
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { getDrugName, getDiseaseName, getDrugColorClass } from '@/lib/eyeshot/constants';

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
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = 15;

  // 정렬 (최근 등록순)
  const sortedPatients = [...patients].sort((a, b) => {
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

  // 생년월일 포맷 (YYYY.MM.DD)
  const formatBirthDate = (birthDate: string) => {
    const date = new Date(birthDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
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
    
    // 양안 주사 횟수 계산 (레거시 필드명도 지원)
    const odCount = injections.filter(inj => {
      const eye = inj.injection_eye || inj.eye;
      return eye === 'OD' || eye === 'BOTH';
    }).length;
    const osCount = injections.filter(inj => {
      const eye = inj.injection_eye || inj.eye;
      return eye === 'OS' || eye === 'BOTH';
    }).length;
    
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
    
    // drug_type과 disease 필드 처리 (레거시 데이터 호환)
    let drugName = '-';
    let diseaseName = '-';
    let drugValue = null;
    
    if (lastInjection) {
      // drug_type 처리: 레거시 필드(drug)와 신규 필드(drug_type) 모두 지원
      drugValue = lastInjection.drug_type || lastInjection.drug;
      drugName = getDrugName(drugValue);
      
      // disease 처리: 함수 사용
      diseaseName = getDiseaseName(lastInjection.disease);
    }
    
    return {
      totalCount: injections.length,
      odCount,
      osCount,
      lastDrug: drugName,
      lastDrugValue: drugValue, // 색상 적용을 위해 원본 값도 반환
      lastDisease: diseaseName,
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
      {/* 환자 목록 테이블 */}
      {paginatedPatients.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12">
          <div className="text-center">
            <UserPlus className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {patients.length === 0 ? '등록된 환자가 없습니다' : '표시할 환자가 없습니다'}
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              {patients.length === 0 
                ? '새 환자를 등록하여 주사 기록 관리를 시작하세요.'
                : '다른 검색 조건을 시도해보세요.'}
            </p>
            {patients.length === 0 && onAddClick && (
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
          <div className="bg-white rounded-lg border-0 shadow-lg">
            {/* 고정 헤더 */}
            <div className="border-b-2 border-slate-200 pr-4">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="bg-slate-50 w-[100px] py-4 pl-6 text-sm font-semibold">이름</TableHead>
                  <TableHead className="bg-slate-50 w-[100px] py-4 text-sm font-semibold">나이</TableHead>
                  <TableHead className="bg-slate-50 w-[40px] text-center py-4 text-sm font-semibold">성별</TableHead>
                  <TableHead className="bg-slate-50 w-[90px] py-4 text-sm font-semibold">차트번호</TableHead>
                  <TableHead className="bg-slate-50 w-[120px] text-center py-4 text-sm font-semibold">최근 질환</TableHead>
                  <TableHead className="bg-slate-50 w-[120px] text-center py-4 text-sm font-semibold">최근 약물</TableHead>
                  <TableHead className="bg-slate-50 w-[70px] text-center py-4 text-sm font-semibold">우안(OD)</TableHead>
                  <TableHead className="bg-slate-50 w-[70px] text-center py-4 text-sm font-semibold">좌안(OS)</TableHead>
                  <TableHead className="bg-slate-50 w-[70px] text-center py-4 text-sm font-semibold">총 주사</TableHead>
                  <TableHead className="bg-slate-50 w-[100px] text-center py-4 text-sm font-semibold">마지막 방문</TableHead>
                  <TableHead className="bg-slate-50 w-[80px] text-center py-4 text-sm font-semibold">경과일</TableHead>
                  <TableHead className="bg-slate-50 w-[50px] text-center py-4 text-sm font-semibold">보호</TableHead>
                  <TableHead className="bg-slate-50 w-[100px] text-center py-4 text-sm font-semibold">작업</TableHead>
                </TableRow>
              </TableHeader>
              </Table>
            </div>
            
            {/* 스크롤 가능한 바디 */}
            <div className="overflow-y-auto" style={{maxHeight: 'calc(100vh - 400px)'}}>
              <Table>
                <TableBody>
                {paginatedPatients.map((patient) => {
                  const injectionInfo = getPatientInjectionInfo(patient.id);
                  
                  return (
                    <TableRow 
                      key={patient.id}
                      className="hover:bg-blue-50 cursor-pointer border-b transition-colors"
                      onClick={() => onPatientClick?.(patient)}
                    >
                      <TableCell className="w-[100px] py-4 pl-6 font-semibold text-base">
                        <div className="truncate">
                          {patient.name}
                        </div>
                      </TableCell>
                      <TableCell className="w-[100px] py-4 text-sm text-gray-600">
                        <div className="flex flex-col">
                          <span className="truncate">{formatBirthDate(patient.birth_date)}</span>
                          <span className="text-xs">{calculateAge(patient.birth_date)}세</span>
                        </div>
                      </TableCell>
                      <TableCell className="w-[40px] py-4 text-center text-sm text-gray-600">
                        {patient.gender}
                      </TableCell>
                      <TableCell className="w-[90px] py-4 font-medium text-base">
                        <div className="truncate">
                          {patient.chart_number || '-'}
                        </div>
                      </TableCell>
                      <TableCell className="w-[120px] py-4 text-center">
                        <div className="truncate">
                          <span className="text-sm font-semibold text-slate-700">
                            {injectionInfo.lastDisease}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="w-[120px] py-4 text-center">
                        <div className="flex justify-center">
                          {injectionInfo.lastDrug !== '-' ? (
                            <span className={cn(
                              "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold truncate max-w-full",
                              getDrugColorClass(injectionInfo.lastDrugValue).bg,
                              getDrugColorClass(injectionInfo.lastDrugValue).text
                            )}>
                              {injectionInfo.lastDrug}
                            </span>
                          ) : (
                            <span className="text-sm text-slate-400">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="w-[70px] py-4 text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
                          injectionInfo.odCount > 0 
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        )}>
                          {injectionInfo.odCount}회
                        </span>
                      </TableCell>
                      <TableCell className="w-[70px] py-4 text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
                          injectionInfo.osCount > 0 
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        )}>
                          {injectionInfo.osCount}회
                        </span>
                      </TableCell>
                      <TableCell className="w-[70px] py-4 text-center">
                        <span className={cn(
                          "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
                          injectionInfo.totalCount > 0 
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        )}>
                          {injectionInfo.totalCount}회
                        </span>
                      </TableCell>
                      <TableCell className="w-[100px] py-4 text-center text-sm font-medium">
                        <div className="truncate">
                          {injectionInfo.lastVisitDate}
                        </div>
                      </TableCell>
                      <TableCell className="w-[80px] py-4 text-center">
                        <span className={cn(
                          "text-sm font-semibold",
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
                      <TableCell className="w-[80px] py-4 text-center">
                        {patient.is_protected && (
                          <span className="inline-flex items-center px-1 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                            보호
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="w-[100px] py-4">
                        <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onPatientClick?.(patient)}
                            className="h-9 w-9 p-0 hover:bg-blue-100"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {onEditClick && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEditClick(patient)}
                              className="h-9 w-9 p-0 hover:bg-yellow-100"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          )}
                          {onDeleteClick && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteClick(patient)}
                              className="h-9 w-9 p-0 text-red-600 hover:text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-4 w-4" />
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
          </div>

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                총 {patients.length}명 중 {startIndex + 1}-{Math.min(endIndex, patients.length)}명 표시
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