"use client";

import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { chatbotStorage, examplesStorage } from '@/lib/chatbot/storage';
import { getUserProfile } from '@/lib/supabase-storage';
import { ChatMessage } from '@/components/chatbot/chat/ChatMessage';
import { ChatInput } from '@/components/chatbot/chat/ChatInput';
import { LeftSidebar } from '@/components/chatbot/chat/LeftSidebar';
import type { ChatbotSystemConfig, ChatbotProviderConfig } from '@/lib/chatbot/storage';
import type { HospitalProfile } from '@/lib/chatbot/types';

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

export default function ChatbotPage() {
  const { user, isLoaded } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemConfig, setSystemConfig] = useState<ChatbotSystemConfig | null>(null);
  const [providerConfig, setProviderConfig] = useState<ChatbotProviderConfig | null>(null);
  const [hospitalProfile, setHospitalProfile] = useState<HospitalProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyUsage, setDailyUsage] = useState<DailyUsageInfo | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 초기 설정 로드 (Supabase에서)
  useEffect(() => {
    const loadConfig = async () => {
      try {
        console.log('📋 Supabase에서 챗봇 설정 로드 시작...');
        const config = await chatbotStorage.system.getSystemConfigAsync();
        const provider = await chatbotStorage.system.getProviderConfigAsync();

        setSystemConfig(config);
        setProviderConfig(provider);

        console.log('✅ 아이보틀 챗봇 설정 로드 완료 (Supabase):', {
          config: config.name,
          provider: provider.primary_provider,
          fallback: provider.fallback_enabled
        });
      } catch (err) {
        console.error('❌ 설정 로드 실패:', err);
        setError('설정을 불러오는데 실패했습니다');
      }
    };

    loadConfig();
  }, []);

  // 사용량 정보 로드
  useEffect(() => {
    const loadUsageInfo = async () => {
      if (!user) return;

      try {
        console.log('📊 사용량 정보 로드 중...');
        const response = await fetch('/api/chatbot?action=usage');
        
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

  // 병원 프로필 로드
  useEffect(() => {
    const loadHospitalProfile = async () => {
      if (!user) return;
      
      try {
        console.log('🏥 병원 프로필 로드 중...');
        const profile = await getUserProfile();
        
        if (profile) {
          const hospitalData: HospitalProfile = {
            doctor_name: profile.doctor_name || '',
            hospital_name: profile.hospital_name || '',
            hospital_address: profile.hospital_address || '',
            hospital_phone: profile.hospital_phone,
            license_number: profile.license_number,
            logo_url: profile.logo_url
          };
          
          setHospitalProfile(hospitalData);
          console.log('✅ 병원 프로필 로드 완료:', hospitalData.hospital_name);
        } else {
          console.log('📋 병원 프로필 없음');
        }
      } catch (err) {
        console.error('❌ 병원 프로필 로드 실패:', err);
        // 병원 프로필 로드 실패는 무시 (선택사항)
      }
    };
    
    if (isLoaded && user) {
      loadHospitalProfile();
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
        content: `안녕하세요! 아이보틀 챗봇입니다. 💡

저는 안과 전문의의 진료보조 AI로, 다음과 같은 의료 문서 작성을 도와드립니다:

📄 **작성 가능한 문서**
• 수술확인서
• 진단서 (일반, 영문 번역)
• 소견서

📊 **의료 기준 정보 제공**
• 장애 진단 기준 (시력 장애 등급)
• 병사용 진단 기준 (병역 판정)
• 운전면허 진단 기준 (1종/2종)
• 상해 진단 기준
※ 특수 진단서 작성 기능은 추후 업데이트 예정입니다

💡 **사용 방법**
문서 종류와 환자 정보를 알려주시면, 정확한 형식으로 작성해드립니다.
${hospitalProfile ? '✅ 병원 정보(의사명, 병원 주소)가 자동으로 입력됩니다.' : '⚠️ [설정 > 병원 정보]에서 의사명과 병원 주소를 등록하시면 모든 문서에 자동 입력됩니다.'}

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
      console.log('📨 아이보틀 챗봇 API 요청 시작:', messageContent.substring(0, 50) + '...');
      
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

      // 시스템 설정: 미로딩 시 즉시 재로딩 폴백
      try {
        const effectiveConfig = systemConfig || (await Promise.resolve(chatbotStorage.system.getSystemConfig()));
        if (effectiveConfig?.system_prompt) {
          requestBody.systemConfig = {
            system_prompt: effectiveConfig.system_prompt,
            medical_criteria: effectiveConfig.medical_criteria
          };
          console.log('📋 시스템 설정 포함:', {
            length: effectiveConfig.system_prompt.length,
            head: effectiveConfig.system_prompt.slice(0, 80)
          });
        }
      } catch (e) {
        console.warn('⚠️ systemConfig 로딩 실패, 기본값 사용');
      }

      // 활성 예시 포함
      try {
        const activeExamples = await Promise.resolve(examplesStorage.getActiveExamples(user.id));
        if (activeExamples.length > 0) {
          requestBody.user_examples = activeExamples;
          console.log('📚 활성 예시 포함:', activeExamples.length, '개');
        }
      } catch (exampleError) {
        console.error('❌ 예시 로드 실패:', exampleError);
        // 예시 로드 실패는 요청을 중단하지 않음
      }

      // 병원 프로필 포함
      if (hospitalProfile) {
        requestBody.hospitalProfile = hospitalProfile;
        console.log('🏥 병원 프로필 포함:', hospitalProfile.hospital_name);
      }

      const response = await fetch('/api/chatbot', {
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
      
      console.log('✅ 아이보틀 챗봇 API 응답 완료:', {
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
      console.error('❌ 아이보틀 챗봇 API 오류:', err);
      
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
        <p className="text-gray-600">아이보틀 챗봇을 사용하려면 로그인해주세요.</p>
      </div>
    );
  }

  return (
    <div className="p-2 max-w-full mx-auto">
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

      {/* 메인 레이아웃: 왼쪽 사이드바 + 채팅 영역 */}
      <div className="flex gap-4" style={{ height: 'calc(100vh - 120px)' }}>
        {/* 왼쪽 사이드바 */}
        <LeftSidebar
          usage={dailyUsage ? {
            current: dailyUsage.current,
            limit: dailyUsage.limit,
            remaining: dailyUsage.remaining,
            usageRate: dailyUsage.usageRate
          } : undefined}
          onQuickQuestion={handleMessage}
          onClearChat={clearMessages}
        />

        {/* 채팅 영역 */}
        <div className="flex-1 flex flex-col bg-white rounded-xl shadow-lg border border-gray-200">
          {/* 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-6" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
                provider={message.provider}
              />
            ))}
            
            {isLoading && (
              <ChatMessage
                role="assistant"
                content=""
                timestamp={new Date().toISOString()}
                isLoading={true}
              />
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 입력 영역 */}
          <ChatInput
            onSendMessage={handleMessage}
            isLoading={isLoading}
            dailyUsage={dailyUsage ? {
              remaining: dailyUsage.remaining,
              limit: dailyUsage.limit
            } : undefined}
            placeholder={hospitalProfile 
              ? "💡 문서 종류와 환자 정보를 입력해주세요. (병원 정보는 자동 입력됩니다)"
              : "💡 문서 종류와 환자 정보를 입력해주세요. (설정에서 병원 정보 등록 시 자동 입력)"
            }
          />
        </div>
      </div>
    </div>
  );
}