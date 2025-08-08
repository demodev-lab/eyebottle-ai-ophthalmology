"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Download, FileText, Star, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cartoon } from "@/types/cartoon";
import { useFavorites } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";

interface CartoonCardGridProps {
  cartoon: Cartoon;
}

export const CartoonCardGrid = memo(function CartoonCardGrid({ cartoon }: CartoonCardGridProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isBookmarked = isFavorite(cartoon.id);
  const isPopular = cartoon.viewCount >= 1000;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(cartoon.id);
  };

  return (
    <Link href={`/cartoons/${cartoon.id}`} aria-label={`${cartoon.title} 자세히 보기`}>
      <Card className={cn(
        "group h-full transition-all duration-200 border overflow-hidden focus-within:ring-2 focus-within:ring-offset-2",
        "hover:shadow-xl hover:border-blue-300 hover:-translate-y-1",
        "border-slate-200",
        "focus-within:ring-blue-600",
        "bg-gradient-to-br from-white via-blue-50/10 to-emerald-50/10"
      )}>
        {/* 썸네일 */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-50 overflow-hidden">
          {cartoon.thumbnail ? (
            <Image
              src={cartoon.thumbnail}
              alt={cartoon.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FileText className="w-12 h-12 text-slate-400" />
            </div>
          )}
          
          {/* 호버 오버레이 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          
          {/* 상단 배지들 */}
          <div className="absolute top-2 left-2 flex gap-2">
            {isPopular && (
              <Badge className={cn(
                "flex items-center gap-1 h-6 px-2 shadow-sm",
                "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0"
              )}>
                <TrendingUp className="w-3 h-3" />
                인기
              </Badge>
            )}
          </div>
          
          {/* 즐겨찾기 버튼 */}
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "absolute top-2 right-2 h-8 w-8 p-0 backdrop-blur-sm transition-all",
              isBookmarked 
                ? "bg-yellow-400/90 hover:bg-yellow-400 text-white shadow-md" 
                : "bg-white/80 hover:bg-white hover:shadow-md text-slate-600"
            )}
            onClick={handleFavoriteClick}
            aria-label={isBookmarked ? "즐겨찾기 제거" : "즐겨찾기 추가"}
          >
            <Star 
              className={cn(
                "h-4 w-4",
                isBookmarked && "fill-white"
              )} 
            />
          </Button>
        </div>

        {/* 콘텐츠 */}
        <div className="p-3">
          <h3 className={cn(
            "font-semibold mb-2 line-clamp-2 transition-colors",
            "text-slate-800",
            "group-hover:text-blue-600"
          )}>
            {cartoon.title}
          </h3>
          
          {/* 태그 */}
          <div className="flex flex-wrap gap-1 mb-3">
            {cartoon.tags.slice(0, 2).map(tag => (
              <Badge 
                key={tag.id} 
                variant="secondary" 
                className={cn(
                  "text-xs h-5 px-2 border-0 transition-colors",
                  tag.category === "specialty" 
                    ? "bg-indigo-100 text-indigo-700 group-hover:bg-indigo-200"
                    : "bg-violet-100 text-violet-700 group-hover:bg-violet-200"
                )}
              >
                {tag.name}
              </Badge>
            ))}
          </div>

          {/* 통계 */}
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span className="flex items-center gap-1 group-hover:text-blue-600 transition-colors" aria-label={`조회수 ${formatCount(cartoon.viewCount)}`}>
              <Eye className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
              {formatCount(cartoon.viewCount)}
            </span>
            <span className="flex items-center gap-1 group-hover:text-emerald-600 transition-colors" aria-label={`다운로드 ${formatCount(cartoon.downloadCount)}`}>
              <Download className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              {formatCount(cartoon.downloadCount)}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
});