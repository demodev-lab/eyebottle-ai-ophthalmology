"use client";

import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { chatbotV2Storage } from '@/lib/chatbot-v2/storage';
import { UsageIndicator, UsageIndicatorCompact } from '@/components/chatbot-v2/usage-indicator';
import type { ChatbotV2SystemConfig, ChatbotV2ProviderConfig } from '@/lib/chatbot-v2/storage';

interface ChatMessage {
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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [systemConfig, setSystemConfig] = useState<ChatbotV2SystemConfig | null>(null);
  const [providerConfig, setProviderConfig] = useState<ChatbotV2ProviderConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyUsage, setDailyUsage] = useState<DailyUsageInfo | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !user) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    try {
      console.log('📨 챗봇 V2 API 요청 시작:', inputMessage.substring(0, 50) + '...');
      
      // provider 설정 포함
      const requestBody: any = {
        message: inputMessage.trim(),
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

      const assistantMessage: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: data.message.content || data.message,
        provider: data.provider,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
    } catch (err: any) {
      console.error('❌ 챗봇 V2 API 오류:', err);
      
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: `죄송합니다. 요청을 처리하는 중 오류가 발생했습니다.\n\n오류 내용: ${err.message}\n\n잠시 후 다시 시도해주세요.`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setError(err.message);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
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
    <div className="max-w-4xl mx-auto">
      {/* 상태 표시 헤더 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">챗봇 V2</h1>
            {providerConfig && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">주 제공자:</span>
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  providerConfig.primary_provider === 'gemini' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {providerConfig.primary_provider === 'gemini' ? '🤖 Gemini' : '🧠 OpenAI'}
                </div>
                {providerConfig.fallback_enabled && (
                  <span className="text-xs text-gray-500">+ 폴백 활성화</span>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {/* 사용량 표시 (컴팩트) */}
            <div className="hidden sm:block">
              <UsageIndicatorCompact usage={dailyUsage} />
            </div>
            
            <button
              onClick={clearMessages}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              🗑️ 대화 초기화
            </button>
            <a
              href="/chatbotv2/admin"
              className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
            >
              ⚙️ 설정
            </a>
          </div>
        </div>
        
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">⚠️ {error}</p>
          </div>
        )}

        {usageError && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-700">⚠️ 사용량 정보 로드 실패: {usageError}</p>
          </div>
        )}

        {/* 사용량 상세 정보 (모바일에서도 표시) */}
        {dailyUsage && (
          <div className="mt-3">
            <UsageIndicator usage={dailyUsage} showDetails={true} />
          </div>
        )}
      </div>

      {/* 채팅 영역 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 flex flex-col h-[600px]">
        {/* 메시지 목록 */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-3xl rounded-xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>
                
                {/* 메타 정보 */}
                <div className={`text-xs mt-2 flex items-center justify-between ${
                  message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
                  {message.provider && (
                    <span className="ml-2">
                      {message.provider === 'gemini' ? '🤖 Gemini' : '🧠 OpenAI'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-xl px-4 py-3 max-w-xs">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                  <span className="text-sm text-gray-600">응답 생성 중...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* 입력 영역 */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex space-x-3">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="메시지를 입력하세요... (Shift+Enter: 줄바꿈, Enter: 전송)"
              className="flex-1 resize-none rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading || (dailyUsage && dailyUsage.remaining === 0)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={dailyUsage && dailyUsage.remaining === 0 ? '일일 사용량 한도에 도달했습니다' : ''}
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                '전송'
              )}
            </button>
          </div>
          
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            <span>
              💡 의료 문서 작성을 위해 환자명, 진단명, 날짜 등 정확한 정보를 제공해주세요.
            </span>
            {dailyUsage && (
              <span className={`flex items-center gap-1 ${
                dailyUsage.remaining === 0 ? 'text-red-600' : 
                dailyUsage.usageRate >= 80 ? 'text-orange-600' : 'text-gray-500'
              }`}>
                📊 남은 횟수: {dailyUsage.remaining}회
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}