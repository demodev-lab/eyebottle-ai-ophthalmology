"use client";

import { FileText, Search, Filter, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  type?: "no-results" | "no-search-results" | "no-filter-results";
  onReset?: () => void;
  onAddNew?: () => void;
  className?: string;
}

export function EmptyState({ 
  type = "no-results", 
  onReset,
  onAddNew,
  className 
}: EmptyStateProps) {
  const configs = {
    "no-results": {
      icon: FileText,
      title: "아직 등록된 자료가 없습니다",
      description: "환자 안내자료를 추가하여 진료에 활용해보세요.",
      showAddButton: true,
    },
    "no-search-results": {
      icon: Search,
      title: "검색 결과가 없습니다",
      description: "다른 검색어를 입력하거나 필터를 조정해보세요.",
      showResetButton: true,
    },
    "no-filter-results": {
      icon: Filter,
      title: "필터 조건에 맞는 자료가 없습니다",
      description: "필터를 초기화하거나 다른 조건으로 검색해보세요.",
      showResetButton: true,
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-16 px-4",
      "text-center",
      className
    )}>
      <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-slate-400" />
      </div>
      
      <h3 className="text-lg font-semibold text-slate-700 mb-2">
        {config.title}
      </h3>
      
      <p className="text-sm text-slate-500 mb-6 max-w-sm">
        {config.description}
      </p>
      
      <div className="flex gap-2">
        {config.showResetButton && onReset && (
          <Button
            variant="outline"
            onClick={onReset}
            className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
          >
            <Filter className="w-4 h-4 mr-2" />
            필터 초기화
          </Button>
        )}
        
        {config.showAddButton && onAddNew && (
          <Button
            onClick={onAddNew}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
          >
            <Plus className="w-4 h-4 mr-2" />
            자료 추가하기
          </Button>
        )}
      </div>
    </div>
  );
}