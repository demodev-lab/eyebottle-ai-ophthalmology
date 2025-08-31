"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/chatbot-v2/chat/ChatMessage";
import { ChatInput } from "@/components/chatbot-v2/chat/ChatInput";
import { ChatHeader } from "@/components/chatbot-v2/chat/ChatHeader";
import { ChatContainer, ChatLayout } from "@/components/chatbot-v2/chat/ChatContainer";

export default function TestComponentsPage() {
  const [testInput, setTestInput] = useState("");
  const [messages, setMessages] = useState<Array<{ id: string; role: "user" | "assistant"; content: string; timestamp: string; provider?: string }>>([]);

  const testMessages = [
    {
      id: "1",
      role: "user" as const,
      content: "안녕하세요! 백내장 수술 확인서를 작성해주세요.",
      timestamp: new Date().toISOString(),
    },
    {
      id: "2",
      role: "assistant" as const,
      content: "네, 백내장 수술 확인서를 작성해드리겠습니다. 환자명과 수술일을 알려주시겠어요?",
      timestamp: new Date().toISOString(),
      provider: "gemini",
    },
    {
      id: "3",
      role: "user" as const,
      content: "환자명: 홍길동\\n수술일: 2024년 1월 15일",
      timestamp: new Date().toISOString(),
    },
    {
      id: "4",
      role: "assistant" as const,
      content: "알겠습니다. 홍길동 환자분의 백내장 수술 확인서를 작성하겠습니다.\\n\\n수술일: 2024년 1월 15일\\n수술명: 백내장 초음파유화술 및 인공수정체 삽입술\\n\\n추가로 필요한 정보가 있으신가요?",
      timestamp: new Date().toISOString(),
      provider: "openai",
    },
  ];

  return (
    <div className="p-4 max-w-full mx-auto">
      <h1 className="text-2xl font-bold mb-8">아이보틀 챗봇 컴포넌트 테스트</h1>
      
      {/* ChatHeader 컴포넌트 테스트 */}
      <div className="mb-8 space-y-4">
        <h2 className="text-xl font-semibold">ChatHeader 컴포넌트</h2>
        
        {/* 기본 헤더 */}
        <ChatHeader />
        
        {/* Provider 정보 포함 */}
        <ChatHeader
          title="아이보틀 챗봇"
          subtitle="의료 문서 작성 도우미"
          provider={{
            primary: "gemini",
            fallbackEnabled: true
          }}
          onClearChat={() => alert("새 대화 시작")}
          onExportChat={() => alert("대화 내보내기")}
          onOpenSettings={() => alert("설정 열기")}
        />
        
        {/* 사용량 정보 포함 (정상) */}
        <ChatHeader
          title="아이보틀 챗봇"
          provider={{
            primary: "openai",
            fallbackEnabled: false
          }}
          usage={{
            current: 10,
            limit: 50,
            remaining: 40,
            usageRate: 20
          }}
          onClearChat={() => alert("대화 초기화")}
          onOpenSettings={() => alert("설정 열기")}
        />
        
        {/* 사용량 경고 */}
        <ChatHeader
          title="아이보틀 챗봇"
          usage={{
            current: 45,
            limit: 50,
            remaining: 5,
            usageRate: 90
          }}
        />
        
        {/* 사용량 초과 */}
        <ChatHeader
          title="아이보틀 챗봇"
          usage={{
            current: 50,
            limit: 50,
            remaining: 0,
            usageRate: 100
          }}
        />
      </div>
      
      <h2 className="text-xl font-semibold mb-6">ChatMessage 컴포넌트</h2>
      
      {/* 메시지 리스트 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">일반 메시지</h2>
        <div className="space-y-4">
          {testMessages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              content={msg.content}
              timestamp={msg.timestamp}
              provider={msg.provider}
            />
          ))}
        </div>
      </div>

      {/* 로딩 상태 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
        <h2 className="text-lg font-semibold mb-4">로딩 상태</h2>
        <ChatMessage
          role="assistant"
          content=""
          timestamp={new Date().toISOString()}
          isLoading={true}
        />
      </div>

      {/* 다양한 길이의 메시지 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
        <h2 className="text-lg font-semibold mb-4">다양한 길이의 메시지</h2>
        <div className="space-y-4">
          <ChatMessage
            role="user"
            content="짧은 메시지"
            timestamp={new Date().toISOString()}
          />
          <ChatMessage
            role="assistant"
            content="이것은 매우 긴 메시지입니다. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
            timestamp={new Date().toISOString()}
            provider="gemini"
          />
        </div>
      </div>

      {/* ChatInput 컴포넌트 테스트 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-6">
        <h2 className="text-lg font-semibold p-6 pb-0">ChatInput 컴포넌트 테스트</h2>
        
        {/* 일반 상태 */}
        <div className="p-6">
          <h3 className="text-sm font-medium mb-2 text-gray-600">일반 상태</h3>
          <ChatInput
            onSendMessage={(msg) => {
              alert(`메시지 전송: ${msg}`);
            }}
          />
        </div>
        
        {/* 로딩 상태 */}
        <div className="p-6 pt-0">
          <h3 className="text-sm font-medium mb-2 text-gray-600">로딩 상태</h3>
          <ChatInput
            onSendMessage={() => {}}
            isLoading={true}
          />
        </div>
        
        {/* 사용량 제한 */}
        <div className="p-6 pt-0">
          <h3 className="text-sm font-medium mb-2 text-gray-600">사용량 제한 (2회 남음)</h3>
          <ChatInput
            onSendMessage={() => {}}
            dailyUsage={{ remaining: 2, limit: 50 }}
          />
        </div>
        
        {/* 사용량 초과 */}
        <div className="p-6 pt-0">
          <h3 className="text-sm font-medium mb-2 text-gray-600">사용량 초과</h3>
          <ChatInput
            onSendMessage={() => {}}
            dailyUsage={{ remaining: 0, limit: 50 }}
          />
        </div>
      </div>

      {/* 대화형 테스트 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-6">
        <h2 className="text-lg font-semibold p-6 pb-4">대화형 테스트</h2>
        <div className="p-6 pt-0">
          <div className="space-y-4 mb-4 min-h-[200px] max-h-[400px] overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-gray-500 text-center py-8">메시지를 입력하면 여기에 표시됩니다</p>
            ) : (
              messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  timestamp={msg.timestamp}
                  provider={msg.provider}
                />
              ))
            )}
          </div>
          <ChatInput
            onSendMessage={(content) => {
              const newMessage = {
                id: Date.now().toString(),
                role: "user" as const,
                content,
                timestamp: new Date().toISOString(),
              };
              setMessages([...messages, newMessage]);
              
              // 자동 응답 시뮬레이션
              setTimeout(() => {
                const reply = {
                  id: (Date.now() + 1).toString(),
                  role: "assistant" as const,
                  content: `"${content}"에 대한 자동 응답입니다.`,
                  timestamp: new Date().toISOString(),
                  provider: Math.random() > 0.5 ? "gemini" : "openai",
                };
                setMessages(prev => [...prev, reply]);
              }, 1000);
            }}
            dailyUsage={{ remaining: 45, limit: 50 }}
          />
        </div>
      </div>

      {/* ChatLayout 통합 테스트 */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">ChatLayout 통합 테스트 (모든 컴포넌트 조합)</h2>
        <ChatLayout
          header={
            <ChatHeader
              title="아이보틀 챗봇"
              provider={{
                primary: "gemini",
                fallbackEnabled: false
              }}
              usage={{
                current: 25,
                limit: 50,
                remaining: 25,
                usageRate: 50
              }}
              onClearChat={() => setMessages([])}
            />
          }
          messages={
            <>
              {messages.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <p className="text-lg mb-2">대화를 시작해보세요 👋</p>
                  <p className="text-sm">아래 입력창에 메시지를 입력하면 여기에 표시됩니다</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    role={msg.role}
                    content={msg.content}
                    timestamp={msg.timestamp}
                    provider={msg.provider}
                  />
                ))
              )}
            </>
          }
          input={
            <ChatInput
              onSendMessage={(content) => {
                const newMessage = {
                  id: Date.now().toString(),
                  role: "user" as const,
                  content,
                  timestamp: new Date().toISOString(),
                };
                setMessages(prev => [...prev, newMessage]);
                
                // 자동 응답 시뮬레이션
                setTimeout(() => {
                  const reply = {
                    id: (Date.now() + 1).toString(),
                    role: "assistant" as const,
                    content: `"${content}"에 대한 통합 테스트 응답입니다. 이 메시지는 ChatLayout 컴포넌트 내에서 생성되었습니다.`,
                    timestamp: new Date().toISOString(),
                    provider: Math.random() > 0.5 ? "gemini" : "openai",
                  };
                  setMessages(prev => [...prev, reply]);
                }, 1000);
              }}
              dailyUsage={{ remaining: 25, limit: 50 }}
            />
          }
          containerHeight="900px"
        />
      </div>
    </div>
  );
}
