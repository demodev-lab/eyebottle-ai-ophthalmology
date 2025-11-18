"use client";

import { useRef, useEffect, useCallback, ReactNode } from "react";
import { semanticColors } from "@/lib/design-system/colors";

export interface ChatContainerProps {
  children: ReactNode;
  className?: string;
  height?: string;
  backgroundColor?: string;
}

/**
 * ChatContainer - Gap 기반 레이아웃 컨테이너
 * 
 * Spacing-First 원칙을 적용한 채팅 컨테이너
 * margin 대신 gap을 사용하여 일관된 간격 관리
 */
export function ChatContainer({
  children,
  className = "",
  height = "900px",
  backgroundColor = semanticColors.background.primary,
}: ChatContainerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, []);

  // 자동 스크롤 (새 메시지 추가 시)
  useEffect(() => {
    if (scrollRef.current) {
      const observer = new MutationObserver(() => {
        scrollToBottom();
      });

      observer.observe(scrollRef.current, {
        childList: true,
        subtree: true,
      });

      return () => observer.disconnect();
    }
  }, [scrollToBottom]);
  
  return (
    <div 
      className={`rounded-xl shadow-lg border flex flex-col ${className}`}
      style={{
        height,
        backgroundColor,
        borderColor: semanticColors.border.default,
      }}
    >
      {/* 메시지 영역 - gap으로 간격 관리 */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-10"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "2rem", // 메시지 간 매우 넓은 간격
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * ChatLayout - 전체 레이아웃 컴포넌트
 * 
 * Header, Container, Input을 포함한 전체 레이아웃
 */
export interface ChatLayoutProps {
  header?: ReactNode;
  messages: ReactNode;
  input?: ReactNode;
  className?: string;
  containerHeight?: string;
}

export function ChatLayout({
  header,
  messages,
  input,
  className = "",
  containerHeight = "900px",
}: ChatLayoutProps) {
  return (
    <div 
      className={`flex flex-col ${className}`}
      style={{
        gap: "1.5rem", // 섹션 간 간격
      }}
    >
      {/* 헤더 영역 */}
      {header && <div>{header}</div>}
      
      {/* 채팅 컨테이너 + 입력창 */}
      <div 
        className="rounded-xl shadow-lg border flex flex-col"
        style={{
          backgroundColor: semanticColors.background.primary,
          borderColor: semanticColors.border.default,
        }}
      >
        {/* 메시지 영역 */}
        <ChatContainer height={containerHeight}>
          {messages}
        </ChatContainer>
        
        {/* 입력창 영역 */}
        {input && <div>{input}</div>}
      </div>
    </div>
  );
}
