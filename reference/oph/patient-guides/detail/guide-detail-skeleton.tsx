"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function GuideDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 네비게이션 스켈레톤 */}
        <div className="mb-6">
          <Skeleton className="h-10 w-40" />
        </div>

        {/* 메인 콘텐츠 스켈레톤 */}
        <div className="bg-white rounded-xl shadow-sm p-8">
          {/* 헤더 스켈레톤 */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <Skeleton className="h-9 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
            </div>
            
            <Skeleton className="h-6 w-full mb-2" />
            <Skeleton className="h-6 w-2/3 mb-4" />
            
            {/* 태그 스켈레톤 */}
            <div className="flex gap-2 mb-4">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
            </div>
            
            {/* 통계 스켈레톤 */}
            <div className="flex gap-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          {/* 콘텐츠 섹션 스켈레톤 */}
          <div className="border-t border-slate-200 pt-8">
            {/* 파일 섹션 스켈레톤 */}
            <div className="mb-8">
              <Skeleton className="h-6 w-32 mb-4" />
              <div className="space-y-3">
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
              </div>
            </div>

            {/* 미리보기 섹션 스켈레톤 */}
            <div className="mb-8">
              <Skeleton className="h-6 w-40 mb-4" />
              <Skeleton className="h-[600px] w-full rounded-lg" />
            </div>
          </div>
        </div>

        {/* 하단 안내 스켈레톤 */}
        <Skeleton className="h-24 w-full mt-8 rounded-lg" />
      </div>
    </div>
  );
}