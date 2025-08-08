"use client";

import { DocumentTextIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

interface PdfPreviewSectionProps {
  pdfUrl: string;
}

export function PdfPreviewSection({ pdfUrl }: PdfPreviewSectionProps) {
  return (
    <div className="mb-8 no-print">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
          <DocumentTextIcon className="w-4 h-4 text-blue-600" />
        </div>
        문서 미리보기
      </h2>
      <div className={cn(
        "rounded-xl overflow-hidden shadow-lg",
        "border border-slate-200/50",
        "bg-gradient-to-br from-slate-50 to-blue-50/30"
      )}>
        <iframe
          src={pdfUrl}
          className="w-full h-[600px]"
          title="PDF 미리보기"
        />
      </div>
      <p className="text-sm text-slate-500 mt-3 flex items-start gap-2">
        <span className="text-blue-500 mt-0.5">💡</span>
        <span>미리보기가 표시되지 않는 경우 다운로드 버튼을 클릭하여 파일을 확인하세요.</span>
      </p>
    </div>
  );
}