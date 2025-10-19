"use client";

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useAdmin } from '@/hooks/use-admin';
import { chatbotStorage } from '@/lib/chatbot/storage';
import type { ChatbotSystemConfig, ChatbotProviderConfig } from '@/lib/chatbot/storage';

export default function ChatbotAdminPage() {
  const { user, isLoaded } = useUser();
  const { isAdmin } = useAdmin();
  const [activeTab, setActiveTab] = useState<'system' | 'provider' | 'stats'>('system');
  
  // 시스템 설정
  const [systemConfig, setSystemConfig] = useState<ChatbotSystemConfig | null>(null);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  
  // 의료 기준
  const [medicalCriteria, setMedicalCriteria] = useState({
    disability: '',
    military: '',
    driving: '',
    injury: ''
  });
  const [activeMedicalTab, setActiveMedicalTab] = useState<'disability' | 'military' | 'driving' | 'injury'>('disability');
  const [isEditingMedical, setIsEditingMedical] = useState(false);
  
  // 제공자 설정
  const [_providerConfig, setProviderConfig] = useState<ChatbotProviderConfig | null>(null);
  const [primaryProvider, setPrimaryProvider] = useState<'gemini' | 'openai'>('gemini');
  const [fallbackEnabled, setFallbackEnabled] = useState(true);
  
  // OpenAI 모델 설정
  const [openaiPrimaryModel, _setOpenaiPrimaryModel] = useState('gpt-5-nano');
  const [openaiFallbackModel, _setOpenaiFallbackModel] = useState('gpt-4o-mini');
  
  // API 상태 체크
  const [providerHealth, setProviderHealth] = useState<{
    gemini: { configured: boolean; available: boolean; lastChecked?: string };
    openai: { configured: boolean; available: boolean; lastChecked?: string };
  } | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  
  // 상태
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 시스템 상태
  const [systemStatus, setSystemStatus] = useState<{
    storage_type: string;
    system_config: { id: string; name: string; is_active: boolean; updated_at: string };
    provider_config: { primary: string; fallback_enabled: boolean; gemini_available: boolean; openai_available: boolean };
    timestamp: string;
  } | null>(null);

  // API 상태 체크 함수
  const checkProviderHealth = async () => {
    setIsCheckingHealth(true);
    try {
      console.log('🏥 제공자 상태 체크 시작...');
      const response = await fetch('/api/chatbot?action=health');
      const data = await response.json();
      
      if (data.providers) {
        setProviderHealth(data.providers);
        console.log('✅ 제공자 상태 체크 완료:', data.providers);
      }
    } catch (error) {
      console.error('❌ 제공자 상태 체크 실패:', error);
      showMessage('error', 'API 상태 확인에 실패했습니다');
    } finally {
      setIsCheckingHealth(false);
    }
  };

  // 초기 데이터 로드
  useEffect(() => {
    if (!isAdmin) return;

    const loadData = async () => {
      try {
        const config = await chatbotStorage.system.getSystemConfigAsync();
        const provider = await chatbotStorage.system.getProviderConfigAsync();

        setSystemConfig(config);
        setSystemPrompt(config.system_prompt);
        setMedicalCriteria(config.medical_criteria || {
          disability: '',
          military: '',
          driving: '',
          injury: ''
        });

        setProviderConfig(provider);
        setPrimaryProvider(provider.primary_provider);
        setFallbackEnabled(provider.fallback_enabled);

        // 시스템 상태 로드
        const status = await chatbotStorage.getSystemStatus();
        setSystemStatus(status);

        console.log('📋 관리자 설정 로드 완료');

        // 페이지 로드 시 자동으로 상태 체크
        checkProviderHealth();
      } catch (error) {
        console.error('❌ 설정 로드 실패:', error);
        showMessage('error', '설정을 불러오는데 실패했습니다');
      }
    };

    loadData();
  }, [isAdmin]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // 시스템 프롬프트 저장
  const saveSystemPrompt = async () => {
    if (!systemPrompt.trim()) {
      showMessage('error', '시스템 프롬프트를 입력해주세요');
      return;
    }

    setIsLoading(true);
    try {
      const updated = await chatbotStorage.system.updateSystemPrompt(systemPrompt);
      setSystemConfig(updated);
      setIsEditingPrompt(false);

      // 시스템 상태 업데이트
      const status = await chatbotStorage.getSystemStatus();
      setSystemStatus(status);

      showMessage('success', '시스템 프롬프트가 저장되었습니다');
    } catch (error) {
      console.error('❌ 시스템 프롬프트 저장 실패:', error);
      showMessage('error', '저장에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 의료 기준 저장
  const saveMedicalCriteria = async () => {
    setIsLoading(true);
    try {
      const updated = await chatbotStorage.system.updateMedicalCriteria(medicalCriteria);
      setSystemConfig(updated);
      setIsEditingMedical(false);

      // 시스템 상태 업데이트
      const status = await chatbotStorage.getSystemStatus();
      setSystemStatus(status);

      showMessage('success', '의료 기준이 저장되었습니다');
    } catch (error) {
      console.error('❌ 의료 기준 저장 실패:', error);
      showMessage('error', '저장에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 제공자 설정 저장
  const saveProviderConfig = async () => {
    setIsLoading(true);
    try {
      const updated = await chatbotStorage.system.updateProviderConfig({
        primary_provider: primaryProvider,
        fallback_enabled: fallbackEnabled
      });
      setProviderConfig(updated);

      // 시스템 상태 업데이트
      const status = await chatbotStorage.getSystemStatus();
      setSystemStatus(status);

      // 모델 설정 로그
      console.log('🔧 제공자 설정 업데이트:', {
        primary_provider: primaryProvider,
        fallback_enabled: fallbackEnabled,
        openai_primary: openaiPrimaryModel,
        openai_fallback: openaiFallbackModel
      });

      // 제공자에 따른 메시지 표시
      const providerName = primaryProvider === 'gemini' ? '🤖 Google Gemini' : `🧠 OpenAI (${openaiPrimaryModel})`;
      const fallbackStatus = fallbackEnabled ? '✅ 활성화' : '❌ 비활성화';

      showMessage('success', `제공자 설정이 저장되었습니다. 주 제공자: ${providerName}, 폴백: ${fallbackStatus}`);
    } catch (error) {
      console.error('❌ 제공자 설정 저장 실패:', error);
      showMessage('error', '저장에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };
  
  // OpenAI 모델 정보
  const _getModelInfo = (modelName: string) => {
    const modelInfo: Record<string, { 
      description: string; 
      pricing: string; 
      contextWindow: string; 
      features: string[] 
    }> = {
      'gpt-5-nano': {
        description: 'GPT-5 제품군 중 가장 빠르고 비용 효율적인 모델. 요약 및 분류 작업에 최적화됨',
        pricing: '$0.05/1M input, $0.40/1M output',
        contextWindow: '400K 토큰',
        features: ['가장 빠른 속도', '최고 비용 효율성', '요약/분류 전문']
      },
      'gpt-5-mini': {
        description: 'GPT-5 제품군의 중간 성능 모델',
        pricing: '$0.25/1M input, $2.00/1M output',
        contextWindow: '400K 토큰',
        features: ['균형잡힌 성능', '합리적 가격', '범용 작업']
      },
      'gpt-5': {
        description: 'GPT-5 제품군의 최고 성능 모델',
        pricing: '$1.25/1M input, $10.00/1M output',
        contextWindow: '400K 토큰',
        features: ['최고 품질', '복잡한 추론', '전문 작업']
      },
      'gpt-4o-mini': {
        description: 'GPT-4 제품군의 빠르고 효율적인 모델',
        pricing: '$0.15/1M input, $0.60/1M output',
        contextWindow: '128K 토큰',
        features: ['검증된 안정성', '빠른 응답', '범용 작업']
      },
      'gpt-4o': {
        description: 'GPT-4 제품군의 고성능 모델',
        pricing: '$2.50/1M input, $10.00/1M output',
        contextWindow: '128K 토큰',
        features: ['높은 품질', '멀티모달', '복잡한 작업']
      }
    };
    
    return modelInfo[modelName] || {
      description: '알 수 없는 모델',
      pricing: '정보 없음',
      contextWindow: '정보 없음',
      features: []
    };
  };

  // 설정 초기화
  const resetToDefaults = async () => {
    if (!confirm('모든 설정을 초기값으로 되돌리시겠습니까?')) return;

    setIsLoading(true);
    try {
      await chatbotStorage.system.resetToDefaults();

      // 새로 로드
      const config = await chatbotStorage.system.getSystemConfigAsync();
      const provider = await chatbotStorage.system.getProviderConfigAsync();

      setSystemConfig(config);
      setSystemPrompt(config.system_prompt);
      setMedicalCriteria(config.medical_criteria || {
        disability: '',
        military: '',
        driving: '',
        injury: ''
      });
      setProviderConfig(provider);
      setPrimaryProvider(provider.primary_provider);
      setFallbackEnabled(provider.fallback_enabled);

      // 시스템 상태 업데이트
      const status = await chatbotStorage.getSystemStatus();
      setSystemStatus(status);

      showMessage('success', '설정이 초기화되었습니다');
    } catch (error) {
      console.error('❌ 설정 초기화 실패:', error);
      showMessage('error', '초기화에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 백업 생성
  const createBackup = async () => {
    try {
      const backup = await chatbotStorage.system.createBackup();
      const blob = new Blob([backup], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chatbot-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      showMessage('success', '백업 파일이 다운로드되었습니다');
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      showMessage('error', '백업 생성에 실패했습니다');
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">접근 권한이 없습니다</h2>
        <p className="text-gray-600">관리자 권한이 필요합니다.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* 헤더 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">아이보틀 챗봇 관리자</h1>
              <p className="text-gray-600 mt-1">시스템 설정 및 제공자 관리</p>
            </div>
            
            {/* 컴팩트한 제공자 상태 표시 - 실제 API 상태 사용 */}
            <div className="flex items-center gap-2 ml-6">
              {providerHealth ? (
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <span className="text-xs text-gray-500">API 상태:</span>
                  <div className="flex items-center gap-1">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                      providerHealth.gemini.available
                        ? 'bg-green-100 text-green-700'
                        : providerHealth.gemini.configured
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                        providerHealth.gemini.available ? 'bg-green-500' : 
                        providerHealth.gemini.configured ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></span>
                      Gemini
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                      providerHealth.openai.available
                        ? 'bg-green-100 text-green-700'
                        : providerHealth.openai.configured
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                        providerHealth.openai.available ? 'bg-green-500' : 
                        providerHealth.openai.configured ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></span>
                      OpenAI
                    </span>
                  </div>
                  <button
                    onClick={checkProviderHealth}
                    disabled={isCheckingHealth}
                    className="ml-2 p-1 hover:bg-gray-200 rounded transition-colors"
                    title="상태 새로고침"
                  >
                    {isCheckingHealth ? (
                      <svg className="animate-spin h-3 w-3 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="h-3 w-3 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    )}
                  </button>
                </div>
              ) : (
                <div className="px-3 py-2 bg-gray-50 rounded-lg">
                  <span className="text-xs text-gray-500">상태 확인 중...</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={createBackup}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              💾 백업 다운로드
            </button>
            <button
              onClick={resetToDefaults}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              🔄 초기화
            </button>
          </div>
        </div>
        
        {message && (
          <div className={`mt-4 p-3 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.text}
          </div>
        )}
      </div>

      {/* 탭 네비게이션 */}
      <div className="flex space-x-1 mb-6">
        {[
          { id: 'system', label: '🤖 시스템 설정', desc: '프롬프트 및 의료 기준' },
          { id: 'provider', label: '⚙️ 제공자 설정', desc: 'AI 모델 우선순위' },
          { id: 'stats', label: '📊 통계', desc: '사용량 및 성능' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-blue-600 hover:bg-white/50'
            }`}
          >
            <div className="text-left">
              <div>{tab.label}</div>
              <div className={`text-xs ${activeTab === tab.id ? 'text-blue-100' : 'text-slate-500'}`}>
                {tab.desc}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* 탭 콘텐츠 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-6">
        {activeTab === 'system' && (
          <div className="space-y-8">
            {/* 시스템 프롬프트 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">시스템 프롬프트</h3>
                <button
                  onClick={() => setIsEditingPrompt(!isEditingPrompt)}
                  className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  {isEditingPrompt ? '취소' : '편집'}
                </button>
              </div>
              
              {isEditingPrompt ? (
                <div className="space-y-3">
                  <textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="시스템 프롬프트를 입력하세요..."
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={saveSystemPrompt}
                      disabled={isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? '저장 중...' : '시스템 프롬프트 저장'}
                    </button>
                    <button
                      onClick={() => {
                        setSystemPrompt(systemConfig?.system_prompt || '');
                        setIsEditingPrompt(false);
                      }}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700">
                    {systemConfig?.system_prompt}
                  </pre>
                </div>
              )}
            </div>

            {/* 의료 기준 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">의료 기준 정보</h3>
                <button
                  onClick={() => setIsEditingMedical(!isEditingMedical)}
                  className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  {isEditingMedical ? '취소' : '편집'}
                </button>
              </div>
              
              {/* 의료 기준 탭 */}
              <div className="flex space-x-1 mb-4">
                {[
                  { id: 'disability', label: '🦽 장애진단' },
                  { id: 'military', label: '🪖 병역판정' },
                  { id: 'driving', label: '🚗 운전면허' },
                  { id: 'injury', label: '🩹 외상진단' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveMedicalTab(tab.id as any)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeMedicalTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              
              {isEditingMedical ? (
                <div className="space-y-3">
                  <textarea
                    value={medicalCriteria[activeMedicalTab]}
                    onChange={(e) => setMedicalCriteria(prev => ({
                      ...prev,
                      [activeMedicalTab]: e.target.value
                    }))}
                    className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder={`${activeMedicalTab} 기준을 입력하세요...`}
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={saveMedicalCriteria}
                      disabled={isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? '저장 중...' : '의료 기준 저장'}
                    </button>
                    <button
                      onClick={() => {
                        setMedicalCriteria(systemConfig?.medical_criteria || {
                          disability: '', military: '', driving: '', injury: ''
                        });
                        setIsEditingMedical(false);
                      }}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700">
                    {systemConfig?.medical_criteria?.[activeMedicalTab] || ''}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'provider' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI 제공자 설정</h3>
                {providerHealth && (
                  <div className="mt-2 text-xs text-gray-500">
                    마지막 확인: {new Date(providerHealth.gemini.lastChecked || '').toLocaleTimeString()}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={checkProviderHealth}
                  disabled={isCheckingHealth}
                  className="px-3 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  {isCheckingHealth ? '확인 중...' : '🔄 상태 확인'}
                </button>
                <button
                  onClick={saveProviderConfig}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? '저장 중...' : '설정 저장'}
                </button>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* 주 제공자 선택 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">주 제공자</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="gemini"
                        checked={primaryProvider === 'gemini'}
                        onChange={(e) => setPrimaryProvider(e.target.value as 'gemini' | 'openai')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm">🤖 Google Gemini (빠름, 무료)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="openai"
                        checked={primaryProvider === 'openai'}
                        onChange={(e) => setPrimaryProvider(e.target.value as 'gemini' | 'openai')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm">🧠 OpenAI GPT (고품질, 유료)</span>
                    </label>
                  </div>
                </div>

                {/* 폴백 설정 */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">폴백 설정</label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={fallbackEnabled}
                      onChange={(e) => setFallbackEnabled(e.target.checked)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm">자동 폴백 활성화</span>
                  </label>
                  <p className="text-xs text-gray-500">
                    주 제공자 실패 시 자동으로 다른 제공자로 전환합니다.
                  </p>
                </div>
              </div>

              {/* API 상태 상세 정보 */}
              {providerHealth && (
                <div className="border-t pt-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">📊 API 상태 상세</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-700">🤖 Google Gemini</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          providerHealth.gemini.available ? 'bg-green-100 text-green-700' :
                          providerHealth.gemini.configured ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {providerHealth.gemini.available ? '✅ 정상' :
                           providerHealth.gemini.configured ? '⚠️ 연결 불가' :
                           '❌ 미설정'}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <div>API 키: {providerHealth.gemini.configured ? '설정됨' : '미설정'}</div>
                        <div>상태: {providerHealth.gemini.available ? '사용 가능' : '사용 불가'}</div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-700">🧠 OpenAI</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          providerHealth.openai.available ? 'bg-green-100 text-green-700' :
                          providerHealth.openai.configured ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {providerHealth.openai.available ? '✅ 정상' :
                           providerHealth.openai.configured ? '⚠️ 연결 불가' :
                           '❌ 미설정'}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <div>API 키: {providerHealth.openai.configured ? '설정됨' : '미설정'}</div>
                        <div>상태: {providerHealth.openai.available ? '사용 가능' : '사용 불가'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 자동 폴백 시스템 설명 */}
              <div className="border-t pt-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">🔄 자동 폴백 시스템</h4>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <div className="text-blue-600 text-lg mr-3">💡</div>
                    <div className="text-sm">
                      <div className="font-medium text-blue-900 mb-2">다단계 폴백으로 99.9% 가용성 보장</div>
                      <div className="text-blue-800 space-y-2">
                        {primaryProvider === 'gemini' ? (
                          <>
                            <div>
                              <strong>📍 현재 설정 순서:</strong>
                            </div>
                            <div className="ml-4 space-y-1">
                              <div>1️⃣ <strong>Google Gemini 2.0 Flash</strong> (주 제공자)</div>
                              <div>2️⃣ <strong>OpenAI GPT-5 nano</strong> → <strong>GPT-4o mini</strong> (백업)</div>
                              <div>3️⃣ <strong>오류 메시지</strong> (모든 제공자 실패 시)</div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <strong>📍 현재 설정 순서:</strong>
                            </div>
                            <div className="ml-4 space-y-1">
                              <div>1️⃣ <strong>OpenAI GPT-5 nano</strong> → <strong>GPT-4o mini</strong> (주 제공자)</div>
                              <div>2️⃣ <strong>Google Gemini 2.0 Flash</strong> (백업)</div>
                              <div>3️⃣ <strong>오류 메시지</strong> (모든 제공자 실패 시)</div>
                            </div>
                          </>
                        )}
                        
                        {!fallbackEnabled && (
                          <div className="mt-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-yellow-900">
                            <strong>⚠️ 주의:</strong> 폴백이 비활성화되어 주 제공자만 사용됩니다
                          </div>
                        )}
                        
                        <div className="mt-3 pt-3 border-t border-blue-200">
                          <div className="text-xs text-blue-700">
                            <strong>🚀 성능 특성:</strong>
                            <div className="ml-2 mt-1">
                              • Gemini: 1-2초 응답 (매우 빠름)
                              <br/>• OpenAI: 3-5초 응답 (고품질)
                              <br/>• 자동 전환: 실패 시 즉시 다음 제공자로
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">시스템 통계</h3>
            
            {/* 스토리지 사용량 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">스토리지 사용량</h4>
              {(() => {
                const usage = chatbotStorage.getStorageUsage();
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">전체 키 개수</span>
                      <span className="text-sm font-medium">{usage.total_keys}개</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">예상 크기</span>
                      <span className="text-sm font-medium">{usage.estimated_size}</span>
                    </div>
                    <div className="mt-3">
                      <span className="text-sm text-gray-600 block mb-2">카테고리별 사용량</span>
                      <div className="space-y-1">
                        {Object.entries(usage.breakdown).map(([key, size]) => (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">{key}</span>
                            <span className="text-gray-700">{(size / 1024).toFixed(1)} KB</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 시스템 정보 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">시스템 정보</h4>
              {systemStatus ? (
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">스토리지 타입</span>
                    <span className="font-medium">{systemStatus.storage_type}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">주 제공자</span>
                    <span className="font-medium">{systemStatus.provider_config.primary}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">폴백 활성화</span>
                    <span className="font-medium">{systemStatus.provider_config.fallback_enabled ? '예' : '아니오'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">마지막 업데이트</span>
                    <span className="font-medium">{new Date(systemStatus.system_config.updated_at).toLocaleString()}</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">시스템 정보를 불러오는 중...</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}