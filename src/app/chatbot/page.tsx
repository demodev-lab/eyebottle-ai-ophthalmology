"use client";

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Copy, 
  Check, 
  FileText, 
  Calendar, 
  Eye, 
  Stethoscope, 
  AlertCircle, 
  Bot,
  User,
  Loader2,
  RotateCcw,
  Settings,
  Download,
  Trash2
} from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { 
  Message, 
  QuickTemplate, 
  ChatbotSession,
  SurgeryParams 
} from '@/types/chatbot';
import { DEFAULT_QUICK_TEMPLATES } from '@/types/chatbot';

export default function ChatbotPage() {
  // 상태 관리
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showQuickTemplates, setShowQuickTemplates] = useState(true);
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Clerk 사용자 정보
  const { user, isLoaded } = useUser();

  // 메시지 목록 스크롤
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 초기 환영 메시지
  useEffect(() => {
    if (isLoaded && messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: `안녕하세요, ${user?.firstName || '선생님'}! 👋\n\n저는 아이보틀 AI 진료보조 챗봇입니다.\n\n다음과 같은 업무를 도와드릴 수 있습니다:\n• 수술 기록 자동 생성\n• 영문 진단서 번역\n• 의료 기준 정보 제공 (장애진단, 병사용, 상해진단, 운전면허)\n\n아래 빠른 템플릿을 선택하거나 직접 입력해주세요.`,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [isLoaded, user, messages.length]);

  // 텍스트 영역 자동 높이 조절
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  // 메시지 복사
  const handleCopy = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(messageId);
      toast.success('복사되었습니다');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error('복사에 실패했습니다');
    }
  };

  // 빠른 템플릿 선택
  const handleQuickTemplate = (template: QuickTemplate) => {
    setInputValue(template.value);
    textareaRef.current?.focus();
  };

  // 메시지 전송
  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setShowQuickTemplates(false);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          userId: user?.id || 'anonymous',
        }),
      });

      if (!response.ok) {
        throw new Error('응답 생성에 실패했습니다');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message.content,
        timestamp: new Date(),
        metadata: data.usage ? {
          tokens: data.usage.totalTokens,
          processingTime: data.usage.processingTime,
        } : undefined,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('메시지 전송에 실패했습니다');
      
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 엔터키 처리
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 새 대화 시작
  const handleNewChat = () => {
    if (messages.length > 1) {
      if (confirm('현재 대화를 초기화하시겠습니까?')) {
        setMessages([]);
        setShowQuickTemplates(true);
      }
    }
  };

  // 대화 내보내기
  const handleExport = () => {
    const exportData = {
      sessionId: `session-${Date.now()}`,
      userId: user?.id || 'anonymous',
      userName: user?.fullName || 'Guest',
      messages: messages,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatbot-session-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('대화 내역이 내보내졌습니다');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* 상단 툴바 */}
      <div className="bg-white/80 backdrop-blur-sm rounded-t-2xl shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-800">AI 진료보조 챗봇</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleNewChat}
            className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1"
            title="새 대화"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">새 대화</span>
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1"
            title="내보내기"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">내보내기</span>
          </button>
        </div>
      </div>

      {/* 메시지 영역 */}
      <div className="flex-1 bg-white/60 backdrop-blur-sm overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-blue-600" />
                </div>
              )}
              
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {message.content}
                </pre>
                
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200/50">
                  <span className="text-xs opacity-60">
                    {format(message.timestamp, 'HH:mm', { locale: ko })}
                  </span>
                  
                  {message.role === 'assistant' && (
                    <button
                      onClick={() => handleCopy(message.content, message.id)}
                      className="ml-auto p-1 hover:bg-slate-200/50 rounded transition-colors"
                      title="복사"
                    >
                      {copiedId === message.id ? (
                        <Check className="w-3.5 h-3.5 text-green-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  )}
                  
                  {message.metadata?.tokens && (
                    <span className="text-xs opacity-60">
                      {message.metadata.tokens} tokens
                    </span>
                  )}
                </div>
              </div>
              
              {message.role === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-600" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-blue-600" />
              </div>
              <div className="bg-slate-100 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span className="text-sm text-slate-600">생각하는 중...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 빠른 템플릿 */}
      {showQuickTemplates && messages.length <= 1 && (
        <div className="bg-white/80 backdrop-blur-sm px-6 py-4 border-t border-slate-200/50">
          <p className="text-sm text-slate-600 mb-3">빠른 템플릿:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DEFAULT_QUICK_TEMPLATES.map((template) => (
              <button
                key={template.id}
                onClick={() => handleQuickTemplate(template)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-700 transition-colors flex items-center gap-2"
              >
                {template.icon === 'Eye' && <Eye className="w-4 h-4" />}
                {template.icon === 'FileText' && <FileText className="w-4 h-4" />}
                {template.icon === 'AlertCircle' && <AlertCircle className="w-4 h-4" />}
                <span className="truncate">{template.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 입력 영역 */}
      <div className="bg-white/80 backdrop-blur-sm rounded-b-2xl shadow-lg px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="메시지를 입력하세요... (Shift+Enter로 줄바꿈)"
                className="w-full px-4 py-3 pr-12 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[52px] max-h-[200px]"
                rows={1}
                disabled={isLoading}
              />
              <div className="absolute right-2 bottom-2 text-xs text-slate-400">
                {inputValue.length > 0 && `${inputValue.length}자`}
              </div>
            </div>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl transition-colors flex items-center gap-2 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
              <span className="hidden sm:inline">전송</span>
            </button>
          </div>
          
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span>Ctrl+Enter로 전송</span>
              <span>•</span>
              <span>Shift+Enter로 줄바꿈</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>AI 준비됨</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}