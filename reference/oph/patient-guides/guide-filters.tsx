"use client";

import { useState } from "react";
import { X, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  GuideCategory, 
  GuideCategoryLabels,
  DiseaseCategories,
  ContentType,
} from "@/types/patient-guide";
import { cn } from "@/lib/utils";
import { PATIENT_GUIDE_COLORS, PATIENT_GUIDE_ICONS } from "@/constants/patient-guide-styles";
import * as Icons from "lucide-react";

interface GuideFiltersProps {
  selectedCategory: GuideCategory | "";
  selectedDiseases: string[];
  selectedContentType: ContentType | "";
  onCategoryChange: (category: GuideCategory | "") => void;
  onDiseaseToggle: (disease: string) => void;
  onContentTypeChange: (type: ContentType | "") => void;
  onClearAll: () => void;
  isMobile?: boolean;
  onClose?: () => void;
}

export function GuideFilters({
  selectedCategory,
  selectedDiseases,
  selectedContentType,
  onCategoryChange,
  onDiseaseToggle,
  onContentTypeChange,
  onClearAll,
  isMobile = false,
  onClose
}: GuideFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    disease: true,
    contentType: false
  });
  
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  // 아이콘 가져오기 헬퍼
  const getIcon = (iconName: string) => {
    const Icon = Icons[iconName as keyof typeof Icons];
    return Icon || Icons.FileText;
  };

  const activeFilterCount = 
    (selectedCategory ? 1 : 0) + 
    selectedDiseases.length + 
    (selectedContentType ? 1 : 0);

  return (
    <div className={cn(
      "bg-gradient-to-b from-white to-blue-50/20",
      isMobile ? "p-4" : "p-4 border-r border-slate-200 h-full"
    )}>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
          <Filter className="w-5 h-5 text-blue-600" />
          필터
        </h3>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <>
              <Badge className="bg-blue-100 text-blue-700 border-0 px-2 py-0.5">
                {activeFilterCount}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="text-sm text-slate-600 hover:text-slate-800"
              >
                초기화
              </Button>
            </>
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

      {/* 카테고리 (용도별) */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('category')}
          className="w-full flex items-center justify-between mb-3 group"
          aria-expanded={expandedSections.category}
        >
          <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Icons.FolderOpen className="w-4 h-4 text-blue-600" />
            카테고리
          </h4>
          {expandedSections.category ? (
            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          )}
        </button>
        
        {expandedSections.category && (
          <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-200">
            {Object.entries(GuideCategoryLabels).map(([key, label]) => {
              const IconComponent = getIcon(PATIENT_GUIDE_ICONS.category[key as keyof typeof PATIENT_GUIDE_ICONS.category]);
              const colors = PATIENT_GUIDE_COLORS.category[key as keyof typeof PATIENT_GUIDE_COLORS.category];
              const isSelected = selectedCategory === key;
              
              return (
                <button
                  key={key}
                  onClick={() => onCategoryChange(isSelected ? "" : key as GuideCategory)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                    "focus:outline-none focus:ring-2 focus:ring-offset-2",
                    isSelected
                      ? `bg-${colors.background} text-${colors.text} font-medium ring-2 ring-${colors.border} shadow-sm`
                      : `hover:bg-${colors.background} text-slate-700 hover:text-${colors.text}`,
                    `focus:ring-${colors.icon}`
                  )}
                >
                  <IconComponent className={cn("w-3.5 h-3.5 flex-shrink-0", isSelected && `text-${colors.icon}`)} />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Separator className="my-4 bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      {/* 질환별 */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('disease')}
          className="w-full flex items-center justify-between mb-3 group"
          aria-expanded={expandedSections.disease}
        >
          <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Icons.Stethoscope className="w-4 h-4 text-emerald-600" />
            질환
          </h4>
          {expandedSections.disease ? (
            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          )}
        </button>
        
        {expandedSections.disease && (
          <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-200">
            {Object.values(DiseaseCategories).map((disease) => {
              const isSelected = selectedDiseases.includes(disease);
              const colors = PATIENT_GUIDE_COLORS.disease[disease as keyof typeof PATIENT_GUIDE_COLORS.disease] || 
                             { bg: 'slate-100', text: 'slate-700' };
              
              return (
                <button
                  key={disease}
                  onClick={() => onDiseaseToggle(disease)}
                  aria-pressed={isSelected}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm transition-all",
                    "focus:outline-none focus:ring-2 focus:ring-offset-2",
                    isSelected
                      ? `bg-${colors.bg} text-${colors.text} font-medium ring-2 ring-${colors.text}/30 shadow-sm`
                      : `hover:bg-${colors.bg} text-slate-700 hover:text-${colors.text}`,
                    "focus:ring-blue-500"
                  )}
                >
                  <span className="truncate">{disease}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Separator className="my-4 bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      {/* 콘텐츠 타입 */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('contentType')}
          className="w-full flex items-center justify-between mb-3 group"
          aria-expanded={expandedSections.contentType}
        >
          <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Icons.FileType className="w-4 h-4 text-purple-600" />
            자료 유형
          </h4>
          {expandedSections.contentType ? (
            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          )}
        </button>
        
        {expandedSections.contentType && (
          <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
            {Object.entries({ pdf: 'PDF', video: '동영상', mixed: 'PDF+동영상' }).map(([key, label]) => {
              const IconComponent = getIcon(PATIENT_GUIDE_ICONS.contentType[key as keyof typeof PATIENT_GUIDE_ICONS.contentType]);
              const colors = PATIENT_GUIDE_COLORS.contentType[key as keyof typeof PATIENT_GUIDE_COLORS.contentType];
              const isSelected = selectedContentType === key;
              
              return (
                <button
                  key={key}
                  onClick={() => onContentTypeChange(isSelected ? "" : key as ContentType)}
                  aria-pressed={isSelected}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                    "focus:outline-none focus:ring-2 focus:ring-offset-2",
                    isSelected
                      ? `bg-${colors.bg} text-${colors.icon} font-medium ring-2 ring-${colors.icon}/30 shadow-sm`
                      : `hover:bg-${colors.bg} text-slate-700 hover:text-${colors.icon}`,
                    "focus:ring-blue-500"
                  )}
                >
                  <IconComponent className={cn("w-4 h-4 flex-shrink-0", isSelected && `text-${colors.icon}`)} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 선택된 필터 표시 */}
      {activeFilterCount > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">
              선택된 필터
            </span>
            <span className="text-sm font-bold text-blue-600">{activeFilterCount}개</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedCategory && (
              <Badge
                className="flex items-center gap-1 h-6 px-2 text-xs cursor-pointer transition-all hover:scale-105 bg-blue-100 text-blue-700 hover:bg-blue-200"
                onClick={() => onCategoryChange("")}
              >
                {GuideCategoryLabels[selectedCategory]}
                <X className="w-3 h-3" />
              </Badge>
            )}
            {selectedDiseases.map(disease => (
              <Badge
                key={disease}
                className="flex items-center gap-1 h-6 px-2 text-xs cursor-pointer transition-all hover:scale-105 bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                onClick={() => onDiseaseToggle(disease)}
              >
                {disease}
                <X className="w-3 h-3" />
              </Badge>
            ))}
            {selectedContentType && (
              <Badge
                className="flex items-center gap-1 h-6 px-2 text-xs cursor-pointer transition-all hover:scale-105 bg-purple-100 text-purple-700 hover:bg-purple-200"
                onClick={() => onContentTypeChange("")}
              >
                {selectedContentType === 'pdf' ? 'PDF' : selectedContentType === 'video' ? '동영상' : 'PDF+동영상'}
                <X className="w-3 h-3" />
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}