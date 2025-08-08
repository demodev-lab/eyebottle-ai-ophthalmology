"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Clock, X, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Cartoon } from "@/types/cartoon";
import { CARTOON_COLORS } from "@/constants/cartoon-styles";

interface SearchAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  cartoons: Cartoon[];
  placeholder?: string;
}

const SEARCH_HISTORY_KEY = "eyebottle_cartoon_search_history";

export function SearchAutocomplete({
  value,
  onChange,
  cartoons,
  placeholder = "만화 제목 또는 태그로 검색"
}: SearchAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 검색 히스토리 로드
  useEffect(() => {
    const history = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  // 검색어 자동완성 생성
  useEffect(() => {
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    const query = value.toLowerCase();
    const titleSuggestions = new Set<string>();
    const tagSuggestions = new Set<string>();

    cartoons.forEach(cartoon => {
      // 제목 매칭
      if (cartoon.title.toLowerCase().includes(query)) {
        titleSuggestions.add(cartoon.title);
      }
      
      // 태그 매칭
      cartoon.tags.forEach(tag => {
        if (tag.name.toLowerCase().includes(query)) {
          tagSuggestions.add(tag.name);
        }
      });
    });

    const allSuggestions = [
      ...Array.from(titleSuggestions).slice(0, 3),
      ...Array.from(tagSuggestions).slice(0, 2)
    ];

    setSuggestions(allSuggestions);
  }, [value, cartoons]);

  // 검색 히스토리 저장
  const saveToHistory = (searchTerm: string) => {
    if (!searchTerm.trim()) return;

    const updatedHistory = [
      searchTerm,
      ...searchHistory.filter(item => item !== searchTerm)
    ].slice(0, 5);

    setSearchHistory(updatedHistory);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
  };

  // 검색 히스토리 삭제
  const removeFromHistory = (searchTerm: string) => {
    const updatedHistory = searchHistory.filter(item => item !== searchTerm);
    setSearchHistory(updatedHistory);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
  };

  // 검색 히스토리 전체 삭제
  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  };

  // 키보드 네비게이션
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const items = value ? suggestions : searchHistory;
    
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : items.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && items[selectedIndex]) {
          onChange(items[selectedIndex]);
          saveToHistory(items[selectedIndex]);
          setIsOpen(false);
        } else if (value) {
          saveToHistory(value);
          setIsOpen(false);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  // 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showHistory = !value && searchHistory.length > 0;
  const showSuggestions = value && suggestions.length > 0;

  return (
    <div className="relative flex-1">
      <Search className={cn("absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4", `text-${CARTOON_COLORS.primary.DEFAULT}`)} />
      <Input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setSelectedIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className={cn(
          "pl-10 h-10 transition-all",
          "border-slate-200 hover:border-blue-300 focus:border-blue-500",
          "focus:ring-2 focus:ring-blue-500/20"
        )}
        aria-label="검색어 입력"
        aria-autocomplete="list"
        aria-expanded={isOpen && (showHistory || showSuggestions)}
        aria-controls="search-dropdown"
      />
      
      {/* 자동완성 드롭다운 */}
      {isOpen && (showHistory || showSuggestions) && (
        <Card
          ref={dropdownRef}
          id="search-dropdown"
          className={cn(
            "absolute top-full left-0 right-0 mt-1 p-2 z-50 max-h-64 overflow-y-auto",
            "bg-white/95 backdrop-blur-md",
            "shadow-xl border-slate-200",
            "animate-in fade-in slide-in-from-top-1 duration-200"
          )}
          role="listbox"
        >
          {/* 검색 히스토리 */}
          {showHistory && (
            <>
              <div className="flex items-center justify-between px-2 py-1 mb-2">
                <span className={cn("text-xs font-medium flex items-center gap-1", `text-${CARTOON_COLORS.neutral.text.secondary}`)}>
                  <Clock className="w-3 h-3" />
                  최근 검색
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className={cn(
                    "h-6 px-2 text-xs transition-colors",
                    `text-${CARTOON_COLORS.neutral.text.muted} hover:text-${CARTOON_COLORS.neutral.text.primary}`
                  )}
                >
                  전체 삭제
                </Button>
              </div>
              {searchHistory.map((item, index) => (
                <div
                  key={item}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer group transition-all",
                    selectedIndex === index
                      ? "bg-blue-100 text-blue-900"
                      : "hover:bg-blue-50 text-slate-700"
                  )}
                  role="option"
                  aria-selected={selectedIndex === index}
                  onClick={() => {
                    onChange(item);
                    setIsOpen(false);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Clock className={cn(
                      "w-3.5 h-3.5 transition-colors",
                      selectedIndex === index ? "text-blue-600" : "text-blue-400"
                    )} />
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromHistory(item);
                    }}
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </>
          )}

          {/* 자동완성 제안 */}
          {showSuggestions && (
            <>
              {value && searchHistory.length > 0 && (
                <div className="border-t border-slate-100 my-2" />
              )}
              <div className="px-2 py-1 mb-2">
                <span className={cn("text-xs font-medium flex items-center gap-1", `text-${CARTOON_COLORS.neutral.text.secondary}`)}>
                  <Sparkles className="w-3 h-3 text-yellow-500" />
                  추천 검색어
                </span>
              </div>
              {suggestions.map((suggestion, index) => (
                <div
                  key={suggestion}
                  className={cn(
                    "px-3 py-2 rounded-lg cursor-pointer transition-all",
                    selectedIndex === index
                      ? "bg-emerald-100 text-emerald-900"
                      : "hover:bg-emerald-50 text-slate-700"
                  )}
                  role="option"
                  aria-selected={selectedIndex === index}
                  onClick={() => {
                    onChange(suggestion);
                    saveToHistory(suggestion);
                    setIsOpen(false);
                  }}
                >
                  <span className="text-sm font-medium flex items-center gap-2">
                    <Search className={cn(
                      "w-3.5 h-3.5",
                      selectedIndex === index ? "text-emerald-600" : "text-emerald-400"
                    )} />
                    {suggestion}
                  </span>
                </div>
              ))}
            </>
          )}
        </Card>
      )}
    </div>
  );
}