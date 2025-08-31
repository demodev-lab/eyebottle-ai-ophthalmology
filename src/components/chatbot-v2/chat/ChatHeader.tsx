"use client";

import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

export interface ChatHeaderProps {
  title?: string;
  subtitle?: string;
  provider?: {
    primary: "gemini" | "openai";
    fallbackEnabled: boolean;
  };
  usage?: {
    current: number;
    limit: number;
    remaining: number;
    usageRate: number;
  };
  onClearChat?: () => void;
  onOpenSettings?: () => void;
  onExportChat?: () => void;
  className?: string;
}

export function ChatHeader({
  title = "아이보틀 챗봇",
  subtitle,
  provider: _provider,
  usage,
  onClearChat,
  onOpenSettings,
  onExportChat,
  className = "",
}: ChatHeaderProps) {
  // 사용량 상태 색상
  const getUsageColor = () => {
    if (!usage) return semanticColors.text.tertiary;
    if (usage.remaining === 0) return semanticColors.status.error;
    if (usage.usageRate >= 80) return semanticColors.status.warning;
    return semanticColors.status.success;
  };
  
  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* 로봇 아이콘 */}
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 border-2 border-blue-200">
            <span className="text-xl">🤖</span>
          </div>
          
          {/* 제목 */}
          <h1 style={typography.heading.h3}>{title}</h1>
          
          {subtitle && (
            <span style={{ ...typography.body[3], color: semanticColors.text.secondary }}>
              {subtitle}
            </span>
          )}
          
        </div>
        
        <div className="flex items-center gap-3">
          {/* 사용량 표시 */}
          {usage && (
            <div className="flex items-center gap-2">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getUsageColor() }}
              />
              <span 
                style={{ 
                  ...typography.bodyBold[4],
                  color: getUsageColor()
                }}
              >
                {usage.current}/{usage.limit}
              </span>
            </div>
          )}
          
          {/* 액션 버튼 */}
          {onClearChat && (
            <button
              onClick={onClearChat}
              className="px-3 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors font-medium"
              style={{ color: semanticColors.text.secondary }}
            >
              🔄 새 대화
            </button>
          )}
          
          {onExportChat && (
            <button
              onClick={onExportChat}
              className="px-3 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors font-medium"
              style={{ color: semanticColors.text.brand }}
            >
              📥 내보내기
            </button>
          )}
          
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="px-3 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors font-medium"
              style={{ color: semanticColors.text.brand }}
            >
              ⚙️ 설정
            </button>
          )}
        </div>
      </div>
      
      {/* 사용량 경고 */}
      {usage && usage.remaining === 0 && (
        <div 
          className="mt-3 p-3 rounded-lg border"
          style={{
            backgroundColor: `${semanticColors.status.error}10`,
            borderColor: semanticColors.status.error,
          }}
        >
          <p style={{ ...typography.body[4], color: semanticColors.status.error }}>
            ⚠️ 일일 사용량 한도에 도달했습니다. 내일 다시 이용해주세요.
          </p>
        </div>
      )}
    </div>
  );
}
