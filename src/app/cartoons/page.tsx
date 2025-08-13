"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Eye, Download, Printer, Key, FilmIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getPublicCartoons,
  CartoonFilter,
  CartoonSortOption,
} from "@/lib/supabase/cartoons";
import type { Tables } from "@/database.types";
import { StickyAppHeader } from "@/components/common/app-header";
import { useAdmin } from "@/hooks/use-admin";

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
      <div className="flex items-center justify-center h-96">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="안과 만화"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/DEMO_CARTOON_GALLERY"
        demoVideoTitle="안과 만화 데모영상"
      />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      {/* 페이지 설명 및 관리자 버튼 */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="text-slate-600">
            눈 건강 정보를 재미있고 쉽게 전달하는 교육용 만화입니다
          </p>
        </div>
        
        {/* 관리자 버튼 - Clerk admin에게만 표시 */}
        {isLoaded && isAdmin && (
          <Link 
            href="/cartoons/admin"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
          >
            <Key className="w-5 h-5" />
            관리자
          </Link>
        )}
      </div>

      {/* 검색 및 필터 섹션 */}
      <Card className="border-0 shadow-lg bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">만화 검색</h2>
            <p className="text-sm text-slate-600">총 {filteredCartoons.length}개의 만화가 검색되었습니다</p>
          </div>
          <Select value={sortOption} onValueChange={(value) => setSortOption(value as CartoonSortOption)}>
            <SelectTrigger className="w-40 h-11 border-slate-200 text-base bg-white hover:bg-slate-50 transition-colors">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">최신순</SelectItem>
              <SelectItem value="popular">인기순</SelectItem>
              <SelectItem value="view_count">조회순</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* 검색바 */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-6 w-6" />
          <Input
            type="text"
            placeholder="만화 제목 또는 태그로 검색하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-14 text-lg border-slate-200 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
          />
        </div>

        {/* 태그 필터 */}
        <div className="space-y-4 border-t pt-4">
          {/* 전문분야 태그 */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">전문분야</h3>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SUB_SPECIALTIES.map(specialty => (
                <Badge
                  key={specialty}
                  variant={selectedSubSpecialty.includes(specialty) ? "default" : "outline"}
                  className={`cursor-pointer h-8 px-3 text-sm font-medium transition-all ${
                    selectedSubSpecialty.includes(specialty) 
                      ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600" 
                      : "hover:bg-slate-100 border-slate-300"
                  }`}
                  onClick={() => toggleSubSpecialty(specialty)}
                >
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>

          {/* 증상 태그 */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">증상</h3>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SYMPTOMS.map(symptom => (
                <Badge
                  key={symptom}
                  variant={selectedSymptom.includes(symptom) ? "default" : "outline"}
                  className={`cursor-pointer h-8 px-3 text-sm font-medium transition-all ${
                    selectedSymptom.includes(symptom) 
                      ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600" 
                      : "hover:bg-slate-100 border-slate-300"
                  }`}
                  onClick={() => toggleSymptom(symptom)}
                >
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 만화 갤러리 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCartoons.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <FilmIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">검색 결과가 없습니다.</p>
              <p className="text-slate-400 text-sm mt-2">다른 검색어나 태그를 시도해보세요.</p>
            </div>
          ) : (
            filteredCartoons.map((cartoon, index) => (
              <Link
                key={cartoon.id}
                href={`/cartoons/${cartoon.id}`}
                className="group"
              >
                <Card className="group relative border-0 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                  {/* 썸네일 이미지 */}
                  <div className="aspect-[4/3] bg-gradient-to-br from-blue-50 to-blue-100 relative overflow-hidden">
                    {/* 새 콘텐츠 배지 */}
                    {index === 0 && (
                      <div className="absolute top-3 left-3 z-10">
                        <span className="inline-flex items-center px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-red-500 to-pink-500 rounded-full shadow-lg">
                          NEW
                        </span>
                      </div>
                    )}
                    {(cartoon.view_count || 0) > 100 && (
                      <div className="absolute top-3 right-3 z-10">
                        <span className="inline-flex items-center px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-lg">
                          🔥 HOT
                        </span>
                      </div>
                    )}
                    
                    {cartoon.cartoons_url && cartoon.cartoons_url.length > 0 ? (
                      <img
                        src={cartoon.cartoons_url[0]}
                        alt={cartoon.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <FilmIcon className="w-20 h-20 text-blue-300" />
                      </div>
                    )}
                    
                    {/* 기본 그라데이션 오버레이 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    
                    {/* 호버 오버레이 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <div className="absolute bottom-0 left-0 right-0 p-5 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        <p className="text-white text-sm font-medium mb-2">클릭하여 자세히 보기</p>
                        <div className="flex items-center gap-4 text-white/90 text-xs">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {formatCount(cartoon.view_count || 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 콘텐츠 */}
                  <div className="p-6">
                    <h3 className="font-bold text-slate-900 text-xl mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {cartoon.title}
                    </h3>
                    
                    {/* 태그 */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {/* 전문분야 태그 최대 1개 */}
                      {cartoon.sub_specialty && cartoon.sub_specialty.length > 0 && (
                        <Badge variant="secondary" className="text-xs h-7 px-3 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200 font-medium shadow-sm">
                          {cartoon.sub_specialty[0]}
                        </Badge>
                      )}
                      {/* 증상 태그 최대 1개 */}
                      {cartoon.symptom && cartoon.symptom.length > 0 && (
                        <Badge variant="secondary" className="text-xs h-7 px-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-200 font-medium shadow-sm">
                          {cartoon.symptom[0]}
                        </Badge>
                      )}
                      {/* 추가 태그 개수 표시 */}
                      {(() => {
                        const totalTags = (cartoon.sub_specialty?.length || 0) + (cartoon.symptom?.length || 0);
                        const displayedTags = 
                          (cartoon.sub_specialty && cartoon.sub_specialty.length > 0 ? 1 : 0) + 
                          (cartoon.symptom && cartoon.symptom.length > 0 ? 1 : 0);
                        const remainingTags = totalTags - displayedTags;
                        
                        return remainingTags > 0 ? (
                          <Badge variant="secondary" className="text-xs h-7 px-3 bg-gradient-to-r from-slate-50 to-gray-50 text-slate-600 border-slate-200 font-medium shadow-sm">
                            +{remainingTags}
                          </Badge>
                        ) : null;
                      })()}
                    </div>

                    {/* 통계 */}
                    <div className="pt-4 border-t border-slate-100">
                      <div className="grid grid-cols-1 gap-3">
                        <div className="flex flex-col items-center">
                          <div className="p-2 bg-blue-50 rounded-lg mb-1 group-hover:bg-blue-100 transition-colors">
                            <Eye className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-sm font-bold text-slate-700">{formatCount(cartoon.view_count || 0)}</span>
                          <span className="text-xs text-slate-500">조회</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </div>

      
      </div>
    </div>
  );
}