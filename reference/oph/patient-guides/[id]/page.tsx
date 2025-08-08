"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  getGuideById, 
  incrementViewCount, 
  incrementDownloadCount,
} from "@/lib/patient-guide-storage";
import { PatientGuide, ContentType } from "@/types/patient-guide";
import { cn } from "@/lib/utils";
import { PATIENT_GUIDE_GRADIENTS } from "@/constants/patient-guide-styles";
import { GuideDetailSkeleton } from "@/components/patient-guides/detail/guide-detail-skeleton";
import { GuideNavigation } from "@/components/patient-guides/detail/guide-navigation";
import { GuideHeader } from "@/components/patient-guides/detail/guide-header";
import { FileDownloadSection } from "@/components/patient-guides/detail/file-download-section";
import { VideoSection } from "@/components/patient-guides/detail/video-section";
import { PdfPreviewSection } from "@/components/patient-guides/detail/pdf-preview-section";
import { GuideDisclaimer } from "@/components/patient-guides/detail/guide-disclaimer";

export default function PatientGuideDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [guide, setGuide] = useState<PatientGuide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGuide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadGuide = async () => {
    setLoading(true);
    const guideData = getGuideById(id);
    
    if (!guideData) {
      router.push("/patient-guides");
      return;
    }

    // 조회수 증가
    incrementViewCount(id);
    
    setGuide(guideData);
    setLoading(false);
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    // 다운로드 수 증가
    incrementDownloadCount(id);
    
    // 파일 다운로드
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: guide?.title,
          text: guide?.description,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // 클립보드에 복사
      navigator.clipboard.writeText(window.location.href);
      alert('링크가 클립보드에 복사되었습니다.');
    }
  };

  if (loading) {
    return <GuideDetailSkeleton />;
  }

  if (!guide) {
    return null;
  }

  return (
    <div className={cn("min-h-screen py-8", PATIENT_GUIDE_GRADIENTS.page)}>
      <div className="max-w-4xl mx-auto px-4">
        {/* 상단 네비게이션 */}
        <GuideNavigation />

        {/* 메인 콘텐츠 */}
        <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-8">
          {/* 헤더 섹션 */}
          <GuideHeader 
            guide={guide}
            onPrint={handlePrint}
            onShare={handleShare}
          />

          {/* 콘텐츠 섹션 */}
          <div className="border-t border-slate-200 pt-8">
            {/* 파일 다운로드 섹션 */}
            <FileDownloadSection 
              files={guide.files}
              onDownload={handleDownload}
            />

            {/* YouTube 비디오 섹션 */}
            {guide.youtubeUrl && (
              <VideoSection 
                youtubeUrl={guide.youtubeUrl}
                title={guide.title}
              />
            )}

            {/* PDF 미리보기 섹션 */}
            {guide.contentType === ContentType.PDF && guide.files[0]?.url && (
              <PdfPreviewSection pdfUrl={guide.files[0].url} />
            )}
          </div>
        </div>

        {/* 하단 안내 */}
        <GuideDisclaimer />
      </div>

      {/* 인쇄용 스타일 */}
      <style jsx>{`
        @media print {
          body {
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}