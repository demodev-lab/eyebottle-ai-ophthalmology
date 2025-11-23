"use client";

import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

interface UsageInfo {
  current: number;
  limit: number;
  remaining: number;
  usageRate: number;
}

export interface LeftSidebarProps {
  usage?: UsageInfo;
  onQuickQuestion: (question: string) => void;
  onClearChat?: () => void;
  className?: string;
}

interface QuickQuestion {
  id: string;
  text: string;
  icon: string;
  description?: string;
  question: string;
}

const quickQuestions: QuickQuestion[] = [
  {
    id: "surgery_record",
    text: "수술 기록 입력",
    icon: "📋",
    description: "수술 약어 → 한글 서류",
    question: "[2024-01-15] OD PEA+PCL 아이핸스 +21.0 홍길동"
  },
  {
    id: "english_translation",
    text: "영문 진단서 번역",
    icon: "🌐",
    description: "한글 → 영문 변환",
    question: "한글 진단서를 영문으로 번역해주세요."
  },
  {
    id: "medical_criteria",
    text: "진단 기준 조회",
    icon: "📄",
    description: "장애/병역/운전면허/상해",
    question: "<장애정도기준>"
  }
];

export function LeftSidebar({ usage, onQuickQuestion, onClearChat, className = "" }: LeftSidebarProps) {
  const getUsageColor = () => {
    if (!usage) return semanticColors.text.tertiary;
    if (usage.remaining === 0) return semanticColors.status.error;
    if (usage.usageRate >= 80) return semanticColors.status.warning;
    return semanticColors.status.success;
  };

  return (
    <div className={`w-72 bg-white border-r border-gray-200 flex flex-col ${className}`}>
      {/* 헤더 섹션 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 border-2 border-blue-200">
            <span className="text-xl">🤖</span>
          </div>
          <h1 style={{ ...typography.heading.h4, color: semanticColors.text.primary }}>
            아이보틀 챗봇
          </h1>
        </div>
        
        {onClearChat && (
          <button
            onClick={onClearChat}
            className="w-full px-3 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors font-medium border border-gray-200"
            style={{ color: semanticColors.text.secondary }}
          >
            🔄 새 대화
          </button>
        )}
      </div>

      {usage && (
        <div className="p-4 border-b border-gray-200">
          <h3 style={{ ...typography.bodyBold[3], color: semanticColors.text.primary }} className="mb-3">
            💡 오늘의 사용량
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span style={{ ...typography.body[4], color: semanticColors.text.secondary }}>
                사용된 횟수
              </span>
              <span style={{ ...typography.bodyBold[3], color: getUsageColor() }}>
                {usage.current}/{usage.limit}
              </span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${usage.usageRate}%`,
                  backgroundColor: getUsageColor(),
                }}
              />
            </div>
            
            <div className="text-center">
              <span style={{ ...typography.body[4], color: semanticColors.text.tertiary }}>
                남은 횟수: 
              </span>
              <span 
                style={{ 
                  ...typography.bodyBold[4],
                  color: usage.remaining <= 5 ? semanticColors.status.warning : semanticColors.text.primary
                }}
                className="ml-1"
              >
                {usage.remaining}회
              </span>
            </div>
            
            {usage.remaining === 0 && (
              <div 
                className="mt-2 p-2 rounded-md text-center"
                style={{
                  backgroundColor: `${semanticColors.status.error}10`,
                  borderColor: semanticColors.status.error,
                }}
              >
                <span style={{ ...typography.body[4], color: semanticColors.status.error }}>
                  ⚠️ 한도 초과
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 p-4">
        <div className="mb-4">
          <h3 style={{ ...typography.bodyBold[3], color: semanticColors.text.primary }}>
            ⚡ 빠른 질문
          </h3>
          <p style={{ ...typography.body[4], color: semanticColors.text.tertiary }} className="text-xs mt-1">
            클릭해서 시작하세요
          </p>
        </div>
        
        <div className="space-y-2">
          {quickQuestions.map((item) => (
            <button
              key={item.id}
              onClick={() => onQuickQuestion(item.question)}
              className="group w-full flex items-center gap-3 p-3 rounded-lg border transition-all duration-300 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] text-left"
              style={{
                backgroundColor: semanticColors.background.tertiary,
                borderColor: semanticColors.border.focus,
                color: semanticColors.text.primary,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = semanticColors.primary;
                e.currentTarget.style.backgroundColor = semanticColors.background.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = semanticColors.border.focus;
                e.currentTarget.style.backgroundColor = semanticColors.background.tertiary;
              }}
            >
              <span className="text-xl group-hover:scale-110 transition-transform flex-shrink-0">
                {item.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div style={typography.body[4]} className="font-medium leading-tight">
                  {item.text}
                </div>
                {item.description && (
                  <div className="text-xs opacity-60 mt-0.5">
                    {item.description}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
