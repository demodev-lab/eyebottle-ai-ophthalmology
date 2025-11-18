"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { DocumentTextIcon, KeyIcon } from "@heroicons/react/24/outline";
import { 
  BookOpenIcon,
  BeakerIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  CheckCircleIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import {
  Search,
  Filter,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  X,
  BookOpen,
  Hash,
  Stethoscope,
  FileIcon,
  FileText,
  Video,
  Download,
  Bookmark,
  Calendar,
  Settings,
  CheckCircle,
  TrendingUp,
  ChevronDown as ChevronDownIcon
} from "lucide-react";
import { sortGuides } from "@/lib/utils";
import {
  PatientGuide,
  GuideCategory,
  GuideCategoryLabels,
  GuideSortOption,
  DEFAULT_GUIDE_TAGS,
  FileType,
} from "@/types/patient-guide";
import { StickyAppHeader } from "@/components/common/app-header";
import { useAdmin } from "@/hooks/use-admin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GuideTableSkeleton } from "@/components/patient-guides/guide-skeleton";

export default function PatientGuidesPage() {
  const [guides, setGuides] = useState<PatientGuide[]>([]);
  const [filteredGuides, setFilteredGuides] = useState<PatientGuide[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory | "">("");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<GuideSortOption>(GuideSortOption.CUSTOM_ORDER);
  const [showFilters, setShowFilters] = useState(true);
  const [activeFilterTab, setActiveFilterTab] = useState<'category' | 'tag'>('category');
  const [loading, setLoading] = useState(true);
  
  // Clerk 관리자 권한 확인
  const { isAdmin, isLoaded } = useAdmin();

  useEffect(() => {
    // Clerk 로드 완료 후 안내자료 로드
    if (isLoaded) {
      loadGuides();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isAdmin]);

  useEffect(() => {
    filterAndSortGuides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guides, selectedCategory, selectedTag, searchQuery, sortOption]);

  const loadGuides = async () => {
    setLoading(true);
    try {
      // API에서 데이터 가져오기
      const params = new URLSearchParams();
      if (!isAdmin) {
        params.append('isPublished', 'true');
      }

      const response = await fetch(`/api/patient-guides?${params.toString()}`);
      const result = await response.json();

      if (response.ok && result.data) {
        // DB 형식을 클라이언트 형식으로 변환
        const transformedGuides = result.data.map((guide: any) => ({
          id: guide.id,
          title: guide.title,
          description: guide.description || '',
          category: guide.category,
          tags: guide.tags || [],
          files: (guide.patient_guide_files || []).map((file: any) => ({
            id: file.id,
            type: file.file_type,
            name: file.file_name,
            url: file.file_url,
            size: file.file_size,
            mimeType: file.mime_type,
            thumbnailUrl: file.thumbnail_url,
          })),
          youtubeUrl: guide.youtube_url,
          viewCount: guide.view_count || 0,
          downloadCount: guide.download_count || 0,
          isPublished: guide.is_published,
          order: guide.order_number || 0,
          createdAt: guide.created_at,
          updatedAt: guide.updated_at,
          createdBy: guide.created_by,
        }));

        setGuides(transformedGuides);
      }
    } catch (error) {
      console.error('Error loading guides:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortGuides = () => {
    let filtered = [...guides];

    // 카테고리 필터
    if (selectedCategory) {
      filtered = filtered.filter(g => g.category === selectedCategory);
    }

    // 태그 필터
    if (selectedTag) {
      filtered = filtered.filter(g => g.tags.includes(selectedTag));
    }

    // 검색어 필터
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(g =>
        g.title.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query) ||
        g.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // 정렬 (custom_order가 아닐 때만)
    if (sortOption !== GuideSortOption.CUSTOM_ORDER) {
      filtered = sortGuides(filtered, sortOption as 'latest' | 'oldest' | 'most_viewed' | 'most_downloaded' | 'alphabetical');
    }

    setFilteredGuides(filtered);
  };

  const getFileIcon = (guide: PatientGuide) => {
    if (guide.youtubeUrl) {
      return <Video className="w-5 h-5 text-red-500" />;
    }
    // 파일 타입에 따라 아이콘 결정
    if (guide.files.length > 0) {
      const firstFile = guide.files[0];
      if (firstFile.type === 'pdf') {
        return <FileText className="w-5 h-5 text-red-500" />;
      } else if (firstFile.type === 'image') {
        return <FileIcon className="w-5 h-5 text-green-500" />;
      }
    }
    return <FileText className="w-5 h-5 text-gray-500" />;
  };

  const getFileTypeLabel = (guide: PatientGuide) => {
    const hasVideo = !!guide.youtubeUrl;
    const hasFiles = guide.files.length > 0;

    if (hasVideo && hasFiles) {
      return "동영상+파일";
    } else if (hasVideo) {
      return "동영상";
    } else if (hasFiles) {
      const fileTypes = [...new Set(guide.files.map(f => f.type))];
      if (fileTypes.includes(FileType.PDF)) {
        return "PDF";
      } else if (fileTypes.includes(FileType.IMAGE)) {
        return "이미지";
      }
    }
    return "자료";
  };

  const getCategoryIcon = (category: GuideCategory) => {
    switch (category) {
      case GuideCategory.PRE_SURGERY:
      case GuideCategory.POST_SURGERY:
        return <BeakerIcon className="w-5 h-5" />;
      case GuideCategory.MEDICATION:
        return <HeartIcon className="w-5 h-5" />;
      case GuideCategory.DISEASE_INFO:
        return <BookOpen className="w-5 h-5" />;
      case GuideCategory.LIFESTYLE:
        return <SparklesIcon className="w-5 h-5" />;
      case GuideCategory.EXAMINATION:
        return <ExclamationTriangleIcon className="w-5 h-5" />;
      default:
        return <DocumentTextIcon className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: GuideCategory) => {
    switch (category) {
      case GuideCategory.PRE_SURGERY:
      case GuideCategory.POST_SURGERY:
        return 'from-blue-500 to-blue-600';
      case GuideCategory.MEDICATION:
        return 'from-green-500 to-green-600';
      case GuideCategory.DISEASE_INFO:
        return 'from-purple-500 to-purple-600';
      case GuideCategory.LIFESTYLE:
        return 'from-orange-500 to-orange-600';
      case GuideCategory.EXAMINATION:
        return 'from-red-500 to-red-600';
      default:
        return 'from-slate-500 to-slate-600';
    }
  };


  const formatCount = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  // 인기 자료 (조회수 기준)
  const popularGuides = [...guides]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 3);

  // 최신 자료
  const latestGuides = [...guides]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  // 로딩 상태일 때
  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <StickyAppHeader 
          pageTitle="환자 안내자료"
          showDemoVideo={false}
        />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <GuideTableSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="환자 안내자료"
        showDemoVideo={false}
      />
      
      <div className="flex">
        {/* 좌측 사이드바 필터 - 데스크톱에서만 표시 */}
        <aside className={`${showFilters ? 'w-80' : 'w-0'} hidden lg:block transition-all duration-300 overflow-hidden bg-gradient-to-b from-white to-slate-50 h-[calc(100vh-64px)] sticky top-16 border-r border-slate-200 shadow-xl`}>
          <div className="h-full flex flex-col">
            {/* 사이드바 헤더 */}
            <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6" />
                <h2 className="text-lg font-bold">자료 검색</h2>
              </div>
              <p className="text-sm text-blue-100 mt-1">필요한 안내자료를 찾아보세요</p>
            </div>

            {/* 검색 영역 */}
            <div className="p-4 border-b border-slate-200 bg-white">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="자료 제목, 태그 검색..."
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
                className={`flex-1 px-3 py-2 text-sm font-medium transition-all inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                  activeFilterTab === 'category'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Hash className="w-4 h-4" />
                <span className="truncate">카테고리</span>
              </button>
              <button
                onClick={() => setActiveFilterTab('tag')}
                className={`flex-1 px-3 py-2 text-sm font-medium transition-all inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                  activeFilterTab === 'tag'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span className="truncate">태그별</span>
              </button>
            </div>

            {/* 필터 콘텐츠 */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeFilterTab === 'category' ? (
                <div className="space-y-6">
                  {/* 카테고리 필터 - 먼저 표시 */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">자료 분류</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedCategory("")}
                        className={`col-span-2 w-full text-left px-4 py-3 rounded-lg transition-all ${
                          selectedCategory === ""
                            ? 'bg-gradient-to-r from-slate-500 to-slate-600 text-white shadow-md'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        모든 카테고리
                      </button>
                      {Object.entries(GuideCategoryLabels).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => setSelectedCategory(key as GuideCategory)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-center gap-2 ${
                            selectedCategory === key
                              ? `bg-gradient-to-r ${getCategoryColor(key as GuideCategory)} text-white shadow-md`
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          {getCategoryIcon(key as GuideCategory)}
                          <span className="font-medium flex-1 min-w-0 text-sm leading-tight whitespace-normal break-keep">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 정렬 옵션 - 아래로 이동 */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">정렬 기준</h3>
                    <div className="space-y-2">
                      {[
                        { value: GuideSortOption.CUSTOM_ORDER, label: '기본 순서', icon: Hash },
                        { value: GuideSortOption.LATEST, label: '최신순', icon: Clock },
                        { value: GuideSortOption.MOST_VIEWED, label: '조회순', icon: Eye }
                      ].map(option => (
                        <button
                          key={option.value}
                          onClick={() => setSortOption(option.value)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                            sortOption === option.value
                              ? 'bg-blue-100 text-blue-700 shadow-sm'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <option.icon className="w-4 h-4" />
                          <span className="font-medium flex-1 min-w-0 truncate">{option.label}</span>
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
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">태그 분류</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedTag("")}
                        className={`col-span-2 w-full text-left px-4 py-3 rounded-lg transition-all ${
                          selectedTag === ""
                            ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-green-300 hover:bg-green-50'
                        }`}
                      >
                        모든 태그
                      </button>
                      {DEFAULT_GUIDE_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setSelectedTag(tag)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                            selectedTag === tag
                              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-green-300 hover:bg-green-50'
                          }`}
                        >
                          <div className="flex items-center justify-between min-w-0">
                            <span className="font-medium truncate pr-2 text-sm">{tag}</span>
                            {selectedTag === tag && (
                              <div className="w-5 h-5 bg-white/30 rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full" />
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 필터 초기화 버튼 */}
            {(selectedCategory || selectedTag) && (
              <div className="p-4 border-t border-slate-200 bg-white">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory("");
                    setSelectedTag("");
                  }}
                  className="w-full h-11 bg-slate-50 hover:bg-slate-100"
                >
                  <X className="w-4 h-4 mr-2" />
                  필터 초기화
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
            {/* 관리자 버튼 */}
            {isLoaded && isAdmin && (
              <Link 
                href="/patient-guides/admin"
                className="fixed top-20 right-4 z-40 flex items-center gap-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg hover:bg-slate-700 transition-colors shadow-lg"
              >
                <KeyIcon className="w-4 h-4" />
                관리자
              </Link>
            )}



            {/* 인기/최신 자료 섹션 - 고정 영역 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-shrink-0">
              {/* 인기 자료 TOP 3 */}
              {popularGuides.length > 0 && (
                <Card className="p-4 bg-gradient-to-br from-white to-orange-50/30 border-orange-200/50 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                    <h3 className="text-lg font-bold text-slate-900">인기 자료 TOP 3</h3>
                  </div>
                  <div className="space-y-2">
                    {popularGuides.map((guide, index) => (
                      <Link key={guide.id} href={`/patient-guides/${guide.id}`}>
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
                              {guide.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {formatCount(guide.viewCount)}
                            </p>
                          </div>
                          {getFileIcon(guide)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}

              {/* 최신 자료 */}
              {latestGuides.length > 0 && (
                <Card className="p-4 bg-gradient-to-br from-white to-blue-50/30 border-blue-200/50 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-bold text-slate-900">최신 자료</h3>
                  </div>
                  <div className="space-y-2">
                    {latestGuides.map((guide) => (
                      <Link key={guide.id} href={`/patient-guides/${guide.id}`}>
                        <div className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-100 transition-colors group">
                          <Badge className="bg-green-500 text-white border-0 text-xs px-2 py-0.5">
                            NEW
                          </Badge>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-slate-900 line-clamp-1 group-hover:text-blue-600">
                              {guide.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(guide.createdAt).toLocaleDateString('ko-KR', {
                                month: 'numeric',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                          {getFileIcon(guide)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* 결과 통계 */}
            <div className="flex items-center justify-between flex-shrink-0 mt-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">전체 자료</h2>
                <p className="text-sm text-slate-600 mt-1">
                  총 <span className="font-semibold text-slate-900">{filteredGuides.length}</span>개의 자료
                </p>
              </div>
            </div>

            {/* 안내자료 목록 - 테이블 뷰 (스크롤 가능 영역) */}
            <div className="flex-1 overflow-y-auto mt-4">
              <div className="bg-white rounded-xl shadow-sm">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-6 py-4 font-semibold text-slate-700">제목</th>
                      <th className="text-left px-4 py-4 font-semibold text-slate-700">카테고리</th>
                      <th className="text-center px-4 py-4 font-semibold text-slate-700">타입</th>
                      <th className="text-center px-4 py-4 font-semibold text-slate-700">조회수</th>
                      <th className="text-left px-4 py-4 font-semibold text-slate-700">등록일</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredGuides.length > 0 ? (
                      filteredGuides.map((guide) => (
                        <tr key={guide.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <Link 
                              href={`/patient-guides/${guide.id}`}
                              className="hover:text-blue-600 transition-colors"
                            >
                              <div>
                                <div className="font-medium text-slate-800 flex items-center gap-2">
                                  {guide.title}
                                  {!guide.isPublished && (
                                    <Badge className="bg-yellow-100 text-yellow-700 border-0 text-xs">
                                      비공개
                                    </Badge>
                                  )}
                                  {guide.tags.includes('중요') && (
                                    <Badge className="bg-red-100 text-red-700 border-0 text-xs">
                                      중요
                                    </Badge>
                                  )}
                                  {guide.tags.includes('신규') && (
                                    <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                                      신규
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-sm text-slate-500 mt-1 line-clamp-1">{guide.description}</div>
                              </div>
                            </Link>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-sm">
                              <div className="font-medium text-slate-700">
                                {GuideCategoryLabels[guide.category]}
                              </div>
                              {guide.tags.length > 0 && (
                                <div className="text-slate-500 text-xs mt-1">
                                  {guide.tags.slice(0, 2).join(', ')}
                                  {guide.tags.length > 2 && '...'}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="flex justify-center items-center gap-1">
                              {getFileIcon(guide)}
                              <span className="text-sm text-slate-600">
                                {getFileTypeLabel(guide)}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="flex justify-center items-center gap-1 text-slate-600">
                              <Eye className="w-4 h-4" />
                              <span className="text-sm">{formatCount(guide.viewCount)}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-sm text-slate-600">
                              {new Date(guide.createdAt).toLocaleDateString('ko-KR')}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <div className="text-slate-500">
                            <DocumentTextIcon className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                            <p className="text-lg font-medium">검색 결과가 없습니다</p>
                            <p className="text-sm mt-1">다른 검색어나 필터를 시도해보세요</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* 모바일 필터 바텀시트 */}
      {showFilters && (
        <div className="lg:hidden">
          {/* 오버레이 */}
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setShowFilters(false)}
          />
          
          {/* 바텀시트 */}
          <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[80vh] overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">필터 및 정렬</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowFilters(false)}
              >
                <XMarkIcon className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="overflow-y-auto max-h-[calc(80vh-4rem)] p-4">
              {/* 검색 */}
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">검색</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="자료 제목, 태그 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              {/* 정렬 */}
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">정렬 기준</label>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as GuideSortOption)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={GuideSortOption.CUSTOM_ORDER}>기본 순서</option>
                  <option value={GuideSortOption.LATEST}>최신순</option>
                  <option value={GuideSortOption.MOST_VIEWED}>조회순</option>
                  <option value={GuideSortOption.ALPHABETICAL}>가나다순</option>
                </select>
              </div>
              
              {/* 카테고리 */}
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">카테고리</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as GuideCategory | "")}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">모든 카테고리</option>
                  {Object.entries(GuideCategoryLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              
              {/* 태그 */}
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">태그별</label>
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">모든 태그</option>
                  {DEFAULT_GUIDE_TAGS.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
              
              
              {/* 필터 초기화 버튼 */}
              {(selectedCategory || selectedTag) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory("");
                    setSelectedTag("");
                  }}
                  className="w-full"
                >
                  <X className="w-4 h-4 mr-2" />
                  필터 초기화
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
