'use client';

import { EyeShotPatient } from '@/types/eyeshot-database';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Calendar, 
  CreditCard, 
  Shield, 
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Phone,
  Clock
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface PatientCardProps {
  patient: EyeShotPatient;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  viewMode?: 'grid' | 'list';
  showActions?: boolean;
}

export function PatientCard({
  patient,
  onClick,
  onEdit,
  onDelete,
  viewMode = 'grid',
  showActions = true
}: PatientCardProps) {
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const age = calculateAge(patient.birth_date);

  if (viewMode === 'list') {
    return (
      <Card 
        className={cn(
          "relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden",
          onClick && "cursor-pointer"
        )}
        onClick={onClick}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardContent className="relative p-4 z-10">
          <div className="flex items-center justify-between">
            {/* 왼쪽: 환자 정보 */}
            <div className="flex items-center gap-4 flex-1">
              {/* 아바타 */}
              <div className={cn(
                "flex items-center justify-center w-12 h-12 rounded-full group-hover:scale-110 transition-transform duration-300",
                patient.gender === 'M' ? "bg-gradient-to-br from-blue-100 to-indigo-100" : "bg-gradient-to-br from-pink-100 to-purple-100"
              )}>
                <User className={cn(
                  "h-6 w-6",
                  patient.gender === 'M' ? "text-blue-600" : "text-pink-600"
                )} />
              </div>

              {/* 기본 정보 */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4">
                <div>
                  <p className="font-semibold text-slate-900 flex items-center gap-2">
                    {patient.name}
                    {patient.is_protected && (
                      <Shield className="h-3.5 w-3.5 text-blue-600" />
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {patient.gender === 'M' ? '남' : '여'} · {age}세
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(patient.birth_date)}</span>
                </div>

                {patient.chart_number && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{patient.chart_number}</span>
                  </div>
                )}

                {patient.phone && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{patient.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* 오른쪽: 액션 버튼 */}
            {showActions && (
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onEdit}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDelete}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid view
  return (
    <Card 
      className={cn(
        "relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <CardContent className="relative p-4 space-y-3 z-10">
        {/* 헤더 */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* 아바타 */}
            <div className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full group-hover:scale-110 transition-transform duration-300",
              patient.gender === 'M' ? "bg-gradient-to-br from-blue-100 to-indigo-100" : "bg-gradient-to-br from-pink-100 to-purple-100"
            )}>
              <User className={cn(
                "h-5 w-5",
                patient.gender === 'M' ? "text-blue-600" : "text-pink-600"
              )} />
            </div>

            {/* 이름과 성별/나이 */}
            <div>
              <p className="font-semibold text-slate-900 flex items-center gap-2">
                {patient.name}
                {patient.is_protected && (
                  <Shield className="h-3.5 w-3.5 text-blue-600" />
                )}
              </p>
              <p className="text-xs text-slate-500">
                {patient.gender === 'M' ? '남' : '여'} · {age}세
              </p>
            </div>
          </div>

          {/* 액션 메뉴 */}
          {showActions && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => {
                  e.stopPropagation();
                  onClick?.();
                }}>
                  <Eye className="h-4 w-4 mr-2" />
                  상세보기
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.();
                }}>
                  <Edit className="h-4 w-4 mr-2" />
                  수정
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.();
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  삭제
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* 정보 리스트 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(patient.birth_date)}</span>
          </div>

          {patient.chart_number && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <CreditCard className="h-3.5 w-3.5" />
              <span>{patient.chart_number}</span>
            </div>
          )}

          {patient.phone && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="h-3.5 w-3.5" />
              <span className="text-xs">{patient.phone}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span>등록: {formatDate(patient.created_at)}</span>
          </div>
        </div>

        {/* 태그 */}
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline" className={cn(
            "text-xs",
            patient.gender === 'M' 
              ? "border-blue-200 text-blue-700 bg-blue-50" 
              : "border-pink-200 text-pink-700 bg-pink-50"
          )}>
            {patient.gender === 'M' ? '남성' : '여성'}
          </Badge>
          
          {patient.is_protected && (
            <Badge variant="outline" className="text-xs border-amber-200 text-amber-700 bg-amber-50">
              보호환자
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}