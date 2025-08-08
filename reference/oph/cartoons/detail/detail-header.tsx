"use client";

import { Share2, Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { incrementCartoonCount } from "@/lib/cartoon-storage";
import { Cartoon } from "@/types/cartoon";
import { pdf } from "@react-pdf/renderer";
import { CartoonPDFDocument } from "@/components/cartoons/CartoonPDFExport";

interface DetailHeaderProps {
  cartoon: Cartoon;
  onPrint: () => void;
}

export function DetailHeader({ cartoon, onPrint }: DetailHeaderProps) {
  const handleShare = async () => {
    const shareData = {
      title: cartoon.title,
      text: cartoon.description || "",
      url: window.location.href,
    };
    
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("링크가 클립보드에 복사되었습니다.");
      }
    } catch (error) {
      console.error("공유 실패:", error);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      incrementCartoonCount(cartoon.id, "downloadCount");
      
      const doc = <CartoonPDFDocument cartoon={cartoon} />;
      const blob = await pdf(doc).toBlob();
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cartoon.title}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF 생성 실패:", error);
      alert("PDF 생성에 실패했습니다.");
    }
  };

  return (
    <div className="flex items-center justify-between mb-6 print:hidden">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{cartoon.title}</h1>
        <p className="text-base text-slate-600 mt-1">
          {cartoon.description || '안과 만화 상세보기'}
        </p>
      </div>
      
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          onClick={handleShare}
          className="h-11 px-5 text-base font-medium border-slate-200 hover:bg-slate-50"
        >
          <Share2 className="w-5 h-5 mr-2" />
          공유
        </Button>
        <Button 
          variant="outline" 
          onClick={onPrint}
          className="h-11 px-5 text-base font-medium border-slate-200 hover:bg-slate-50"
        >
          <Printer className="w-5 h-5 mr-2" />
          인쇄
        </Button>
        <Button 
          onClick={handleDownloadPDF}
          className="h-11 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
        >
          <Download className="w-5 h-5 mr-2" />
          PDF 저장
        </Button>
      </div>
    </div>
  );
}