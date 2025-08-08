"use client";

import { Cartoon } from "@/types/cartoon";
import { TrendingUp, Crown, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { CARTOON_COLORS } from "@/constants/cartoon-styles";

interface PopularSectionProps {
  cartoons: Cartoon[];
}

export function PopularSection({ cartoons }: PopularSectionProps) {
  // 인기 만화 상위 3개 선택
  const popularCartoons = cartoons
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 3);

  if (popularCartoons.length === 0) return null;

  const rankIcons = [
    { icon: Crown, color: "text-yellow-500" },
    { icon: Star, color: "text-slate-400" },
    { icon: Star, color: "text-orange-600" },
  ];

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-5 h-5 text-orange-500" />
        <h2 className="text-xl font-bold text-slate-900">인기 만화 TOP 3</h2>
        <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
          HOT
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {popularCartoons.map((cartoon, index) => {
          const RankIcon = rankIcons[index].icon;
          const rankColor = rankIcons[index].color;
          
          return (
            <Link key={cartoon.id} href={`/cartoons/${cartoon.id}`}>
              <Card className={cn(
                "relative overflow-hidden transition-all duration-300",
                "hover:shadow-2xl hover:-translate-y-1",
                "bg-gradient-to-br from-white via-orange-50/10 to-yellow-50/10",
                index === 0 && "ring-2 ring-yellow-400 ring-offset-2"
              )}>
                {/* 순위 배지 */}
                <div className={cn(
                  "absolute top-2 left-2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg",
                  index === 0 ? "bg-gradient-to-br from-yellow-400 to-yellow-500" : "bg-white"
                )}>
                  <RankIcon className={cn("w-6 h-6", index === 0 ? "text-white" : rankColor)} />
                </div>

                <div className="flex">
                  {/* 썸네일 */}
                  <div className="relative w-32 h-32 flex-shrink-0">
                    {cartoon.thumbnail ? (
                      <Image
                        src={cartoon.thumbnail}
                        alt={cartoon.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center">
                        <Star className="w-8 h-8 text-slate-300" />
                      </div>
                    )}
                  </div>

                  {/* 정보 */}
                  <div className="flex-1 p-3">
                    <h3 className={cn(
                      "font-bold mb-1 line-clamp-1",
                      index === 0 ? "text-base" : "text-sm",
                      "text-slate-900 group-hover:text-orange-600 transition-colors"
                    )}>
                      {cartoon.title}
                    </h3>
                    
                    <div className="flex flex-wrap gap-1 mb-2">
                      {cartoon.tags.slice(0, 2).map(tag => (
                        <Badge 
                          key={tag.id} 
                          variant="secondary" 
                          className="text-xs h-4 px-1.5 bg-orange-100 text-orange-700 border-0"
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <span className="flex items-center gap-1 text-orange-600 font-medium">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {cartoon.viewCount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}