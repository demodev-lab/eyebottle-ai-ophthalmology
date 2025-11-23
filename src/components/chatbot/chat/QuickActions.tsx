"use client";

import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

export interface QuickActionsProps {
  onQuickQuestion: (question: string) => void;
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

export function QuickActions({ onQuickQuestion, className = "" }: QuickActionsProps) {
  return (
    <div className={`w-64 p-4 border-l border-gray-200 bg-gray-50/30 ${className}`}>
      <div className="mb-4">
        <h3 style={{ ...typography.bodyBold[3], color: semanticColors.text.secondary }}>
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
              backgroundColor: semanticColors.background.secondary,
              borderColor: semanticColors.border.default,
              color: semanticColors.text.primary,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = semanticColors.border.focus;
              e.currentTarget.style.backgroundColor = semanticColors.background.primary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = semanticColors.border.default;
              e.currentTarget.style.backgroundColor = semanticColors.background.secondary;
            }}
          >
            <span className="text-xl group-hover:scale-110 transition-transform flex-shrink-0">
              {item.icon}
            </span>
            <div className="flex-1 min-w-0">
              <div style={typography.body[4]} className="font-medium leading-tight">
                {item.text}
              </div>
              {'description' in item && (
                <div className="text-xs opacity-60 mt-0.5">
                  {item.description}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
