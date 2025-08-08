"use client";

import { EyeIcon, ArrowDownTrayIcon, PrinterIcon, ShareIcon } from "@heroicons/react/24/outline";
import { PatientGuide, GuideCategoryLabels } from "@/types/patient-guide";
import { PATIENT_GUIDE_COLORS } from "@/constants/patient-guide-styles";
import { cn } from "@/lib/utils";

interface GuideHeaderProps {
  guide: PatientGuide;
  onPrint: () => void;
  onShare: () => void;
}

export function GuideHeader({ guide, onPrint, onShare }: GuideHeaderProps) {
  const categoryColor = PATIENT_GUIDE_COLORS.category[guide.primaryCategory];
  
  return (
    <div className="mb-8">
      <div className="flex items-start justify-between mb-4">
        <h1 className="text-3xl font-bold text-slate-800">{guide.title}</h1>
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={onPrint}
            className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="인쇄"
          >
            <PrinterIcon className="w-5 h-5" />
          </button>
          <button
            onClick={onShare}
            className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="공유"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <p className="text-lg text-slate-600 mb-4">{guide.description}</p>
      
      {/* 카테고리 및 태그 */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span 
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{
            backgroundColor: `rgb(${categoryColor.background === 'amber-50' ? '254 251 235' : 
                              categoryColor.background === 'green-50' ? '240 253 244' :
                              categoryColor.background === 'purple-50' ? '250 245 255' :
                              categoryColor.background === 'red-50' ? '254 242 242' :
                              categoryColor.background === 'indigo-50' ? '238 242 255' :
                              '239 246 255'})`,
            color: `rgb(${categoryColor.text === 'amber-700' ? '217 119 6' :
                         categoryColor.text === 'green-700' ? '21 128 61' :
                         categoryColor.text === 'purple-700' ? '126 34 206' :
                         categoryColor.text === 'red-700' ? '185 28 28' :
                         categoryColor.text === 'indigo-700' ? '67 56 202' :
                         '29 78 216'})`
          }}
        >
          {GuideCategoryLabels[guide.primaryCategory]}
        </span>
        {guide.secondaryCategories.map((cat) => (
          <span key={cat} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
            {cat}
          </span>
        ))}
        {guide.tags.map((tag) => (
          <span key={tag} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-full text-sm">
            #{tag}
          </span>
        ))}
      </div>
      
      {/* 통계 정보 */}
      <div className="flex items-center gap-6 text-sm text-slate-500">
        <div className="flex items-center gap-1">
          <EyeIcon className="w-4 h-4" />
          <span>조회수 {guide.viewCount.toLocaleString()}회</span>
        </div>
        <div className="flex items-center gap-1">
          <ArrowDownTrayIcon className="w-4 h-4" />
          <span>다운로드 {guide.downloadCount.toLocaleString()}회</span>
        </div>
        <div>
          등록일: {new Date(guide.createdAt).toLocaleDateString('ko-KR')}
        </div>
      </div>
    </div>
  );
}