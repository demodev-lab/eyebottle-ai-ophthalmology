"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface GuideSkeletonProps {
  viewMode?: "grid" | "list";
  count?: number;
}

export function GuideSkeleton({ viewMode = "grid", count = 8 }: GuideSkeletonProps) {
  const SkeletonCard = ({ viewMode }: { viewMode: "grid" | "list" }) => {
    if (viewMode === "list") {
      return (
        <Card className="p-4">
          <div className="flex gap-4">
            <Skeleton className="w-16 h-16 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <div className="flex gap-2 mt-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </div>
        </Card>
      );
    }

    return (
      <Card className="overflow-hidden">
        <div className="p-4 border-b bg-slate-50">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="w-12 h-12 rounded-lg" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-5 w-12" />
          </div>
        </div>
        <div className="p-4 space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-16" />
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="flex gap-3">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className={cn(
      viewMode === "grid" 
        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
        : "space-y-3"
    )}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <SkeletonCard viewMode={viewMode} />
        </div>
      ))}
    </div>
  );
}