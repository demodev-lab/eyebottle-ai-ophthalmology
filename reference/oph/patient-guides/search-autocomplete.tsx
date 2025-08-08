"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Clock, TrendingUp, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PatientGuide } from "@/types/patient-guide";
import { cn } from "@/lib/utils";

interface SearchAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  guides: PatientGuide[];
  placeholder?: string;
}

export function SearchAutocomplete({
  value,
  onChange,
  guides,
  placeholder = "검색어를 입력하세요..."
}: SearchAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 검색 기록 로드
  useEffect(() => {
    const history = localStorage.getItem('patient_guide_search_history');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  // 검색어 제안 생성
  useEffect(() => {
    if (value.length > 0) {
      const query = value.toLowerCase();
      
      // 제목, 설명, 태그에서 매칭되는 항목 찾기
      const titleMatches = guides
        .filter(g => g.title.toLowerCase().includes(query))
        .map(g => g.title)
        .slice(0, 3);
      
      const tagMatches = Array.from(
        new Set(
          guides
            .flatMap(g => g.tags)
            .filter(tag => tag.toLowerCase().includes(query))
        )
      ).slice(0, 3);
      
      setSuggestions([...new Set([...titleMatches, ...tagMatches])]);
    } else {
      setSuggestions([]);
    }
  }, [value, guides]);

  // 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchValue: string) => {
    onChange(searchValue);
    setIsOpen(false);
    
    // 검색 기록에 추가
    if (searchValue.trim()) {
      const newHistory = [
        searchValue,
        ...searchHistory.filter(h => h !== searchValue)
      ].slice(0, 5);
      
      setSearchHistory(newHistory);
      localStorage.setItem('patient_guide_search_history', JSON.stringify(newHistory));
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('patient_guide_search_history');
  };

  const popularSearches = [
    '백내장 수술',
    '안약 사용법',
    '수술 후 주의사항',
    '녹내장 관리'
  ];

  return (
    <div className="relative flex-1">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-4 h-11 text-base border-slate-200 hover:border-blue-300 focus:border-blue-500 focus:ring-blue-500"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 자동완성 드롭다운 */}
      {isOpen && (value || searchHistory.length > 0 || suggestions.length > 0) && (
        <div
          ref={dropdownRef}
          className={cn(
            "absolute top-full left-0 right-0 mt-1 p-2 z-50",
            "bg-white/95 backdrop-blur-md",
            "shadow-xl border border-slate-200 rounded-lg",
            "animate-in fade-in slide-in-from-top-1 duration-200",
            "max-h-80 overflow-y-auto"
          )}
        >
          {/* 검색 제안 */}
          {suggestions.length > 0 && (
            <div className="mb-2">
              <div className="text-xs font-medium text-slate-500 px-2 py-1">검색 제안</div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(suggestion)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md",
                    "hover:bg-blue-50 hover:text-blue-700",
                    "flex items-center gap-2 transition-colors"
                  )}
                >
                  <Search className="w-4 h-4 text-blue-500" />
                  <span className="flex-1">
                    {suggestion.split(new RegExp(`(${value})`, 'gi')).map((part, i) => (
                      <span key={i} className={part.toLowerCase() === value.toLowerCase() ? 'font-semibold text-blue-600' : ''}>
                        {part}
                      </span>
                    ))}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 검색 기록 */}
          {!value && searchHistory.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-xs font-medium text-slate-500">최근 검색</span>
                <button
                  onClick={clearHistory}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  모두 지우기
                </button>
              </div>
              {searchHistory.map((history, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(history)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md",
                    "hover:bg-slate-50 hover:text-slate-700",
                    "flex items-center gap-2 transition-colors"
                  )}
                >
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="flex-1">{history}</span>
                </button>
              ))}
            </div>
          )}

          {/* 인기 검색어 */}
          {!value && searchHistory.length === 0 && (
            <div>
              <div className="text-xs font-medium text-slate-500 px-2 py-1">인기 검색어</div>
              {popularSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(search)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md",
                    "hover:bg-emerald-50 hover:text-emerald-700",
                    "flex items-center gap-2 transition-colors"
                  )}
                >
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="flex-1">{search}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}