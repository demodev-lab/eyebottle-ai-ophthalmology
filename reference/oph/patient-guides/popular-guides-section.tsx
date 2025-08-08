"use client";

import Link from "next/link";
import { TrendingUp, Eye, Download, Crown, FileText, Film, Files } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PatientGuide, ContentType } from "@/types/patient-guide";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";
import { PATIENT_GUIDE_COLORS } from "@/constants/patient-guide-styles";

interface PopularGuidesSectionProps {
  guides: PatientGuide[];
}

export function PopularGuidesSection({ guides }: PopularGuidesSectionProps) {
  // 조회수 기준 상위 3개
  const popularGuides = guides
    .filter(g => g.isPublished)
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 3);

  if (popularGuides.length === 0) return null;

  const getContentIcon = (contentType: ContentType) => {
    switch (contentType) {
      case ContentType.PDF:
        return <FileText className="w-4 h-4 text-red-600" />;
      case ContentType.VIDEO:
        return <Film className="w-4 h-4 text-blue-600" />;
      case ContentType.MIXED:
        return <Files className="w-4 h-4 text-purple-600" />;
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-6 h-6 text-orange-500" />
        <h2 className="text-xl font-semibold text-slate-800">인기 자료</h2>
        <Badge className="bg-orange-100 text-orange-700 border-0">
          TOP 3
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {popularGuides.map((guide, index) => {
          const categoryColors = PATIENT_GUIDE_COLORS.category[guide.primaryCategory];
          
          return (
            <Link key={guide.id} href={`/patient-guides/${guide.id}`}>
              <Card className={cn(
                "relative h-full p-5 transition-all duration-200 overflow-hidden group",
                "hover:shadow-xl hover:-translate-y-1",
                "border-slate-200 hover:border-orange-300",
                index === 0 && "ring-2 ring-orange-400 bg-gradient-to-br from-orange-50 via-white to-yellow-50"
              )}>
                {/* 랭킹 표시 */}
                <div className="absolute top-3 right-3">
                  {index === 0 ? (
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                      <Crown className="w-6 h-6 text-white" />
                    </div>
                  ) : (
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg",
                      index === 1 ? "bg-slate-200 text-slate-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {index + 1}
                    </div>
                  )}
                </div>

                {/* 콘텐츠 */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    {getContentIcon(guide.contentType)}
                    <Badge 
                      variant="secondary"
                      className={cn(
                        "text-xs h-5 px-2 border-0",
                        `bg-${categoryColors.background} text-${categoryColors.text}`
                      )}
                    >
                      {guide.primaryCategory.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <h3 className={cn(
                    "font-semibold line-clamp-2 transition-colors",
                    "text-slate-800 group-hover:text-orange-600"
                  )}>
                    {guide.title}
                  </h3>

                  <p className="text-sm text-slate-600 line-clamp-2">
                    {guide.description}
                  </p>

                  {/* 통계 */}
                  <div className="flex items-center gap-3 text-sm pt-2">
                    <span className="flex items-center gap-1 text-slate-600">
                      <Eye className="w-4 h-4 text-blue-500" />
                      <strong className="text-blue-600">{formatCount(guide.viewCount)}</strong>
                    </span>
                    <span className="flex items-center gap-1 text-slate-600">
                      <Download className="w-4 h-4 text-emerald-500" />
                      <strong className="text-emerald-600">{formatCount(guide.downloadCount)}</strong>
                    </span>
                  </div>
                </div>

                {index === 0 && (
                  <div className="absolute -top-1 -left-1">
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-3 py-1 rounded-br-lg shadow-md">
                      🔥 가장 인기
                    </div>
                  </div>
                )}
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}