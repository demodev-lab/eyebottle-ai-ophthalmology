"use client";

import { DocumentIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { PatientGuideFile } from "@/types/patient-guide";
import { formatFileSize } from "@/lib/patient-guide-storage";
import { cn } from "@/lib/utils";

interface FileDownloadSectionProps {
  files: PatientGuideFile[];
  onDownload: (fileUrl: string, fileName: string) => void;
}

export function FileDownloadSection({ files, onDownload }: FileDownloadSectionProps) {
  if (files.length === 0) return null;

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">첨부 파일</h2>
      <div className="space-y-3">
        {files.map((file) => (
          <div 
            key={file.id}
            className={cn(
              "flex items-center justify-between p-4 rounded-lg",
              "bg-gradient-to-r from-slate-50 to-blue-50/30",
              "hover:from-slate-100 hover:to-blue-100/30",
              "border border-slate-200/50 hover:border-blue-200/50",
              "transition-all duration-200"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <DocumentIcon className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-slate-800">{file.name}</p>
                {file.size && (
                  <p className="text-sm text-slate-500">{formatFileSize(file.size)}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => onDownload(file.url, file.name)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg",
                "bg-gradient-to-r from-blue-600 to-blue-700",
                "text-white font-medium",
                "hover:from-blue-700 hover:to-blue-800",
                "shadow-md hover:shadow-lg",
                "transition-all duration-200",
                "no-print"
              )}
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              다운로드
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}