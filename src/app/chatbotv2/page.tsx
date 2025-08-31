"use client";

import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { chatbotV2Storage } from '@/lib/chatbot-v2/storage';
import { ChatMessage } from '@/components/chatbot-v2/chat/ChatMessage';
import { ChatInput } from '@/components/chatbot-v2/chat/ChatInput';
import { ChatHeader } from '@/components/chatbot-v2/chat/ChatHeader';
import { ChatLayout } from '@/components/chatbot-v2/chat/ChatContainer';
import { QuickActions } from '@/components/chatbot-v2/chat/QuickActions';
import type { ChatbotV2SystemConfig, ChatbotV2ProviderConfig } from '@/lib/chatbot-v2/storage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
  timestamp: string;
}

interface DailyUsageInfo {
  current: number;
  limit: number;
  remaining: number;
  usageRate: number;
  resetAt: string;
}

export default function ChatbotV2Page() {
  const { user, isLoaded } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemConfig, setSystemConfig] = useState<ChatbotV2SystemConfig | null>(null);
  const [providerConfig, setProviderConfig] = useState<ChatbotV2ProviderConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyUsage, setDailyUsage] = useState<DailyUsageInfo | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 초기 설정 로드
  useEffect(() => {
    try {
      const config = chatbotV2Storage.system.getSystemConfig();
      const provider = chatbotV2Storage.system.getProviderConfig();
      
      setSystemConfig(config);
      setProviderConfig(provider);
      
      console.log('📋 챗봇 V2 설정 로드 완료:', { config: config.name, provider: provider.primary_provider });
    } catch (err) {
      console.error('❌ 설정 로드 실패:', err);
      setError('설정을 불러오는데 실패했습니다');
    }
  }, []);

  // 사용량 정보 로드
  useEffect(() => {
    const loadUsageInfo = async () => {
      if (!user) return;

      try {
        console.log('📊 사용량 정보 로드 중...');
        const response = await fetch('/api/chatbot-v2?action=usage');
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        setDailyUsage(data.daily);
        setUsageError(null);
        
        console.log('✅ 사용량 정보 로드 완료:', data.daily);
      } catch (err: any) {
        console.error('❌ 사용량 정보 로드 실패:', err);
        setUsageError(err.message);
      }
    };

    if (isLoaded && user) {
      loadUsageInfo();
    }
  }, [user, isLoaded]);

  // 메시지 목록 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 초기 환영 메시지
  useEffect(() => {
    if (systemConfig && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: `안녕하세요! 아이보틀 챗봇 V2입니다. 💡

저는 안과 전문의의 진료보조 AI로, 다음과 같은 의료 문서 작성을 도와드립니다:

📄 **작성 가능한 문서**
• 수술확인서
• 진단서 (일반, 장애, 병역, 운전면허용)
• 처방전
• 소견서

💡 **사용 방법**
문서 종류와 환자 정보를 알려주시면, 정확한 형식으로 작성해드립니다.

예: "백내장 수술확인서 작성해주세요. 환자명: 홍길동, 수술일: 2024년 1월 15일"

무엇을 도와드릴까요?`,
        timestamp: new Date().toISOString()
      }]);
    }
  }, [systemConfig, messages.length]);

  const handleMessage = (messageContent: string) => {
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    handleApiRequest(messageContent);
  };

  const handleApiRequest = async (messageContent: string) => {
    if (!user) return;

    try {
      console.log('📨 챗봇 V2 API 요청 시작:', messageContent.substring(0, 50) + '...');
      
      // provider 설정 포함
      const requestBody: any = {
        message: messageContent.trim(),
        conversation_history: messages.slice(-5) // 최근 5개 메시지만 포함
      };

      // localStorage에서 저장된 provider 설정 추가
      if (providerConfig) {
        requestBody.provider_settings = {
          primary_provider: providerConfig.primary_provider,
          fallback_enabled: providerConfig.fallback_enabled
        };
        console.log('🔧 Provider 설정 포함:', requestBody.provider_settings);
      }

      // localStorage에서 저장된 시스템 설정 추가 (관리자가 설정한 프롬프트와 의료 기준)
      if (systemConfig) {
        requestBody.systemConfig = {
          system_prompt: systemConfig.system_prompt,
          medical_criteria: systemConfig.medical_criteria
        };
        console.log('📋 시스템 설정 포함: 프롬프트 길이', systemConfig.system_prompt?.length, '자');
      }

      const response = await fetch('/api/chatbot-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // 사용량 초과 에러 처리
        if (response.status === 429) {
          if (errorData.usage) {
            setDailyUsage(errorData.usage);
          }
          throw new Error(errorData.message || '일일 사용량 한도를 초과했습니다');
        }
        
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ 챗봇 V2 API 응답 완료:', {
        provider: data.provider,
        usage: data.usage,
        dailyUsage: data.dailyUsage
      });

      // 사용량 정보 업데이트
      if (data.dailyUsage) {
        setDailyUsage(data.dailyUsage);
        setUsageError(null);
      }

      const assistantMessage: Message = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: data.message.content || data.message,
        provider: data.provider,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
    } catch (err: any) {
      console.error('❌ 챗봇 V2 API 오류:', err);
      
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: `죄송합니다. 요청을 처리하는 중 오류가 발생했습니다.\n\n오류 내용: ${err.message}\n\n잠시 후 다시 시도해주세요.`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
    setError(null);
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">로그인이 필요합니다</h2>
        <p className="text-gray-600">챗봇 V2를 사용하려면 로그인해주세요.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-full mx-auto">
      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">⚠️ {error}</p>
        </div>
      )}

      {usageError && (
        <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-700">⚠️ 사용량 정보 로드 실패: {usageError}</p>
        </div>
      )}

      <ChatLayout
        header={
          <ChatHeader
            title="아이보틀 챗봇"
            provider={providerConfig ? {
              primary: providerConfig.primary_provider,
              fallbackEnabled: false
            } : undefined}
            usage={dailyUsage ? {
              current: dailyUsage.current,
              limit: dailyUsage.limit,
              remaining: dailyUsage.remaining,
              usageRate: dailyUsage.usageRate
            } : undefined}
            onClearChat={clearMessages}
          />
        }
        messages={
          <>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
                provider={message.provider}
              />
            ))}
            
            {messages.length === 1 && messages[0].id === 'welcome' && (
              <QuickActions onQuickQuestion={handleMessage} />
            )}
            
            {isLoading && (
              <ChatMessage
                role="assistant"
                content=""
                timestamp={new Date().toISOString()}
                isLoading={true}
              />
            )}
            
            <div ref={messagesEndRef} />
          </>
        }
        input={
          <ChatInput
            onSendMessage={handleMessage}
            isLoading={isLoading}
            dailyUsage={dailyUsage ? {
              remaining: dailyUsage.remaining,
              limit: dailyUsage.limit
            } : undefined}
            placeholder="💡 의료 문서 작성을 위해 환자명, 진단명, 날짜 등 정확한 정보를 제공해주세요."
          />
        }
        containerHeight="600px"
      />
    </div>
  );
}