"use client";

import { Cartoon } from "@/types/cartoon";
import { CartoonCard } from "./cartoon-card";
import { CartoonSkeleton } from "./cartoon-skeleton";
import { EmptyState } from "./empty-state";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { Button } from "@/components/ui/button";

interface CartoonGridProps {
  cartoons: Cartoon[];
  viewMode: "grid" | "list";
  enableInfiniteScroll?: boolean;
  emptyStateType?: "no-results" | "no-search-results" | "no-filter-results";
  onResetFilters?: () => void;
}

export function CartoonGrid({ 
  cartoons, 
  viewMode, 
  enableInfiniteScroll = false,
  emptyStateType = "no-results",
  onResetFilters
}: CartoonGridProps) {
  const {
    displayedItems,
    hasMore,
    loading,
    loadMoreRef
  } = useInfiniteScroll({
    items: cartoons,
    itemsPerPage: 12
  });

  const itemsToDisplay = enableInfiniteScroll ? displayedItems : cartoons;
  
  if (cartoons.length === 0) {
    return <EmptyState type={emptyStateType} onReset={onResetFilters} />;
  }

  if (viewMode === "list") {
    return (
      <div>
        <div className="space-y-3">
          {itemsToDisplay.map((cartoon) => (
            <CartoonCard key={cartoon.id} cartoon={cartoon} viewMode="list" />
          ))}
        </div>
        
        {/* 무한 스크롤 트리거 또는 더보기 버튼 */}
        {enableInfiniteScroll && hasMore && (
          <>
            <div ref={loadMoreRef} className="h-10" />
            {loading && (
              <div className="mt-4">
                <CartoonSkeleton viewMode={viewMode} count={4} />
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {itemsToDisplay.map((cartoon) => (
          <CartoonCard key={cartoon.id} cartoon={cartoon} viewMode="grid" />
        ))}
      </div>
      
      {/* 무한 스크롤 트리거 또는 더보기 버튼 */}
      {enableInfiniteScroll && hasMore && (
        <>
          <div ref={loadMoreRef} className="h-10" />
          {loading && (
            <div className="mt-4">
              <CartoonSkeleton viewMode={viewMode} count={4} />
            </div>
          )}
        </>
      )}
    </div>
  );
}