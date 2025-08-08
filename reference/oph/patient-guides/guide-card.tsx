"use client";

import { memo } from "react";
import Link from "next/link";
import { Eye, Download, FileText, Film, Files, Star, TrendingUp, AlertCircle, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PatientGuide, GuideCategoryLabels, ContentType } from "@/types/patient-guide";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";
import { PATIENT_GUIDE_COLORS, PATIENT_GUIDE_GRADIENTS } from "@/constants/patient-guide-styles";

interface GuideCardProps {
  guide: PatientGuide;
  viewMode?: "grid" | "list";
}

export const GuideCard = memo(function GuideCard({ guide, viewMode = "grid" }: GuideCardProps) {
  const isPopular = guide.viewCount >= 100;
  const isImportant = guide.tags.includes('중요');
  const isNew = guide.tags.includes('신규');
  
  const getContentIcon = () => {
    switch (guide.contentType) {
      case ContentType.PDF:
        return <FileText className="w-5 h-5 text-red-600" />;
      case ContentType.VIDEO:
        return <Film className="w-5 h-5 text-blue-600" />;
      case ContentType.MIXED:
        return <Files className="w-5 h-5 text-purple-600" />;
    }
  };

  const categoryColors = PATIENT_GUIDE_COLORS.category[guide.primaryCategory];

  if (viewMode === "list") {
    return (
      <Link href={`/patient-guides/${guide.id}`} aria-label={`${guide.title} 자세히 보기`}>
        <Card className={cn(
          "p-4 transition-all duration-200 border",
          "hover:shadow-lg hover:border-blue-200",
          "border-slate-200",
          "focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-600"
        )}>
          <div className="flex gap-4">
            {/* 콘텐츠 타입 아이콘 */}
            <div className={cn(
              "w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0",
              `bg-${PATIENT_GUIDE_COLORS.contentType[guide.contentType].bg}`
            )}>
              {getContentIcon()}
            </div>
            
            {/* 정보 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2 flex-wrap">
                    {guide.title}
                    {!guide.isPublished && (
                      <Badge className="text-xs bg-yellow-100 text-yellow-700 border-0">
                        비공개
                      </Badge>
                    )}
                    {isImportant && (
                      <Badge className="text-xs bg-red-100 text-red-700 border-0 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        중요
                      </Badge>
                    )}
                    {isNew && (
                      <Badge className="text-xs bg-green-100 text-green-700 border-0 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        신규
                      </Badge>
                    )}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{guide.description}</p>
                </div>
                {isPopular && (
                  <Badge className="flex items-center gap-1 h-6 px-2 bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                    <TrendingUp className="w-3 h-3" />
                    인기
                  </Badge>
                )}
              </div>
              
              {/* 메타 정보 */}
              <div className="flex items-center gap-4 mt-2">
                <Badge 
                  variant="secondary"
                  className={cn(
                    "text-xs h-5 px-2 border-0",
                    `bg-${categoryColors.background} text-${categoryColors.text}`
                  )}
                >
                  {GuideCategoryLabels[guide.primaryCategory]}
                </Badge>
                {guide.secondaryCategories.slice(0, 2).map(disease => (
                  <Badge 
                    key={disease}
                    variant="secondary"
                    className="text-xs h-5 px-2 border-0 bg-slate-100 text-slate-700"
                  >
                    {disease}
                  </Badge>
                ))}
              </div>
              
              {/* 통계 */}
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-blue-500" />
                  {formatCount(guide.viewCount)}
                </span>
                <span className="flex items-center gap-1">
                  <Download className="w-3.5 h-3.5 text-emerald-500" />
                  {formatCount(guide.downloadCount)}
                </span>
                <span className="text-slate-500">
                  {new Date(guide.createdAt).toLocaleDateString('ko-KR')}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  // Grid view
  return (
    <Link href={`/patient-guides/${guide.id}`} aria-label={`${guide.title} 자세히 보기`}>
      <Card className={cn(
        "group h-full transition-all duration-200 border overflow-hidden",
        PATIENT_GUIDE_GRADIENTS.cardHover,
        "border-slate-200",
        "focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-600",
        PATIENT_GUIDE_GRADIENTS.card
      )}>
        {/* 상단 영역 */}
        <div className={cn(
          "p-4 border-b",
          `bg-gradient-to-br from-${categoryColors.background} to-${categoryColors.background}/50`
        )}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              {/* 콘텐츠 타입 아이콘 */}
              <div className={cn(
                "w-12 h-12 rounded-lg flex items-center justify-center",
                `bg-white/80 shadow-sm`
              )}>
                {getContentIcon()}
              </div>
              <div>
                <Badge 
                  variant="secondary"
                  className={cn(
                    "text-xs h-5 px-2 border",
                    `bg-white text-${categoryColors.text} border-${categoryColors.border}`
                  )}
                >
                  {GuideCategoryLabels[guide.primaryCategory]}
                </Badge>
              </div>
            </div>
            
            {/* 상태 배지 */}
            <div className="flex flex-col gap-1 items-end">
              {isPopular && (
                <Badge className="h-5 px-2 text-xs bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  인기
                </Badge>
              )}
              {isImportant && (
                <Badge className="h-5 px-2 text-xs bg-red-100 text-red-700 border-0">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  중요
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* 콘텐츠 영역 */}
        <div className="p-4">
          <h3 className={cn(
            "font-semibold mb-2 line-clamp-2 transition-colors",
            "text-slate-800 group-hover:text-blue-600"
          )}>
            {guide.title}
            {isNew && (
              <Badge className="ml-2 text-xs h-5 px-2 bg-green-100 text-green-700 border-0 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                신규
              </Badge>
            )}
          </h3>
          
          <p className="text-sm text-slate-600 mb-3 line-clamp-2">
            {guide.description}
          </p>
          
          {/* 질환 태그 */}
          {guide.secondaryCategories.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {guide.secondaryCategories.slice(0, 2).map(disease => {
                const diseaseColors = PATIENT_GUIDE_COLORS.disease[disease as keyof typeof PATIENT_GUIDE_COLORS.disease];
                return (
                  <Badge 
                    key={disease}
                    variant="secondary"
                    className={cn(
                      "text-xs h-5 px-2 border-0",
                      diseaseColors ? `bg-${diseaseColors.bg} text-${diseaseColors.text}` : "bg-slate-100 text-slate-700"
                    )}
                  >
                    {disease}
                  </Badge>
                );
              })}
              {guide.secondaryCategories.length > 2 && (
                <Badge 
                  variant="secondary"
                  className="text-xs h-5 px-2 border-0 bg-slate-100 text-slate-600"
                >
                  +{guide.secondaryCategories.length - 2}
                </Badge>
              )}
            </div>
          )}

          {/* 통계 */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-3 text-slate-600">
              <span className="flex items-center gap-1 group-hover:text-blue-600 transition-colors">
                <Eye className="w-3.5 h-3.5 text-blue-500" />
                {formatCount(guide.viewCount)}
              </span>
              <span className="flex items-center gap-1 group-hover:text-emerald-600 transition-colors">
                <Download className="w-3.5 h-3.5 text-emerald-500" />
                {formatCount(guide.downloadCount)}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              {new Date(guide.createdAt).toLocaleDateString('ko-KR')}
            </span>
          </div>
        </div>

        {!guide.isPublished && (
          <div className="absolute top-2 left-2">
            <Badge className="text-xs bg-yellow-400/90 text-yellow-800 border-0 shadow-sm">
              비공개
            </Badge>
          </div>
        )}
      </Card>
    </Link>
  );
});