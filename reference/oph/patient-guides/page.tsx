"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Key, Grid3X3, List, BookOpen, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { 
  getGuides, 
  isAdminAuthenticated,
  createSampleGuides,
} from "@/lib/patient-guide-storage";
import { 
  PatientGuide, 
  GuideSortOption,
} from "@/types/patient-guide";
import { StickyAppHeader } from "@/components/common/app-header";
import { GuideGrid } from "@/components/patient-guides/guide-grid";
import { GuideFilters } from "@/components/patient-guides/guide-filters";
import { GuideSkeleton } from "@/components/patient-guides/guide-skeleton";
import { SearchAutocomplete } from "@/components/patient-guides/search-autocomplete";
import { PopularGuidesSection } from "@/components/patient-guides/popular-guides-section";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { useGuideFilters } from "@/hooks/use-guide-filters";
import { PATIENT_GUIDE_GRADIENTS } from "@/constants/patient-guide-styles";
import { cn } from "@/lib/utils";

export default function PatientGuidesPage() {
  const [guides, setGuides] = useState<PatientGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedDiseases,
    toggleDisease,
    selectedContentType,
    setSelectedContentType,
    sortOption,
    setSortOption,
    viewMode,
    setViewMode,
    filteredGuides,
    clearFilters,
  } = useGuideFilters(guides);

  useEffect(() => {
    // 샘플 데이터 생성
    createSampleGuides();
    
    // 관리자 권한 확인
    setIsAdmin(isAdminAuthenticated());
    
    // 안내자료 로드
    loadGuides();
  }, []);

  const loadGuides = async () => {
    setLoading(true);
    try {
      // 공개된 자료만 표시 (관리자는 모두 표시)
      const filter = isAdmin ? {} : { isPublished: true };
      const allGuides = getGuides(filter);
      setGuides(allGuides);
    } catch (error) {
      console.error("안내자료 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center", PATIENT_GUIDE_GRADIENTS.page)}>
        <LoadingSpinner size="lg" text="환자 안내자료를 불러오는 중..." />
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen", PATIENT_GUIDE_GRADIENTS.page)}>
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="환자 안내자료"
        showDemoVideo={false}
      />
      
      <div className="container mx-auto px-4 lg:px-6 py-2">
        <div className="flex gap-6">
          {/* 데스크톱 사이드바 필터 */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <Card className="sticky top-[4.25rem] h-[calc(100vh-4.5rem)] overflow-y-auto shadow-lg border-slate-100">
              <GuideFilters
                selectedCategory={selectedCategory}
                selectedDiseases={selectedDiseases}
                selectedContentType={selectedContentType}
                onCategoryChange={setSelectedCategory}
                onDiseaseToggle={toggleDisease}
                onContentTypeChange={setSelectedContentType}
                onClearAll={clearFilters}
              />
            </Card>
          </div>

          {/* 메인 콘텐츠 영역 */}
          <div className="flex-1">
            {/* 페이지 설명 및 관리자 버튼 */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-slate-600">
                  수술 전후 안내, 질환 정보, 검사 안내 등 유용한 자료를 제공합니다
                </p>
              </div>
              
              {/* 관리자 버튼 */}
              <Link 
                href="/patient-guides/admin"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg hover:from-slate-800 hover:to-slate-900 shadow-md hover:shadow-lg transition-all"
              >
                <Key className="w-5 h-5" />
                관리자
              </Link>
            </div>
            
            {/* 인기 자료 섹션 - 필터가 없을 때만 표시 */}
            {!searchQuery && selectedDiseases.length === 0 && !selectedCategory && !selectedContentType && !loading && (
              <PopularGuidesSection guides={guides} />
            )}

            {/* 검색바 및 컨트롤 */}
            <Card className="p-3 mb-4 shadow-md border-slate-100 bg-white/80 backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* 모바일 필터 버튼 */}
                <Sheet open={showMobileFilters} onOpenChange={setShowMobileFilters}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="default"
                      className="lg:hidden"
                    >
                      <Filter className="w-4 h-4 mr-2 text-blue-600" />
                      필터
                      {(selectedCategory || selectedDiseases.length > 0 || selectedContentType) && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full font-bold">
                          {(selectedCategory ? 1 : 0) + selectedDiseases.length + (selectedContentType ? 1 : 0)}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-80">
                    <SheetHeader className="px-4 py-3 border-b">
                      <SheetTitle>필터</SheetTitle>
                    </SheetHeader>
                    <GuideFilters
                      selectedCategory={selectedCategory}
                      selectedDiseases={selectedDiseases}
                      selectedContentType={selectedContentType}
                      onCategoryChange={setSelectedCategory}
                      onDiseaseToggle={toggleDisease}
                      onContentTypeChange={setSelectedContentType}
                      onClearAll={clearFilters}
                      isMobile={true}
                      onClose={() => setShowMobileFilters(false)}
                    />
                  </SheetContent>
                </Sheet>

                {/* 검색바 - 자동완성 */}
                <SearchAutocomplete
                  value={searchQuery}
                  onChange={setSearchQuery}
                  guides={guides}
                  placeholder="자료 제목, 설명, 태그로 검색"
                />

                {/* 정렬 및 뷰 모드 */}
                <div className="flex gap-2">
                  <Select value={sortOption} onValueChange={(value) => setSortOption(value as GuideSortOption)}>
                    <SelectTrigger className="w-32 h-10 border-slate-200 hover:border-blue-300 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={GuideSortOption.CUSTOM_ORDER}>기본 순서</SelectItem>
                      <SelectItem value={GuideSortOption.LATEST}>최신순</SelectItem>
                      <SelectItem value={GuideSortOption.MOST_VIEWED}>조회순</SelectItem>
                      <SelectItem value={GuideSortOption.MOST_DOWNLOADED}>다운로드순</SelectItem>
                      <SelectItem value={GuideSortOption.ALPHABETICAL}>가나다순</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* 뷰 모드 토글 */}
                  <div className="flex border border-slate-200 rounded-md overflow-hidden" role="group" aria-label="뷰 모드 선택">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      className={cn(
                        "rounded-none h-10 px-3 transition-all",
                        viewMode === "grid" 
                          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-inner" 
                          : "hover:bg-blue-50 hover:text-blue-600"
                      )}
                      onClick={() => setViewMode("grid")}
                      aria-pressed={viewMode === "grid"}
                      aria-label="그리드 보기"
                    >
                      <Grid3X3 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      className={cn(
                        "rounded-none h-10 px-3 transition-all border-l border-slate-200",
                        viewMode === "list" 
                          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-inner" 
                          : "hover:bg-blue-50 hover:text-blue-600"
                      )}
                      onClick={() => setViewMode("list")}
                      aria-pressed={viewMode === "list"}
                      aria-label="리스트 보기"
                    >
                      <List className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* 결과 통계 */}
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-500" />
                <span className="text-slate-600">
                  총 <span className="font-bold text-blue-600 text-base">{filteredGuides.length}</span>개의 자료
                </span>
              </p>
              {(selectedCategory || selectedDiseases.length > 0 || selectedContentType || searchQuery) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  <X className="w-3.5 h-3.5 mr-1" />
                  필터 초기화
                </Button>
              )}
            </div>

            {/* 안내자료 그리드/리스트 */}
            {loading ? (
              <GuideSkeleton viewMode={viewMode} count={8} />
            ) : (
              <GuideGrid 
                guides={filteredGuides} 
                viewMode={viewMode} 
                enableInfiniteScroll={true}
                emptyStateType={
                  searchQuery ? "no-search-results" : 
                  (selectedCategory || selectedDiseases.length > 0 || selectedContentType) ? "no-filter-results" : 
                  "no-results"
                }
                onResetFilters={clearFilters}
                onAddNew={() => window.location.href = '/patient-guides/admin'}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}