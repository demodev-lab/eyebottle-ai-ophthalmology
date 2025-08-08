"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { incrementCartoonCount, checkAdminAuth } from "@/lib/cartoon-storage";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { DetailHeader } from "@/components/cartoons/detail/detail-header";
import { ImageViewer } from "@/components/cartoons/detail/image-viewer";
import { CommentSection } from "@/components/cartoons/detail/comment-section";
import { InfoSidebar } from "@/components/cartoons/detail/info-sidebar";
import { useCartoonDetail } from "@/hooks/use-cartoon-detail";

export default function CartoonDetailPage() {
  const params = useParams();
  const cartoonId = params.id as string;
  
  const { cartoon, comments, relatedCartoons, loading, setComments } = useCartoonDetail(cartoonId);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  useEffect(() => {
    setIsAdminAuth(checkAdminAuth());
  }, []);


  const handlePrint = async () => {
    if (!cartoon) return;
    
    incrementCartoonCount(cartoonId, "printCount");
    
    // 디버깅: 이미지 URL 확인
    console.log("인쇄할 이미지들:", cartoon.images.map(img => img.url));
    
    // 모든 이미지 로드 대기
    const printImages = document.querySelectorAll('.print-only img');
    console.log("찾은 인쇄용 이미지 수:", printImages.length);
    
    if (printImages.length === 0) {
      console.error("인쇄용 이미지를 찾을 수 없습니다!");
      // 이미지가 없어도 인쇄 시도
      window.print();
      return;
    }
    
    const imageLoadPromises = Array.from(printImages).map((img, index) => {
      return new Promise((resolve) => {
        const imgElement = img as HTMLImageElement;
        console.log(`이미지 ${index + 1} 상태:`, {
          src: imgElement.src,
          complete: imgElement.complete,
          naturalWidth: imgElement.naturalWidth,
          naturalHeight: imgElement.naturalHeight
        });
        
        if (imgElement.complete && imgElement.naturalWidth > 0) {
          resolve(true);
        } else {
          imgElement.onload = () => {
            console.log(`이미지 ${index + 1} 로드 완료`);
            resolve(true);
          };
          imgElement.onerror = () => {
            console.error(`이미지 ${index + 1} 로드 실패:`, imgElement.src);
            resolve(false);
          };
        }
      });
    });
    
    try {
      await Promise.all(imageLoadPromises);
      console.log("모든 이미지 로드 완료, 인쇄 시작");
      // 잠시 대기하여 브라우저가 렌더링을 완료하도록 함
      setTimeout(() => {
        window.print();
      }, 100);
    } catch (error) {
      console.error("이미지 로드 중 오류:", error);
      window.print(); // 오류가 있어도 인쇄 시도
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" text="만화를 불러오는 중..." />
      </div>
    );
  }

  if (!cartoon) {
    return null;
  }

  return (
    <div className="space-y-6 cartoon-detail-page">
      {/* 인쇄 모드 - 이미지만 표시 (최상위에 배치) */}
      <div className="print-only">
        {cartoon.images.map((image, index) => (
          <img
            key={image.id}
            src={image.url}
            alt={`${cartoon.title} - ${index + 1}`}
            className="w-full h-auto object-contain"
            loading="eager"
            crossOrigin="anonymous"
            onError={(e) => {
              console.error(`이미지 로드 실패: ${image.url}`);
              const target = e.target as HTMLImageElement;
              target.src = '/eyebottle-logo.png';
            }}
          />
        ))}
      </div>
      
      {/* 페이지 헤더 */}
      <DetailHeader cartoon={cartoon} onPrint={handlePrint} />

      {/* 메인 콘텐츠 */}
      <div className="grid lg:grid-cols-3 gap-6 print:block">
        {/* 왼쪽: 만화 뷰어 */}
        <div className="lg:col-span-2 space-y-6 main-content print:col-span-3">
          <ImageViewer 
            title={cartoon.title}
            images={cartoon.images}
            thumbnail={cartoon.thumbnail}
          />

          {/* 댓글 섹션 */}
          <CommentSection
            cartoonId={cartoonId}
            comments={comments}
            onCommentsUpdate={setComments}
            isAdminAuth={isAdminAuth}
          />
        </div>

        {/* 오른쪽: 정보 사이드바 */}
        <InfoSidebar cartoon={cartoon} relatedCartoons={relatedCartoons} />
      </div>
    </div>
  );
}