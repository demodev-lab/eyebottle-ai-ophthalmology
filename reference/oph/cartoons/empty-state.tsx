"use client";

import { FileX, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  type: "no-results" | "no-search-results" | "no-filter-results";
  onReset?: () => void;
}

export function EmptyState({ type, onReset }: EmptyStateProps) {
  const content = {
    "no-results": {
      icon: FileX,
      title: "아직 만화가 없습니다",
      description: "첫 번째 안과 만화를 추가해보세요.",
      iconColor: "text-slate-400",
      showButton: false,
    },
    "no-search-results": {
      icon: Search,
      title: "검색 결과가 없습니다",
      description: "다른 검색어로 다시 시도해보세요.",
      iconColor: "text-blue-400",
      showButton: true,
      buttonText: "검색 초기화",
    },
    "no-filter-results": {
      icon: Filter,
      title: "필터와 일치하는 만화가 없습니다",
      description: "다른 필터를 선택하거나 필터를 초기화해보세요.",
      iconColor: "text-violet-400",
      showButton: true,
      buttonText: "필터 초기화",
    },
  };

  const { icon: Icon, title, description, iconColor, showButton, buttonText } = content[type];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="relative mb-6">
        {/* 배경 원 */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-emerald-100 rounded-full blur-2xl opacity-50 animate-pulse" />
        <div className="relative bg-white rounded-full p-8 shadow-lg">
          <Icon className={cn("w-16 h-16", iconColor)} />
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-600 mb-6 text-center max-w-md">{description}</p>
      
      {showButton && onReset && (
        <Button
          onClick={onReset}
          variant="outline"
          className="border-blue-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
        >
          {buttonText}
        </Button>
      )}
    </div>
  );
}