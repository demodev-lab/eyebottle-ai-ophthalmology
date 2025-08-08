"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Grid3X3, List, Key, TrendingUp, BookOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getCartoons,
  createSampleCartoons,
} from "@/lib/cartoon-storage";
import {
  Cartoon,
  CartoonFilter,
  CartoonSortOption,
} from "@/types/cartoon";
import { StickyAppHeader } from "@/components/common/app-header";
import { CartoonGrid } from "@/components/cartoons/cartoon-grid";
import { CartoonFilters } from "@/components/cartoons/cartoon-filters";
import { CartoonSkeleton } from "@/components/cartoons/cartoon-skeleton";
import { SearchAutocomplete } from "@/components/cartoons/search-autocomplete";
import { PopularSection } from "@/components/cartoons/popular-section";
import { useCartoonFilters } from "@/hooks/use-cartoon-filters";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { CARTOON_COLORS } from "@/constants/cartoon-styles";
import { cn } from "@/lib/utils";

export default function CartoonsPage() {
  const [cartoons, setCartoons] = useState<Cartoon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // 관리자 인증 훅
  const {
    isAdminAuth,
    showAdminDialog,
    setShowAdminDialog,
    adminPassword,
    setAdminPassword,
    handleAdminAuth
  } = useAdminAuth();
  
  // 커스텀 훅으로 필터링 로직 관리
  const {
    searchQuery,
    setSearchQuery,
    selectedTags,
    toggleTag,
    sortOption,
    setSortOption,
    viewMode,
    setViewMode,
    filteredCartoons,
    clearFilters
  } = useCartoonFilters(cartoons);

  // 초기 데이터 로드
  useEffect(() => {
    // 샘플 데이터 생성 (처음 실행 시)
    createSampleCartoons();
    
    // 만화 목록 로드
    loadCartoons();
  }, []);

  const loadCartoons = () => {
    setLoading(true);
    try {
      const filter: CartoonFilter = {
        isPublished: true, // 게시된 만화만 표시
      };
      const allCartoons = getCartoons(filter);
      setCartoons(allCartoons);
    } catch (error) {
      console.error("만화 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="text-slate-600 font-medium">안과 만화를 불러오는 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-emerald-50/30">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="안과 만화"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/DEMO_CARTOON_GALLERY"
        demoVideoTitle="안과 만화 데모영상"
      />
      
      <div className="container mx-auto px-4 lg:px-6 py-2">
        <div className="flex gap-6">
          {/* 데스크톱 사이드바 필터 */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <Card className="sticky top-[4.25rem] h-[calc(100vh-4.5rem)] overflow-y-auto shadow-lg border-slate-100">
              <CartoonFilters
                selectedTags={selectedTags}
                onTagToggle={toggleTag}
                onClearAll={clearFilters}
              />
            </Card>
          </div>

          {/* 메인 콘텐츠 영역 */}
          <div className="flex-1">
            {/* 인기 섹션 - 필터가 없을 때만 표시 */}
            {!searchQuery && selectedTags.length === 0 && !loading && (
              <PopularSection cartoons={cartoons} />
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
                      {selectedTags.length > 0 && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full font-bold">
                          {selectedTags.length}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-80">
                    <SheetHeader className="px-4 py-3 border-b">
                      <SheetTitle>필터</SheetTitle>
                    </SheetHeader>
                    <CartoonFilters
                      selectedTags={selectedTags}
                      onTagToggle={toggleTag}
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
                  cartoons={cartoons}
                  placeholder="만화 제목 또는 태그로 검색"
                />

                {/* 정렬 및 뷰 모드 */}
                <div className="flex gap-2">
                  <Select value={sortOption} onValueChange={(value) => setSortOption(value as CartoonSortOption)}>
                    <SelectTrigger className="w-32 h-10 border-slate-200 hover:border-blue-300 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {searchQuery && (
                        <SelectItem value={CartoonSortOption.RELEVANCE}>
                          <span className="flex items-center gap-2">
                            <Search className="w-3.5 h-3.5 text-blue-500" />
                            관련성순
                          </span>
                        </SelectItem>
                      )}
                      <SelectItem value={CartoonSortOption.LATEST}>최신순</SelectItem>
                      <SelectItem value={CartoonSortOption.POPULAR}>
                        <span className="flex items-center gap-2">
                          <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                          인기순
                        </span>
                      </SelectItem>
                      <SelectItem value={CartoonSortOption.DOWNLOAD}>다운로드순</SelectItem>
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

              {/* 검색 결과 카운트 */}
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  <span className="text-slate-600">
                    총 <span className="font-bold text-blue-600 text-base">{filteredCartoons.length}</span>개의 만화
                  </span>
                </p>
                {selectedTags.length > 0 && (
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
            </Card>

            {/* 만화 그리드/리스트 */}
            {loading ? (
              <CartoonSkeleton viewMode={viewMode} count={8} />
            ) : (
              <CartoonGrid 
                cartoons={filteredCartoons} 
                viewMode={viewMode} 
                enableInfiniteScroll={true}
                emptyStateType={
                  searchQuery ? "no-search-results" : 
                  selectedTags.length > 0 ? "no-filter-results" : 
                  "no-results"
                }
                onResetFilters={clearFilters}
              />
            )}
          </div>
        </div>
      </div>

      {/* 관리자 로그인 다이얼로그 */}
      {!isAdminAuth && (
        <Dialog open={showAdminDialog} onOpenChange={setShowAdminDialog}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="fixed bottom-6 right-6 shadow-lg bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all"
            >
              <Key className="w-4 h-4 mr-2 text-blue-600" />
              관리자
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>관리자 인증</DialogTitle>
              <DialogDescription>
                관리자 비밀번호를 입력하세요.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                type="password"
                placeholder="비밀번호"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAdminAuth()}
              />
              <Button 
                onClick={handleAdminAuth} 
                className="w-full"
              >
                인증
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}