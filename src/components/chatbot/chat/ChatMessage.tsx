"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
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
          <div
            className="chatbot-markdown break-words"
            style={{
              ...typography.body[3],
              color: userRole ? semanticColors.chat.userText : semanticColors.chat.assistantText
            }}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
              components={{
                // 헤딩 스타일 커스터마이징
                h1: ({...props}) => <h1 className="text-xl font-bold mt-4 mb-2" {...props} />,
                h2: ({...props}) => <h2 className="text-lg font-bold mt-3 mb-2" {...props} />,
                h3: ({...props}) => <h3 className="text-base font-bold mt-2 mb-1" {...props} />,
                // 리스트 스타일
                ul: ({...props}) => <ul className="list-disc list-inside my-2 space-y-1" {...props} />,
                ol: ({...props}) => <ol className="list-decimal list-inside my-2 space-y-1" {...props} />,
                // 코드 블록 스타일
                code: ({className, children, ...props}: any) => {
                  const isInline = !className;
                  return isInline ? (
                    <code className="px-1.5 py-0.5 rounded bg-gray-100 text-sm font-mono" {...props}>
                      {children}
                    </code>
                  ) : (
                    <code className={`block p-3 rounded bg-gray-100 text-sm font-mono overflow-x-auto ${className}`} {...props}>
                      {children}
                    </code>
                  );
                },
                // 링크 스타일
                a: ({...props}) => <a className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                // 구분선
                hr: ({...props}) => <hr className="my-4 border-gray-300" {...props} />,
                // 인용구
                blockquote: ({...props}) => <blockquote className="border-l-4 border-gray-300 pl-4 italic my-2" {...props} />,
                // 강조
                strong: ({...props}) => <strong className="font-bold" {...props} />,
                em: ({...props}) => <em className="italic" {...props} />,
              }}
            >
              {content}
            </ReactMarkdown>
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
