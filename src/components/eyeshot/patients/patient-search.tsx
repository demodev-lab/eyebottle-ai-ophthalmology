'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  X, 
  Filter,
  Calendar,
  User,
  Shield,
  ChevronDown
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export interface SearchFilters {
  query: string;
  gender?: 'all' | 'M' | 'F';
  ageRange?: 'all' | 'child' | 'adult' | 'senior';
  isProtected?: boolean | null;
  sortBy?: 'name' | 'date' | 'recent' | 'age';
}

interface PatientSearchProps {
  onSearch: (filters: SearchFilters) => void;
  totalCount?: number;
  filteredCount?: number;
  className?: string;
  placeholder?: string;
  showAdvancedFilters?: boolean;
}

export function PatientSearch({
  onSearch,
  totalCount = 0,
  filteredCount = 0,
  className,
  placeholder = "환자명, 차트번호, 전화번호로 검색...",
  showAdvancedFilters = true
}: PatientSearchProps) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    gender: 'all',
    ageRange: 'all',
    isProtected: null,
    sortBy: 'recent'
  });
  const [showFilters, setShowFilters] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch({ ...filters, query });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, filters]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearSearch = () => {
    setQuery('');
    setFilters({
      query: '',
      gender: 'all',
      ageRange: 'all',
      isProtected: null,
      sortBy: 'recent'
    });
  };

  const activeFilterCount = [
    filters.gender !== 'all',
    filters.ageRange !== 'all',
    filters.isProtected !== null,
    filters.sortBy !== 'recent'
  ].filter(Boolean).length;

  return (
    <div className={cn("space-y-3", className)}>
      {/* 메인 검색 바 */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 pr-10"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {showAdvancedFilters && (
          <DropdownMenu open={showFilters} onOpenChange={setShowFilters}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="relative">
                <Filter className="h-4 w-4 mr-2" />
                필터
                {activeFilterCount > 0 && (
                  <Badge 
                    variant="default" 
                    className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-emerald-600"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>필터 옵션</DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              {/* 성별 필터 */}
              <DropdownMenuLabel className="text-xs text-slate-500">성별</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={filters.gender === 'all'}
                onCheckedChange={() => handleFilterChange('gender', 'all')}
              >
                전체
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.gender === 'M'}
                onCheckedChange={() => handleFilterChange('gender', 'M')}
              >
                <User className="h-3 w-3 mr-2 text-blue-600" />
                남성
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.gender === 'F'}
                onCheckedChange={() => handleFilterChange('gender', 'F')}
              >
                <User className="h-3 w-3 mr-2 text-pink-600" />
                여성
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              {/* 연령대 필터 */}
              <DropdownMenuLabel className="text-xs text-slate-500">연령대</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={filters.ageRange === 'all'}
                onCheckedChange={() => handleFilterChange('ageRange', 'all')}
              >
                전체
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.ageRange === 'child'}
                onCheckedChange={() => handleFilterChange('ageRange', 'child')}
              >
                소아 (0-18세)
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.ageRange === 'adult'}
                onCheckedChange={() => handleFilterChange('ageRange', 'adult')}
              >
                성인 (19-64세)
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.ageRange === 'senior'}
                onCheckedChange={() => handleFilterChange('ageRange', 'senior')}
              >
                노인 (65세 이상)
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              {/* 보호환자 필터 */}
              <DropdownMenuLabel className="text-xs text-slate-500">보호환자</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={filters.isProtected === null}
                onCheckedChange={() => handleFilterChange('isProtected', null)}
              >
                전체
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.isProtected === true}
                onCheckedChange={() => handleFilterChange('isProtected', true)}
              >
                <Shield className="h-3 w-3 mr-2 text-blue-600" />
                보호환자만
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.isProtected === false}
                onCheckedChange={() => handleFilterChange('isProtected', false)}
              >
                일반환자만
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              {/* 정렬 */}
              <DropdownMenuLabel className="text-xs text-slate-500">정렬</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={filters.sortBy === 'recent'}
                onCheckedChange={() => handleFilterChange('sortBy', 'recent')}
              >
                최근 등록순
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.sortBy === 'name'}
                onCheckedChange={() => handleFilterChange('sortBy', 'name')}
              >
                이름순
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.sortBy === 'age'}
                onCheckedChange={() => handleFilterChange('sortBy', 'age')}
              >
                나이순
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.sortBy === 'date'}
                onCheckedChange={() => handleFilterChange('sortBy', 'date')}
              >
                생년월일순
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              {/* 리셋 버튼 */}
              <DropdownMenuItem
                onClick={clearSearch}
                className="text-red-600"
              >
                <X className="h-4 w-4 mr-2" />
                필터 초기화
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* 검색 결과 정보 */}
      {(query || activeFilterCount > 0) && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            {query && (
              <Badge variant="secondary" className="gap-1">
                <Search className="h-3 w-3" />
                &ldquo;{query}&rdquo;
              </Badge>
            )}
            
            {filters.gender !== 'all' && (
              <Badge variant="outline" className="gap-1">
                <User className="h-3 w-3" />
                {filters.gender === 'M' ? '남성' : '여성'}
              </Badge>
            )}
            
            {filters.ageRange !== 'all' && (
              <Badge variant="outline" className="gap-1">
                <Calendar className="h-3 w-3" />
                {filters.ageRange === 'child' && '소아'}
                {filters.ageRange === 'adult' && '성인'}
                {filters.ageRange === 'senior' && '노인'}
              </Badge>
            )}
            
            {filters.isProtected !== null && (
              <Badge variant="outline" className="gap-1">
                <Shield className="h-3 w-3" />
                {filters.isProtected ? '보호환자' : '일반환자'}
              </Badge>
            )}
          </div>

          <p className="text-slate-600">
            {filteredCount === totalCount ? (
              <span>전체 {totalCount}명</span>
            ) : (
              <span>
                {filteredCount}명 찾음
                <span className="text-slate-400"> / 전체 {totalCount}명</span>
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}