"use client";

import { memo } from "react";
import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

export interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  provider?: string;
  isLoading?: boolean;
  className?: string;
}

export const ChatMessage = memo(function ChatMessage(props: ChatMessageProps) {
  const { role, content, timestamp, provider, isLoading = false, className = "" } = props;
  const userRole = role === "user";
  
  // 시간 포맷
  const formatTime = (ts: string) => {
    try {
      return new Date(ts).toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return ts;
    }
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <div className={`flex justify-start px-2 sm:px-4 ${className}`}>
        <div className="flex items-start mr-3 mt-1">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-200 flex-shrink-0">
            <span className="text-sm">🤖</span>
          </div>
        </div>
        <div 
          className="px-4 py-3 rounded-2xl max-w-[70%] rounded-bl-sm animate-pulse transition-all duration-500 ease-in-out"
          style={{ backgroundColor: semanticColors.chat.assistantBubble }}
        >
          <div className="flex items-center gap-1">
            <span 
              className="inline-block w-0.5 h-4 bg-current animate-pulse"
              style={{ 
                color: semanticColors.text.tertiary,
                animationDuration: "1s"
              }}
            />
            <div className="flex items-center gap-1 ml-2">
              <div 
                className="w-1.5 h-1.5 rounded-full animate-bounce" 
                style={{ 
                  backgroundColor: semanticColors.text.tertiary,
                  animationDuration: "1.2s",
                  animationDelay: "0ms"
                }} 
              />
              <div 
                className="w-1.5 h-1.5 rounded-full animate-bounce" 
                style={{ 
                  backgroundColor: semanticColors.text.tertiary,
                  animationDuration: "1.2s",
                  animationDelay: "200ms"
                }} 
              />
              <div 
                className="w-1.5 h-1.5 rounded-full animate-bounce" 
                style={{ 
                  backgroundColor: semanticColors.text.tertiary,
                  animationDuration: "1.2s",
                  animationDelay: "400ms"
                }} 
              />
            </div>
            <span 
              className="ml-2 text-xs opacity-60"
              style={{ 
                ...typography.body[4], 
                color: semanticColors.text.tertiary 
              }}
            >
              입력 중...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${userRole ? "justify-end" : "justify-start"} px-2 sm:px-4 ${className}`}>
      {/* 어시스턴트 아바타 (왼쪽) */}
      {!userRole && (
        <div className="flex items-start mr-3 mt-1">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-200 flex-shrink-0">
            <span className="text-sm">🤖</span>
          </div>
        </div>
      )}
      
      <div className="max-w-[95%] sm:max-w-[90%] md:max-w-[85%] lg:max-w-[90%]">
        {/* 메시지 버블 */}
        <div 
          className={`px-5 py-4 sm:px-6 sm:py-5 rounded-2xl shadow-md transition-all duration-300 ease-out hover:shadow-lg sm:hover:scale-[1.02] transform ${
            userRole ? "rounded-br-sm animate-slide-in-right" : "rounded-bl-sm animate-slide-in-left"
          }`}
          style={{
            backgroundColor: userRole ? semanticColors.chat.userBubble : semanticColors.chat.assistantBubble,
            color: userRole ? semanticColors.chat.userText : semanticColors.chat.assistantText,
            animationFillMode: "both"
          }}
        >
          {/* 메시지 내용 */}
          <div className="whitespace-pre-wrap break-words" style={typography.body[3]}>
            {content}
          </div>
          
          {/* 메타 정보 */}
          <div 
            className={`mt-2 flex items-center gap-2 ${userRole ? "justify-end" : "justify-between"}`}
            style={{ ...typography.body[4], opacity: userRole ? 0.8 : 0.6 }}
          >
            <span className="text-xs">{formatTime(timestamp)}</span>
            
            {!userRole && provider && (
              <span className="text-xs font-semibold flex items-center gap-1" style={typography.bodyBold[4]}>
                {provider === "gemini" ? "🤖" : "🧠"} 
                {provider === "gemini" ? "Gemini" : "OpenAI"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 사용자 아바타 (오른쪽) */}
      {userRole && (
        <div className="flex items-start ml-3 mt-1">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 border-2 border-green-200 flex-shrink-0">
            <span className="text-sm">👤</span>
          </div>
        </div>
      )}
    </div>
  );
});
