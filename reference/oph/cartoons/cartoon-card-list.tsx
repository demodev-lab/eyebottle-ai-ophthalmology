"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Download, FileText, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cartoon } from "@/types/cartoon";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";

interface CartoonCardListProps {
  cartoon: Cartoon;
}

export const CartoonCardList = memo(function CartoonCardList({ cartoon }: CartoonCardListProps) {
  const isPopular = cartoon.viewCount >= 1000;

  return (
    <Link href={`/cartoons/${cartoon.id}`} aria-label={`${cartoon.title} 자세히 보기`}>
      <Card className={cn(
        "p-4 transition-all duration-200 border focus-within:ring-2 focus-within:ring-offset-2",
        "hover:shadow-lg hover:border-blue-200",
        "border-slate-200",
        "focus-within:ring-blue-600"
      )}>
        <div className="flex gap-4">
          {/* 썸네일 */}
          <div className="relative w-24 h-24 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
            {cartoon.thumbnail ? (
              <Image
                src={cartoon.thumbnail}
                alt={cartoon.title}
                fill
                sizes="96px"
                className="object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
            )}
          </div>
          
          {/* 정보 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className={cn(
                "font-semibold mb-2 truncate",
                "text-slate-800"
              )}>
                {cartoon.title}
              </h3>
              {isPopular && (
                <Badge className={cn(
                  "flex items-center gap-1 h-5 px-2",
                  "bg-orange-500 text-white border-0"
                )}>
                  <TrendingUp className="w-3 h-3" />
                  인기
                </Badge>
              )}
            </div>
            
            {/* 태그 */}
            <div className="flex flex-wrap gap-1 mb-2">
              {cartoon.tags.slice(0, 3).map(tag => (
                <Badge 
                  key={tag.id} 
                  variant="secondary" 
                  className={cn(
                    "text-xs h-5 px-2 border-0",
                    tag.category === "specialty" 
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-violet-100 text-violet-700"
                  )}
                >
                  {tag.name}
                </Badge>
              ))}
            </div>
            
            {/* 통계 */}
            <div className={cn(
              "flex items-center gap-4 text-sm",
              "text-slate-600"
            )}>
              <span className="flex items-center gap-1" aria-label={`조회수 ${formatCount(cartoon.viewCount)}`}>
                <Eye className={cn("w-3.5 h-3.5", "text-blue-600")} aria-hidden="true" />
                {formatCount(cartoon.viewCount)}
              </span>
              <span className="flex items-center gap-1" aria-label={`다운로드 ${formatCount(cartoon.downloadCount)}`}>
                <Download className={cn("w-3.5 h-3.5", "text-emerald-500")} aria-hidden="true" />
                {formatCount(cartoon.downloadCount)}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
});