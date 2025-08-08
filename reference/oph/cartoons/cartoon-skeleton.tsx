"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CartoonSkeletonProps {
  viewMode?: "grid" | "list";
  count?: number;
}

export function CartoonSkeleton({ viewMode = "grid", count = 8 }: CartoonSkeletonProps) {
  if (viewMode === "list") {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, index) => (
          <Card 
            key={index} 
            className="p-4 border-slate-100 animate-pulse bg-gradient-to-r from-white via-blue-50/5 to-white"
          >
            <div className="flex gap-4">
              <div className="relative w-24 h-24 rounded-lg flex-shrink-0 overflow-hidden">
                <Skeleton className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-100" />
                <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/20 animate-shimmer" />
              </div>
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4 bg-gradient-to-r from-slate-200 to-slate-100" />
                <div className="flex gap-1">
                  <Skeleton className="h-5 w-16 bg-indigo-100" />
                  <Skeleton className="h-5 w-16 bg-violet-100" />
                </div>
                <div className="flex gap-3">
                  <Skeleton className="h-4 w-16 bg-blue-100" />
                  <Skeleton className="h-4 w-16 bg-emerald-100" />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <Card 
          key={index} 
          className="border-slate-100 overflow-hidden animate-pulse bg-gradient-to-br from-white via-blue-50/5 to-emerald-50/5"
        >
          <div className="relative aspect-[4/3] overflow-hidden">
            <Skeleton className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-100" />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/20 animate-shimmer" />
            {/* 가짜 즐겨찾기 버튼 */}
            <div className="absolute top-2 right-2 w-8 h-8 rounded-md bg-white/80 backdrop-blur-sm" />
          </div>
          <div className="p-4 space-y-3">
            <Skeleton className="h-5 w-full bg-gradient-to-r from-slate-200 to-slate-100" />
            <Skeleton className="h-4 w-2/3 bg-gradient-to-r from-slate-150 to-slate-100" />
            <div className="flex gap-1">
              <Skeleton className="h-5 w-16 bg-indigo-100 rounded-md" />
              <Skeleton className="h-5 w-16 bg-violet-100 rounded-md" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-4 w-16 bg-blue-100 rounded-md" />
              <Skeleton className="h-4 w-16 bg-emerald-100 rounded-md" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}