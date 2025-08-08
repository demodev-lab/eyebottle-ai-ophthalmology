"use client";

import { useState } from "react";
import { X, ChevronDown, ChevronUp, Eye, Activity, Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DEFAULT_TAGS, CartoonTagCategory } from "@/types/cartoon";
import { cn } from "@/lib/utils";
import { CARTOON_COLORS, CARTOON_ICONS } from "@/constants/cartoon-styles";
import * as Icons from "lucide-react";

interface CartoonFiltersProps {
  selectedTags: string[];
  onTagToggle: (tagId: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
  onClose?: () => void;
}

export function CartoonFilters({
  selectedTags,
  onTagToggle,
  onClearAll,
  isMobile = false,
  onClose
}: CartoonFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    specialty: true,
    condition: true
  });
  
  const specialtyTags = DEFAULT_TAGS.filter(tag => tag.category === CartoonTagCategory.SPECIALTY);
  const conditionTags = DEFAULT_TAGS.filter(tag => tag.category === CartoonTagCategory.CONDITION);
  
  const toggleSection = (section: 'specialty' | 'condition') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  // 아이콘 가져오기 헬퍼 함수
  const getIcon = (iconName: string) => {
    const Icon = Icons[iconName as keyof typeof Icons];
    return Icon || Eye;
  };

  return (
    <div className={cn(
      "bg-gradient-to-b from-white to-blue-50/20",
      isMobile ? "p-4" : "p-4 border-r border-slate-200 h-full"
    )}>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className={cn(
          "text-lg font-semibold flex items-center gap-2",
          `text-${CARTOON_COLORS.neutral.text.primary}`
        )}>
          <Filter className="w-5 h-5 text-blue-600" />
          필터
        </h3>
        <div className="flex items-center gap-2">
          {selectedTags.length > 0 && (
            <Badge className="bg-blue-100 text-blue-700 border-0 px-2 py-0.5">
              {selectedTags.length}
            </Badge>
          )}
          {selectedTags.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className={cn(
                "text-sm transition-colors",
                `text-${CARTOON_COLORS.neutral.text.secondary} hover:text-${CARTOON_COLORS.neutral.text.primary}`
              )}
            >
              초기화
            </Button>
          )}
          {isMobile && onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-1"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* 전문분야 */}
      <div className="mb-4" role="group" aria-labelledby="specialty-heading">
        <button
          onClick={() => toggleSection('specialty')}
          className="w-full flex items-center justify-between mb-3 group"
          aria-expanded={expandedSections.specialty}
        >
          <h4 id="specialty-heading" className={cn(
            "text-sm font-medium flex items-center gap-2",
            `text-${CARTOON_COLORS.category.specialty.text}`
          )}>
            <Activity className="w-4 h-4" />
            전문분야
          </h4>
          {expandedSections.specialty ? (
            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          )}
        </button>
        
        {expandedSections.specialty && (
          <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-200">
            {specialtyTags.map(tag => {
              const IconComponent = getIcon(CARTOON_ICONS.category.specialty[tag.name as keyof typeof CARTOON_ICONS.category.specialty] || 'Eye');
              return (
                <button
                  key={tag.id}
                  onClick={() => onTagToggle(tag.id)}
                  aria-pressed={selectedTags.includes(tag.id)}
                  aria-label={`${tag.name} 필터 ${selectedTags.includes(tag.id) ? '제거' : '추가'}`}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2",
                    selectedTags.includes(tag.id)
                      ? "bg-indigo-100 text-indigo-700 font-medium ring-2 ring-indigo-300 shadow-sm"
                      : "hover:bg-indigo-50 text-slate-700 hover:text-indigo-700",
                    "focus:ring-indigo-500"
                  )}
                >
                  <IconComponent className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{tag.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Separator className="my-4 bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      {/* 증상 */}
      <div role="group" aria-labelledby="condition-heading">
        <button
          onClick={() => toggleSection('condition')}
          className="w-full flex items-center justify-between mb-3 group"
          aria-expanded={expandedSections.condition}
        >
          <h4 id="condition-heading" className={cn(
            "text-sm font-medium flex items-center gap-2",
            `text-${CARTOON_COLORS.category.condition.text}`
          )}>
            <Sparkles className="w-4 h-4" />
            증상
          </h4>
          {expandedSections.condition ? (
            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          )}
        </button>
        
        {expandedSections.condition && (
          <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-200">
            {conditionTags.map(tag => {
              const IconComponent = getIcon(CARTOON_ICONS.category.condition[tag.name as keyof typeof CARTOON_ICONS.category.condition] || 'AlertCircle');
              return (
                <button
                  key={tag.id}
                  onClick={() => onTagToggle(tag.id)}
                  aria-pressed={selectedTags.includes(tag.id)}
                  aria-label={`${tag.name} 필터 ${selectedTags.includes(tag.id) ? '제거' : '추가'}`}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2",
                    selectedTags.includes(tag.id)
                      ? "bg-violet-100 text-violet-700 font-medium ring-2 ring-violet-300 shadow-sm"
                      : "hover:bg-violet-50 text-slate-700 hover:text-violet-700",
                    "focus:ring-violet-500"
                  )}
                >
                  <IconComponent className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{tag.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 선택된 태그 표시 */}
      {selectedTags.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className={cn("text-sm font-medium", `text-${CARTOON_COLORS.neutral.text.secondary}`)}>
              선택된 필터
            </span>
            <span className="text-sm font-bold text-blue-600">{selectedTags.length}개</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedTags.map(tagId => {
              const tag = DEFAULT_TAGS.find(t => t.id === tagId);
              if (!tag) return null;
              return (
                <Badge
                  key={tagId}
                  className={cn(
                    "flex items-center gap-1 h-6 px-2 text-xs cursor-pointer transition-all hover:scale-105",
                    tag.category === CartoonTagCategory.SPECIALTY
                      ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                      : "bg-violet-100 text-violet-700 hover:bg-violet-200"
                  )}
                  onClick={() => onTagToggle(tagId)}
                >
                  {tag.name}
                  <X className="w-3 h-3" />
                </Badge>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}