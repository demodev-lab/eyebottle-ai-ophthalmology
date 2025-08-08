"use client";

import { PatientGuide } from "@/types/patient-guide";
import { GuideCard } from "./guide-card";
import { EmptyState } from "./empty-state";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { LoadingSpinner } from "@/components/common/loading-spinner";

interface GuideGridProps {
  guides: PatientGuide[];
  viewMode: "grid" | "list";
  enableInfiniteScroll?: boolean;
  emptyStateType?: "no-results" | "no-search-results" | "no-filter-results";
  onResetFilters?: () => void;
  onAddNew?: () => void;
}

export function GuideGrid({ 
  guides, 
  viewMode, 
  enableInfiniteScroll = false,
  emptyStateType = "no-results",
  onResetFilters,
  onAddNew
}: GuideGridProps) {
  const {
    displayedItems,
    hasMore,
    loading,
    loadMoreRef
  } = useInfiniteScroll({
    items: guides,
    itemsPerPage: viewMode === "grid" ? 12 : 10
  });

  const itemsToDisplay = enableInfiniteScroll ? displayedItems : guides;
  
  if (guides.length === 0) {
    return (
      <EmptyState 
        type={emptyStateType} 
        onReset={onResetFilters}
        onAddNew={onAddNew}
      />
    );
  }

  if (viewMode === "list") {
    return (
      <div>
        <div className="space-y-3">
          {itemsToDisplay.map((guide) => (
            <GuideCard key={guide.id} guide={guide} viewMode="list" />
          ))}
        </div>
        
        {/* 무한 스크롤 트리거 */}
        {enableInfiniteScroll && hasMore && (
          <>
            <div ref={loadMoreRef} className="h-10" />
            {loading && (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="md" text="자료를 불러오는 중..." />
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {itemsToDisplay.map((guide) => (
          <GuideCard key={guide.id} guide={guide} viewMode="grid" />
        ))}
      </div>
      
      {/* 무한 스크롤 트리거 */}
      {enableInfiniteScroll && hasMore && (
        <>
          <div ref={loadMoreRef} className="h-10" />
          {loading && (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="md" text="자료를 불러오는 중..." />
            </div>
          )}
        </>
      )}
    </div>
  );
}