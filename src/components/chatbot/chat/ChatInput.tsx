"use client";

import { useRef, useState, KeyboardEvent } from "react";
import { semanticColors } from "@/lib/design-system/colors";
import { typography } from "@/lib/design-system/typography";

export interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  className?: string;
  dailyUsage?: {
    remaining: number;
    limit: number;
  };
}

export function ChatInput({
  onSendMessage,
  isLoading = false,
  disabled = false,
  placeholder = "메시지를 입력하세요... (Shift+Enter: 줄바꿈, Enter: 전송)",
  maxLength = 5000,
  className = "",
  dailyUsage,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [_isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const isDisabled = disabled || isLoading || (dailyUsage && dailyUsage.remaining === 0);
  
  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleSend = () => {
    const trimmedMessage = message.trim();
    if (trimmedMessage && !isDisabled) {
      onSendMessage(trimmedMessage);
      setMessage("");
      textareaRef.current?.focus();
    }
  };
  
  // 남은 글자 수 계산
  const remainingChars = maxLength - message.length;
  const isNearLimit = remainingChars < 100;
  
  return (
    <div className={`border-t border-gray-200 p-5 sm:p-6 ${className}`}>
      <div className="flex gap-2 sm:gap-3">
        {/* 입력 영역 */}
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={isDisabled}
          maxLength={maxLength}
          className="flex-1 resize-none rounded-lg border px-3 py-3 sm:px-4 sm:py-3 focus:outline-none focus:ring-2 transition-all duration-300 ease-out sm:hover:shadow-md transform sm:hover:scale-[1.01] text-base touch-manipulation"
          style={{
            borderColor: semanticColors.chat.inputBorder,
            backgroundColor: semanticColors.chat.inputBg,
            ...typography.body[2],
          }}
          onFocus={(e) => {
            setIsFocused(true);
            e.target.style.borderColor = semanticColors.border.focus;
            e.target.style.boxShadow = `0 0 0 3px ${semanticColors.border.focus}20`;
            // 모바일에서 키보드 열릴 때 스크롤 조정
            if (window.innerWidth < 768) {
              setTimeout(() => {
                e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 300);
            }
          }}
          onBlur={(e) => {
            setIsFocused(false);
            e.target.style.borderColor = semanticColors.chat.inputBorder;
            e.target.style.boxShadow = 'none';
          }}
          rows={3}
        />
        
        {/* 전송 버튼 */}
        <button
          onClick={handleSend}
          disabled={!message.trim() || isDisabled}
          className="group px-4 py-3 sm:px-6 sm:py-3 rounded-lg font-medium transition-all duration-300 ease-out disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:scale-105 active:scale-95 transform min-h-[44px] touch-manipulation"
          style={{
            backgroundColor: semanticColors.primary,
            color: semanticColors.text.inverse,
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = semanticColors.secondary;
            }
          }}
          onMouseLeave={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = semanticColors.primary;
            }
          }}
          title={dailyUsage && dailyUsage.remaining === 0 ? "일일 사용량 한도에 도달했습니다" : ""}
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <span className="flex items-center gap-2 font-bold tracking-wider">
              Launch!
              <span className="text-lg transition-all duration-300 group-hover:translate-x-1 group-hover:scale-110">🚀</span>
            </span>
          )}
        </button>
      </div>
      
      {/* 하단 정보 */}
      <div className="mt-2 flex items-center justify-between text-xs" style={{ color: semanticColors.text.tertiary }}>
        <span className="flex items-center gap-2">
          {dailyUsage && (
            <span className={dailyUsage.remaining === 0 ? "text-red-600" : dailyUsage.remaining <= 5 ? "text-orange-600" : ""}>
              📊 남은 횟수: {dailyUsage.remaining}회
            </span>
          )}
        </span>
        
        <span className={isNearLimit ? "text-orange-600" : ""}>
          {remainingChars}자 남음
        </span>
      </div>
    </div>
  );
}
