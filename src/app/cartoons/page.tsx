"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  TrendingUp,
  X,
  Sparkles,
  Hash,
  Stethoscope,
  Settings,
  Film,
  Key
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getPublicCartoons,
  CartoonSortOption,
} from "@/lib/supabase/cartoons";
import type { Tables } from "@/database.types";
import { StickyAppHeader } from "@/components/common/app-header";
import { useAdmin } from "@/hooks/use-admin";
import { CartoonCardSkeleton } from "@/components/cartoons/cartoon-skeleton";

type EyeCartoon = Tables<'eye_cartoons'>;

// 사용 가능한 태그 정의
const AVAILABLE_SUB_SPECIALTIES = [
  '백내장', '녹내장', '망막', '각막', '소아안과', '성형안과', '근시교정'
];

const AVAILABLE_SYMPTOMS = [
  '시력저하', '눈부심', '야맹증', '복시', '안구건조', '충혈', '가려움', '이물감', '눈물과다'
];

export default function CartoonsPage() {
  const [cartoons, setCartoons] = useState<EyeCartoon[]>([]);
  const [filteredCartoons, setFilteredCartoons] = useState<EyeCartoon[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubSpecialty, setSelectedSubSpecialty] = useState<string[]>([]);
  const [selectedSymptom, setSelectedSymptom] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<CartoonSortOption>("latest");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(true); // 기본적으로 사이드바 표시
  const [activeFilterTab, setActiveFilterTab] = useState<'category' | 'tags'>('category');
  
  // Clerk admin 체크
  const { isAdmin, isLoaded } = useAdmin();

  // 초기 데이터 로드
  useEffect(() => {
    loadCartoons();
  }, []);
  
  // Clerk admin 상태 로깅
  useEffect(() => {
    console.log('🔐 Clerk Admin 상태:', { isAdmin, isLoaded });
  }, [isAdmin, isLoaded]);

  // 필터링 및 정렬
  useEffect(() => {
    applyFiltersAndSort();
  }, [cartoons, searchQuery, selectedSubSpecialty, selectedSymptom, sortOption]);

  const loadCartoons = async () => {
    setLoading(true);
    try {
      console.log('📚 공개 만화 목록 로드 시작');
      const cartoonsData = await getPublicCartoons();
      setCartoons(cartoonsData);
      console.log('✅ 공개 만화 목록 로드 완료:', cartoonsData.length, '개');
    } catch (error) {
      console.error("❌ 만화 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...cartoons];

    // 전문분야 태그 필터
    if (selectedSubSpecialty.length > 0) {
      filtered = filtered.filter(cartoon =>
        cartoon.sub_specialty && 
        cartoon.sub_specialty.some(specialty => selectedSubSpecialty.includes(specialty))
      );
    }

    // 증상 태그 필터
    if (selectedSymptom.length > 0) {
      filtered = filtered.filter(cartoon =>
        cartoon.symptom && 
        cartoon.symptom.some(symptom => selectedSymptom.includes(symptom))
      );
    }

    // 검색어 필터
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        cartoon =>
          cartoon.title.toLowerCase().includes(query) ||
          cartoon.description?.toLowerCase().includes(query) ||
          (cartoon.sub_specialty && cartoon.sub_specialty.some(tag => tag.toLowerCase().includes(query))) ||
          (cartoon.symptom && cartoon.symptom.some(tag => tag.toLowerCase().includes(query)))
      );
    }

    // 정렬
    filtered = sortCartoons(filtered, sortOption);

    setFilteredCartoons(filtered);
  };

  const sortCartoons = (cartoons: EyeCartoon[], sortBy: CartoonSortOption): EyeCartoon[] => {
    const sorted = [...cartoons];
    
    switch (sortBy) {
      case "latest":
        return sorted.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case "popular":
      case "view_count":
        return sorted.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
      default:
        return sorted;
    }
  };

  const toggleSubSpecialty = (specialty: string) => {
    setSelectedSubSpecialty(prev =>
      prev.includes(specialty)
        ? prev.filter(id => id !== specialty)
        : [...prev, specialty]
    );
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptom(prev =>
      prev.includes(symptom)
        ? prev.filter(id => id !== symptom)
        : [...prev, symptom]
    );
  };


  const formatCount = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <StickyAppHeader 
          pageTitle="안과 만화"
          showDemoVideo={true}
          demoVideoUrl="https://youtu.be/DEMO_CARTOON_GALLERY"
          demoVideoTitle="안과 만화 데모영상"
        />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <CartoonCardSkeleton />
        </div>
      </div>
    );
  }

  // 인기 만화 (조회수 기준 상위 3개)
  const popularCartoons = [...cartoons]
    .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
    .slice(0, 3);

  // 최신 만화 (최근 3개)
  const latestCartoons = [...cartoons]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="안과 만화"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/DEMO_CARTOON_GALLERY"
        demoVideoTitle="안과 만화 데모영상"
      />
      
      <div className="flex">
        {/* 좌측 사이드바 필터 - 개선된 디자인 */}
        <aside className={`${showFilters ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden bg-gradient-to-b from-white to-slate-50 h-[calc(100vh-64px)] sticky top-16 border-r border-slate-200 shadow-xl`}>
          <div className="h-full flex flex-col">
            {/* 사이드바 헤더 */}
            <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                <h2 className="text-lg font-bold">만화 탐색</h2>
              </div>
              <p className="text-sm text-blue-100 mt-1">원하는 만화를 쉽게 찾아보세요</p>
            </div>

            {/* 검색 영역 */}
            <div className="p-4 border-b border-slate-200 bg-white">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="만화 제목 또는 태그 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* 탭 네비게이션 */}
            <div className="flex border-b border-slate-200 bg-white">
              <button
                onClick={() => setActiveFilterTab('category')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
                  activeFilterTab === 'category'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Hash className="w-4 h-4 inline mr-2" />
                분류별
              </button>
              <button
                onClick={() => setActiveFilterTab('tags')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
                  activeFilterTab === 'tags'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Stethoscope className="w-4 h-4 inline mr-2" />
                증상별
              </button>
            </div>

            {/* 필터 콘텐츠 */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeFilterTab === 'category' ? (
                <div className="space-y-6">
                  {/* 전문분야 필터 - 먼저 표시 */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">전문분야</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_SUB_SPECIALTIES.map(specialty => (
                        <button
                          key={specialty}
                          onClick={() => toggleSubSpecialty(specialty)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            selectedSubSpecialty.includes(specialty)
                              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          {specialty}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 정렬 옵션 - 아래로 이동 */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">정렬 기준</h3>
                    <div className="space-y-2">
                      {[
                        { value: 'latest', label: '최신순', icon: Clock },
                        { value: 'popular', label: '인기순', icon: TrendingUp },
                        { value: 'view_count', label: '조회순', icon: Eye }
                      ].map(option => (
                        <button
                          key={option.value}
                          onClick={() => setSortOption(option.value as CartoonSortOption)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                            sortOption === option.value
                              ? 'bg-blue-100 text-blue-700 shadow-sm'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <option.icon className="w-4 h-4" />
                          <span className="font-medium">{option.label}</span>
                          {sortOption === option.value && (
                            <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* 증상별 필터 - 2열 그리드로 변경 */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">증상 선택</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_SYMPTOMS.map(symptom => (
                        <button
                          key={symptom}
                          onClick={() => toggleSymptom(symptom)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            selectedSymptom.includes(symptom)
                              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-green-300 hover:bg-green-50'
                          }`}
                        >
                          {symptom}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 필터 초기화 버튼 */}
            {(selectedSubSpecialty.length > 0 || selectedSymptom.length > 0) && (
              <div className="p-4 border-t border-slate-200 bg-white">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedSubSpecialty([]);
                    setSelectedSymptom([]);
                  }}
                  className="w-full h-11 bg-slate-50 hover:bg-slate-100"
                >
                  <X className="w-4 h-4 mr-2" />
                  필터 초기화 ({selectedSubSpecialty.length + selectedSymptom.length}개)
                </Button>
              </div>
            )}
          </div>
        </aside>

        {/* 메인 콘텐츠 영역 */}
        <main className="flex-1 flex flex-col h-[calc(100vh-64px)] overflow-hidden">
          {/* 사이드바 토글 버튼 */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={`fixed ${showFilters ? 'left-[19rem]' : 'left-4'} top-20 z-40 bg-white shadow-md hover:shadow-lg transition-all duration-300`}
          >
            {showFilters ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </Button>

          <div className="max-w-7xl mx-auto w-full px-4 py-4 flex flex-col h-full">
            {/* 관리자 버튼 - 오른쪽 상단 고정 */}
            {isLoaded && isAdmin && (
              <Link 
                href="/cartoons/admin"
                className="fixed top-20 right-4 z-40 flex items-center gap-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg hover:bg-slate-700 transition-colors shadow-lg"
              >
                <Key className="w-4 h-4" />
                관리자
              </Link>
            )}

            {/* 인기/최신 만화 섹션 - 고정 영역 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-shrink-0">
              {/* 인기 만화 TOP 3 */}
              {popularCartoons.length > 0 && (
                <Card className="p-4 bg-gradient-to-br from-white to-orange-50/30 border-orange-200/50 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                    <h3 className="text-lg font-bold text-slate-900">인기 만화 TOP 3</h3>
                  </div>
                  <div className="space-y-2">
                    {popularCartoons.map((cartoon, index) => (
                      <Link key={cartoon.id} href={`/cartoons/${cartoon.id}`}>
                        <div className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-100 transition-colors group">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                            index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                            index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                            index === 2 ? 'bg-gradient-to-r from-orange-600 to-orange-700' :
                            'bg-slate-400'
                          }`}>
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-slate-900 line-clamp-1 group-hover:text-blue-600">
                              {cartoon.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {formatCount(cartoon.view_count || 0)}
                            </p>
                          </div>
                          <Film className="w-5 h-5 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}

              {/* 최신 만화 */}
              {latestCartoons.length > 0 && (
                <Card className="p-4 bg-gradient-to-br from-white to-blue-50/30 border-blue-200/50 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-bold text-slate-900">최신 만화</h3>
                  </div>
                  <div className="space-y-2">
                    {latestCartoons.map((cartoon) => (
                      <Link key={cartoon.id} href={`/cartoons/${cartoon.id}`}>
                        <div className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-100 transition-colors group">
                          <Badge className="bg-green-500 text-white border-0 text-xs px-2 py-0.5">
                            NEW
                          </Badge>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-slate-900 line-clamp-1 group-hover:text-blue-600">
                              {cartoon.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(cartoon.created_at).toLocaleDateString('ko-KR', {
                                month: 'numeric',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                          <Film className="w-5 h-5 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* 전체 만화 갤러리 섹션 - 스크롤 가능 영역 */}
            <section className="flex-1 overflow-y-auto mt-4">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">전체 만화</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    총 <span className="font-semibold text-slate-900">{filteredCartoons.length}</span>개의 만화
                  </p>
                </div>
                {/* 활성 필터 표시 */}
                {(selectedSubSpecialty.length > 0 || selectedSymptom.length > 0) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedSubSpecialty.map(specialty => (
                      <Badge
                        key={`active-${specialty}`}
                        className="bg-blue-100 text-blue-700 border-0 pl-2 pr-1 py-1 cursor-pointer hover:bg-blue-200"
                        onClick={() => toggleSubSpecialty(specialty)}
                      >
                        {specialty}
                        <X className="w-3 h-3 ml-1" />
                      </Badge>
                    ))}
                    {selectedSymptom.map(symptom => (
                      <Badge
                        key={`active-${symptom}`}
                        className="bg-green-100 text-green-700 border-0 pl-2 pr-1 py-1 cursor-pointer hover:bg-green-200"
                        onClick={() => toggleSymptom(symptom)}
                      >
                        {symptom}
                        <X className="w-3 h-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* 만화 갤러리 - Masonry 레이아웃 */}
              <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4 pb-6">
          {filteredCartoons.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <Film className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">검색 결과가 없습니다.</p>
              <p className="text-slate-400 text-sm mt-2">다른 검색어나 태그를 시도해보세요.</p>
            </div>
          ) : (
            filteredCartoons.map((cartoon, index) => {
              // 카드마다 다른 높이를 위한 랜덤 aspect ratio
              const aspectRatios = ['aspect-square', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/3]'];
              const randomAspect = aspectRatios[index % aspectRatios.length];
              
              return (
                <Link
                  key={cartoon.id}
                  href={`/cartoons/${cartoon.id}`}
                  className="group block break-inside-avoid mb-4"
                >
                  <Card className="group relative border-0 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden">
                    {/* 썸네일 이미지 - 다양한 비율 */}
                    <div className={`${randomAspect} bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden`}>
                    {/* 배지 - 더 작고 깔끔하게 */}
                    {index === 0 && (
                      <div className="absolute top-2 left-2 z-10">
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold text-white bg-red-500 rounded">
                          NEW
                        </span>
                      </div>
                    )}
                    {(cartoon.view_count || 0) > 100 && (
                      <div className="absolute top-2 left-2 z-10">
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold text-white bg-orange-500 rounded">
                          인기
                        </span>
                      </div>
                    )}
                    
                    {cartoon.cartoons_url && cartoon.cartoons_url.length > 0 ? (
                      <img
                        src={cartoon.cartoons_url[0]}
                        alt={cartoon.title}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-75"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Film className="w-16 h-16 text-slate-300" />
                      </div>
                    )}
                    
                    {/* 그라디언트 오버레이 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* 호버 시 나타나는 설명 */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <p className="text-sm line-clamp-2 mb-2">{cartoon.description || '자세히 보려면 클릭하세요'}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <Eye className="w-3 h-3" />
                        <span>{formatCount(cartoon.view_count || 0)} 조회</span>
                      </div>
                    </div>
                  </div>

                  {/* 콘텐츠 - 글래스모피즘 효과 */}
                  <div className="p-4 flex flex-col bg-gradient-to-br from-white/50 to-blue-50/30 backdrop-blur-sm">
                    <h3 className="font-bold text-slate-900 text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {cartoon.title}
                    </h3>
                    
                    {/* 태그 - 더 눈에 띄게 */}
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {/* 전문분야 태그 */}
                      {cartoon.sub_specialty && cartoon.sub_specialty.slice(0, 2).map((specialty, idx) => (
                        <Badge 
                          key={`spec-${idx}`}
                          className="text-xs h-6 px-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 font-medium shadow-sm"
                        >
                          {specialty}
                        </Badge>
                      ))}
                      {/* 증상 태그 */}
                      {cartoon.symptom && cartoon.symptom.slice(0, 1).map((symptom, idx) => (
                        <Badge 
                          key={`symp-${idx}`}
                          className="text-xs h-6 px-3 bg-gradient-to-r from-green-500 to-green-600 text-white border-0 font-medium shadow-sm"
                        >
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                    
                    {/* 조회수 및 날짜 정보 */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200/50">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Eye className="w-3 h-3" />
                        <span>{formatCount(cartoon.view_count || 0)}</span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(cartoon.created_at).toLocaleDateString('ko-KR')}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
              );
            })
          )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}