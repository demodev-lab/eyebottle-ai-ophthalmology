"use client";

import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

export interface QuickActionsProps {
  onQuickQuestion: (question: string) => void;
  className?: string;
}

const quickQuestions = [
  {
    id: "cataract",
    text: "백내장 수술 문의",
    icon: "👁️",
    question: "백내장 수술에 대해 문의하고 싶습니다. 수술 과정과 주의사항을 알려주세요."
  },
  {
    id: "certificate", 
    text: "진단서 작성",
    icon: "📋",
    question: "진단서 작성이 필요합니다. 어떤 정보가 필요한지 안내해주세요."
  },
  {
    id: "prescription",
    text: "처방전 문의", 
    icon: "💊",
    question: "처방전 작성에 대해 문의하고 싶습니다."
  },
  {
    id: "consultation",
    text: "일반 상담",
    icon: "💬", 
    question: "안과 관련 상담을 받고 싶습니다."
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
            <span style={typography.body[4]} className="font-medium leading-tight">
              {item.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
