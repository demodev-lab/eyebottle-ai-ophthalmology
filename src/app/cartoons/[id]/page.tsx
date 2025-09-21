"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  Share2,
  MessageSquare,
  FilmIcon,
  ZoomIn,
  ZoomOut,
  BookOpen,
  Info,
  Layers,
  Scroll,
  Maximize2,
  Minimize2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  getCartoonById,
  incrementViewCount,
  getCommentsByCartoonId,
  createComment,
  deleteComment,
  getPublicCartoons,
} from "@/lib/supabase/cartoons";
import type { Tables } from "@/database.types";
import { useAdmin } from "@/hooks/use-admin";
import { CartoonDetailSkeleton } from "@/components/cartoons/cartoon-skeleton";

type EyeCartoon = Tables<'eye_cartoons'>;
type Comment = Tables<'comments'>;

export default function CartoonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const cartoonId = params.id as string;

  const [cartoon, setCartoon] = useState<EyeCartoon | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [relatedCartoons, setRelatedCartoons] = useState<EyeCartoon[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [readProgress, setReadProgress] = useState(0);
  const [viewMode, setViewMode] = useState<'page' | 'scroll'>('page');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  
  // Clerk 관리자 권한 확인
  const { isAdmin, isLoaded } = useAdmin();
  
  // 댓글 작성 폼
  const [commentForm, setCommentForm] = useState({
    nickname: "",
    content: "",
  });
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);

  // 조회수 증가 중복 방지를 위한 ref
  const viewCountIncremented = useRef(false);

  useEffect(() => {
    // cartoonId가 변경될 때마다 조회수 증가 플래그 초기화
    viewCountIncremented.current = false;
    loadCartoonData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartoonId]);

  // 이미지 프리로딩
  useEffect(() => {
    if (cartoon?.cartoons_url && cartoon.cartoons_url.length > 0) {
      // 다음 2장의 이미지를 미리 로드
      const preloadImages = () => {
        for (let i = 1; i <= 2; i++) {
          const nextIndex = currentImageIndex + i;
          if (nextIndex < cartoon.cartoons_url!.length) {
            const img = new Image();
            img.src = cartoon.cartoons_url![nextIndex];
          }
        }
      };
      preloadImages();
    }
  }, [currentImageIndex, cartoon]);

  const loadCartoonData = async () => {
    setLoading(true);
    try {
      console.log('📖 만화 상세 데이터 로드 시작:', cartoonId);
      
      // 만화 데이터 로드
      const cartoonData = await getCartoonById(cartoonId);
      if (!cartoonData) {
        console.log('❌ 만화를 찾을 수 없음, /cartoons로 리다이렉트');
        router.push("/cartoons");
        return;
      }
      
      setCartoon(cartoonData);
      console.log('✅ 만화 데이터 로드 완료:', cartoonData.title);

      // 조회수 증가 (한 번만 실행)
      if (!viewCountIncremented.current) {
        await incrementViewCount(cartoonId);
        viewCountIncremented.current = true;
      }
      
      // 댓글 로드
      const cartoonComments = await getCommentsByCartoonId(cartoonId);
      setComments(cartoonComments);
      console.log('✅ 댓글 로드 완료:', cartoonComments.length, '개');
      
      // 관련 만화 로드 (같은 태그를 가진 만화)
      const allCartoons = await getPublicCartoons({ limit: 20 });
      const related = allCartoons
        .filter(c => {
          if (c.id === cartoonId) return false;
          
          // 전문분야나 증상 태그가 겹치는 만화 찾기
          const hasCommonSubSpecialty = cartoonData.sub_specialty && c.sub_specialty &&
            cartoonData.sub_specialty.some(tag => c.sub_specialty!.includes(tag));
          const hasCommonSymptom = cartoonData.symptom && c.symptom &&
            cartoonData.symptom.some(tag => c.symptom!.includes(tag));
          
          return hasCommonSubSpecialty || hasCommonSymptom;
        })
        .slice(0, 4);
      setRelatedCartoons(related);
      console.log('✅ 관련 만화 로드 완료:', related.length, '개');
      
    } catch (error) {
      console.error("❌ 만화 로드 실패:", error);
      router.push("/cartoons");
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousImage = () => {
    if (cartoon && cartoon.cartoons_url && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
      updateReadProgress(currentImageIndex - 1);
    }
  };

  const handleNextImage = () => {
    if (cartoon && cartoon.cartoons_url && currentImageIndex < cartoon.cartoons_url.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
      updateReadProgress(currentImageIndex + 1);
    }
  };

  const updateReadProgress = (index: number) => {
    if (cartoon && cartoon.cartoons_url) {
      const progress = ((index + 1) / cartoon.cartoons_url.length) * 100;
      setReadProgress(progress);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (!isFullscreen) {
    }
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === 'page' ? 'scroll' : 'page');
    if (viewMode === 'page') {
      // 스크롤 모드로 전환 시 전체 화면 권장
      setIsFullscreen(true);
      setShowSidebar(false);
    }
  };

  // 터치 이벤트 핸들러
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && cartoon?.cartoons_url && currentImageIndex < cartoon.cartoons_url.length - 1) {
      handleNextImage();
    }
    if (isRightSwipe && currentImageIndex > 0) {
      handlePreviousImage();
    }
  };

  const handleDownloadImages = () => {
    if (!cartoon || !cartoon.cartoons_url || cartoon.cartoons_url.length === 0) return;
    
    try {
      // 각 이미지를 새 창에서 열어서 다운로드할 수 있도록 함
      cartoon.cartoons_url.forEach((imageUrl, index) => {
        const a = document.createElement("a");
        a.href = imageUrl;
        a.download = `${cartoon.title}_${index + 1}.jpg`;
        a.target = "_blank";
        a.click();
      });
    } catch (error) {
      console.error("이미지 다운로드 실패:", error);
      alert("이미지 다운로드에 실패했습니다.");
    }
  };

  const handleShare = async () => {
    if (!cartoon) return;
    
    const shareData = {
      title: cartoon.title,
      text: cartoon.description || "",
      url: window.location.href,
    };
    
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // 클립보드에 복사
        await navigator.clipboard.writeText(window.location.href);
        alert("링크가 클립보드에 복사되었습니다.");
      }
    } catch (error) {
      console.error("공유 실패:", error);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!commentForm.nickname.trim() || !commentForm.content.trim()) {
      alert("닉네임과 내용을 모두 입력해주세요.");
      return;
    }
    
    setIsCommentSubmitting(true);
    try {
      console.log('💬 댓글 생성 시작:', {
        cartoon_id: cartoonId,
        nickname: commentForm.nickname.trim(),
      });
      
      const newComment = await createComment({
        cartoon_id: cartoonId,
        nickname: commentForm.nickname.trim(),
        content: commentForm.content.trim(),
      });
      
      setComments([newComment, ...comments]);
      setCommentForm({ nickname: "", content: "" });
      console.log('✅ 댓글 생성 완료:', newComment.id);
      alert("댓글이 등록되었습니다.");
    } catch (error) {
      console.error("❌ 댓글 등록 실패:", error);
      alert("댓글 등록에 실패했습니다.");
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    
    try {
      console.log('🗑️ 댓글 삭제 시작:', commentId);
      await deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
      console.log('✅ 댓글 삭제 완료:', commentId);
    } catch (error) {
      console.error("❌ 댓글 삭제 실패:", error);
      alert("댓글 삭제에 실패했습니다.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <CartoonDetailSkeleton />
        </div>
      </div>
    );
  }

  if (!cartoon) {
    return null;
  }

  const currentImageUrl = cartoon?.cartoons_url?.[currentImageIndex];

  return (
    <div className={`min-h-screen ${isFullscreen ? 'fixed inset-0 z-50 bg-black' : 'bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40'}`}>
      {/* 인쇄 모드 - 이미지만 표시 (최상위에 배치) */}
      <div className="print-only hidden print:block">
        {cartoon.cartoons_url?.map((imageUrl, index) => (
          <img
            key={`print-${index}`}
            src={imageUrl}
            alt={`${cartoon.title} - ${index + 1}`}
            className="w-full h-auto object-contain"
            loading="eager"
            crossOrigin="anonymous"
            onError={(e) => {
              console.error(`이미지 로드 실패: ${imageUrl}`);
              const target = e.target as HTMLImageElement;
              // 대체 이미지 표시
              target.src = '/eyebottle-logo.png';
            }}
          />
        )) || []}
      </div>
      
      {/* 전체 화면 모드 헤더 */}
      {isFullscreen && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent p-4 print:hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-white">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h2 className="text-lg font-semibold">{cartoon.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleViewMode}
                className="text-white hover:bg-white/20"
              >
                {viewMode === 'page' ? <Scroll className="w-4 h-4 mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
                {viewMode === 'page' ? '스크롤 뷰' : '페이지 뷰'}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/20"
              >
                <Minimize2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* 일반 모드 헤더 */}
      {!isFullscreen && (
      <div className="max-w-7xl mx-auto px-6 py-8 print:hidden">
        {/* 브레드크럼 */}
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-6">
          <Link href="/cartoons" className="hover:text-blue-600">만화 갤러리</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-900 font-medium">{cartoon.title}</span>
        </div>
        
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{cartoon.title}</h1>
            <p className="text-sm text-slate-600">{cartoon.description || '안과 만화 상세보기'}</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* 필수 버튼만 유지 */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleViewMode}
            >
              {viewMode === 'page' ? <Scroll className="w-4 h-4 mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
              {viewMode === 'page' ? '스크롤' : '페이지'}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFullscreen}
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleShare}
              size="sm"
            >
              <Share2 className="w-4 h-4" />
            </Button>
            
            <Button 
              onClick={handleDownloadImages}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              저장
            </Button>
          </div>
        </div>
        
        {/* 읽기 진행도 바 */}
        {cartoon.cartoons_url && cartoon.cartoons_url.length > 1 && (
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${readProgress || ((currentImageIndex + 1) / cartoon.cartoons_url.length * 100)}%` }}
            />
          </div>
        )}
      </div>
      )}

      {/* 메인 콘텐츠 */}
      <div className={`${isFullscreen ? 'h-screen overflow-auto' : 'max-w-7xl mx-auto px-6'}`}>
        {/* 스크롤 뷰 모드 */}
        {viewMode === 'scroll' && (
          <div className={`${isFullscreen ? 'pt-20 pb-20' : ''}`}>
            <div className={`${isFullscreen ? 'max-w-4xl mx-auto' : 'lg:grid lg:grid-cols-3 lg:gap-6'}`}>
              <div className={`${isFullscreen ? '' : 'lg:col-span-2'}`}>
                <Card className={`${isFullscreen ? 'border-0 bg-transparent shadow-none' : 'border-0 shadow-xl bg-white'} overflow-hidden`}>
                  <CardContent className="p-0">
                    <div className="space-y-0">
                      {cartoon.cartoons_url?.map((imageUrl, index) => (
                        <div key={index} className="relative">
                          <img
                            src={imageUrl}
                            alt={`${cartoon.title} - ${index + 1}`}
                            className={`w-full ${isFullscreen ? 'max-w-4xl mx-auto' : ''}`}
                            loading="lazy"
                            onLoad={() => {
                              if (index === cartoon.cartoons_url!.length - 1) {
                                setReadProgress(100);
                              }
                            }}
                          />
                          {/* 페이지 번호 */}
                          <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                            {index + 1} / {cartoon.cartoons_url!.length}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* 사이드바 - 스크롤 모드에서 일반 화면일 때만 표시 */}
              {!isFullscreen && (
                <div className="lg:col-span-1 space-y-6 mt-6 lg:mt-0">
                  {/* 기존 사이드바 콘텐츠는 나중에 추가 */}
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* 페이지 뷰 모드 */}
        {viewMode === 'page' && (
        <div className={`${isFullscreen ? 'h-full flex items-center justify-center' : 'grid lg:grid-cols-3 gap-8'} print:block`}>
          {/* 왼쪽: 만화 뷰어 */}
          <div className={`${isFullscreen ? 'w-full h-full' : 'lg:col-span-2'} main-content print:col-span-3`}>
            <Card className={`${isFullscreen ? 'h-full border-0 bg-transparent shadow-none' : 'border border-slate-200 bg-white'} overflow-hidden print:shadow-none print:border-0`}>
              <CardContent className="p-0 h-full">
                {/* 이미지 뷰어 */}
                <div className={`relative ${isFullscreen ? 'h-full bg-black' : 'bg-slate-100'} cartoon-images print:bg-white`}>
                {cartoon.cartoons_url && cartoon.cartoons_url.length > 0 ? (
                  <>
                    {/* 이미지 뷰어 */}
                    <div 
                      className={`${isFullscreen ? 'h-full' : 'aspect-[4/5]'} flex items-center justify-center print:hidden relative overflow-hidden`}
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleTouchEnd}
                    >
                      <img
                        src={currentImageUrl || ""}
                        alt={`${cartoon.title} - ${currentImageIndex + 1}`}
                        className="max-w-full max-h-full object-contain transition-transform duration-300"
                        style={{ transform: `scale(${zoomLevel})` }}
                      />
                      
                      {/* 줌 컨트롤 */}
                      <div className="absolute top-4 right-4 flex gap-2 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleZoomIn}
                          disabled={zoomLevel >= 3}
                          className="h-8 w-8 p-0"
                        >
                          <ZoomIn className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleResetZoom}
                          className="h-8 px-2 text-xs"
                        >
                          {Math.round(zoomLevel * 100)}%
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleZoomOut}
                          disabled={zoomLevel <= 0.5}
                          className="h-8 w-8 p-0"
                        >
                          <ZoomOut className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* 네비게이션 버튼 */}
                    {cartoon.cartoons_url.length > 1 && viewMode === 'page' && (
                      <div className="navigation-buttons print:hidden">
                        <button
                          onClick={handlePreviousImage}
                          disabled={currentImageIndex === 0}
                          className={`absolute left-4 top-1/2 -translate-y-1/2 ${isFullscreen ? 'bg-black/50 hover:bg-black/70' : 'bg-white/90 hover:bg-white'} backdrop-blur-sm rounded-full p-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-110`}
                        >
                          <ChevronLeft className={`w-6 h-6 ${isFullscreen ? 'text-white' : 'text-slate-700'}`} />
                        </button>
                        <button
                          onClick={handleNextImage}
                          disabled={currentImageIndex === cartoon.cartoons_url.length - 1}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 ${isFullscreen ? 'bg-black/50 hover:bg-black/70' : 'bg-white/90 hover:bg-white'} backdrop-blur-sm rounded-full p-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-110`}
                        >
                          <ChevronRight className={`w-6 h-6 ${isFullscreen ? 'text-white' : 'text-slate-700'}`} />
                        </button>
                      </div>
                    )}
                    
                    {/* 페이지 인디케이터 */}
                    {cartoon.cartoons_url.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm print:hidden">
                        {currentImageIndex + 1} / {cartoon.cartoons_url.length}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="aspect-[4/5] flex items-center justify-center">
                    <FilmIcon className="w-24 h-24 text-slate-300" />
                  </div>
                )}
              </div>
              
              {/* 썸네일 리스트 */}
              {cartoon.cartoons_url && cartoon.cartoons_url.length > 1 && (
                <div className="thumbnail-list print:hidden">
                <div className="p-6 border-t bg-slate-50">
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {cartoon.cartoons_url.map((imageUrl, index) => (
                      <button
                        key={`thumbnail-${index}`}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border-2 transition-all transform hover:scale-105 ${
                          index === currentImageIndex
                            ? "border-blue-500 shadow-xl ring-4 ring-blue-500/30"
                            : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                        }`}
                      >
                        <img
                          src={imageUrl}
                          alt={`썸네일 ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 댓글 섹션 */}
          <Card className="border-0 shadow-xl bg-white comment-section print:hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-slate-600" />
                  댓글 ({comments.length})
                </h3>
              </div>
              
              <Separator />
              
              {/* 댓글 작성 폼 (로그인 기능 구현 전까지는 모든 사용자가 작성 가능) */}
              <form onSubmit={handleCommentSubmit} className="space-y-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 p-6 rounded-2xl border border-blue-100">
                <div>
                  <Label htmlFor="nickname" className="text-base font-semibold text-slate-700">닉네임</Label>
                  <Input
                    id="nickname"
                    value={commentForm.nickname}
                    onChange={(e) => setCommentForm({ ...commentForm, nickname: e.target.value })}
                    placeholder="닉네임을 입력하세요"
                    maxLength={20}
                    className="mt-2 h-12 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <Label htmlFor="content" className="text-base font-semibold text-slate-700">내용</Label>
                  <Textarea
                    id="content"
                    value={commentForm.content}
                    onChange={(e) => setCommentForm({ ...commentForm, content: e.target.value })}
                    placeholder="댓글을 입력하세요"
                    rows={3}
                    maxLength={500}
                    className="mt-2 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isCommentSubmitting}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
                >
                  {isCommentSubmitting ? "등록 중..." : "댓글 등록"}
                </Button>
              </form>
              
              <Separator />
              
              {/* 댓글 목록 */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 text-base">첫 번째 댓글을 남겨주세요!</p>
                  </div>
                ) : (
                  comments.map(comment => (
                    <div key={comment.id} className="bg-white rounded-xl p-6 hover:shadow-md transition-all duration-300 border border-slate-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-base text-slate-800">{comment.nickname}</p>
                            <p className="text-sm text-slate-500">
                              {new Date(comment.created_at).toLocaleString('ko-KR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <p className="text-base text-slate-700 leading-relaxed">{comment.content}</p>
                        </div>
                        {isLoaded && isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-4"
                          >
                            삭제
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 오른쪽: 정보 사이드바 */}
        <div className="space-y-6 sidebar print:hidden">
          {/* 만화 정보 */}
          <Card className="border-0 shadow-xl bg-white">
            <CardContent className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-slate-800">만화 정보</h2>
              
              {cartoon.description && (
                <p className="text-slate-600">{cartoon.description}</p>
              )}
              
              {/* 태그 */}
              <div className="flex flex-wrap gap-2">
                {/* 전문분야 태그 */}
                {cartoon.sub_specialty?.map(specialty => (
                  <Badge 
                    key={`specialty-${specialty}`}
                    variant="secondary"
                    className="h-8 px-3 text-sm font-medium bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {specialty}
                  </Badge>
                ))}
                {/* 증상 태그 */}
                {cartoon.symptom?.map(symptom => (
                  <Badge 
                    key={`symptom-${symptom}`}
                    variant="secondary"
                    className="h-8 px-3 text-sm font-medium bg-green-50 text-green-700 border-green-200"
                  >
                    {symptom}
                  </Badge>
                ))}
              </div>
              
              {/* 통계 */}
              <div className="grid grid-cols-1 gap-4 pt-4 border-t border-slate-200 stats-section">
                <div className="text-center group cursor-pointer">
                  <div className="flex items-center justify-center mb-2">
                    <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                      <Eye className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{(cartoon.view_count || 0).toLocaleString()}</p>
                  <p className="text-sm text-slate-500">조회수</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 관련 지식 섹션 - 새로 추가 */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                관련 의학 정보
              </h3>
              
              <div className="space-y-3">
                {/* 전문분야 관련 정보 */}
                {cartoon.sub_specialty && cartoon.sub_specialty.length > 0 && (
                  <div className="p-4 bg-white/80 backdrop-blur-sm rounded-lg">
                    <h4 className="font-medium text-sm text-slate-700 mb-2 flex items-center gap-2">
                      <Info className="w-4 h-4 text-blue-500" />
                      전문분야 정보
                    </h4>
                    <div className="space-y-2">
                      {cartoon.sub_specialty.map(specialty => (
                        <div key={specialty} className="text-sm text-slate-600">
                          <span className="font-medium">{specialty}:</span>
                          <p className="text-xs mt-1 text-slate-500">
                            {specialty === '백내장' && '수정체가 혼탁해져 시야가 흐려지는 질환'}
                            {specialty === '녹내장' && '안압 상승으로 시신경이 손상되는 질환'}
                            {specialty === '망막' && '눈의 가장 안쪽 신경조직 관련 질환'}
                            {specialty === '각막' && '눈의 가장 바깥쪽 투명한 조직 관련 질환'}
                            {specialty === '소아안과' && '어린이 눈 건강과 시력 발달 관련'}
                            {specialty === '성형안과' && '눈꺼풀 및 눈 주변 미용 관련'}
                            {specialty === '근시교정' && '근시, 원시, 난시 교정 관련'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* 증상 관련 정보 */}
                {cartoon.symptom && cartoon.symptom.length > 0 && (
                  <div className="p-4 bg-white/80 backdrop-blur-sm rounded-lg">
                    <h4 className="font-medium text-sm text-slate-700 mb-2">주요 증상</h4>
                    <ul className="space-y-1">
                      {cartoon.symptom.map(symptom => (
                        <li key={symptom} className="text-sm text-slate-600 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 관련 만화 */}
          {relatedCartoons.length > 0 && (
            <Card className="border-0 shadow-xl bg-white related-cartoons">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">관련 만화</h3>
                <div className="space-y-3">
                  {relatedCartoons.map(related => (
                    <Link
                      key={related.id}
                      href={`/cartoons/${related.id}`}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg overflow-hidden flex-shrink-0">
                        {related.cartoons_url && related.cartoons_url.length > 0 ? (
                          <img
                            src={related.cartoons_url[0]}
                            alt={related.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FilmIcon className="w-8 h-8 text-blue-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-slate-800 line-clamp-2">
                          {related.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          조회 {(related.view_count || 0).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
        )}
      </div>
    </div>
  );
}