"use client";

import { useRouter } from "next/navigation";
import { StickyAppHeader } from "@/components/common/app-header";
import { useAdmin } from "@/hooks/use-admin";
import { useState, useEffect } from "react";
import { 
  DocumentTextIcon, 
  CogIcon, 
  ChartBarIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  ClipboardDocumentListIcon,
  HeartIcon,
  ShieldCheckIcon,
  TruckIcon
} from "@heroicons/react/24/outline";
import { 
  getFullSystemPrompt, 
  DISABILITY_CRITERIA, 
  MILITARY_SERVICE_CRITERIA,
  INJURY_DIAGNOSIS_CRITERIA,
  DRIVING_LICENSE_CRITERIA,
  SURGERY_TEMPLATES
} from "@/lib/chatbot/medical-prompts";
import { UsageStatsTab } from "@/components/admin/usage-stats-tab";

export default function ChatbotAdminPage() {
  const router = useRouter();
  const { isAdmin, isLoaded } = useAdmin();
  const [activeTab, setActiveTab] = useState<"prompts" | "api" | "usage" | "medical">("prompts");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [apiProvider, setApiProvider] = useState<"anthropic" | "openai" | "gemini">("gemini");
  const [apiKey, setApiKey] = useState("");
  const [selectedMedicalCriteria, setSelectedMedicalCriteria] = useState<"disability" | "military" | "injury" | "driving">("disability");
  const [editingTemplate, setEditingTemplate] = useState<"general" | "multifocal" | null>(null);
  const [surgeryTemplates, setSurgeryTemplates] = useState(SURGERY_TEMPLATES);
  
  useEffect(() => {
    // 권한 체크
    console.log('🔐 챗봇 관리자 페이지 권한 체크:', { isLoaded, isAdmin });
    
    if (isLoaded && !isAdmin) {
      console.log('❌ Admin 권한 없음 - 홈으로 리다이렉트');
      router.push("/");
      return;
    }
  }, [isLoaded, isAdmin, router]);
  
  useEffect(() => {
    // 관리자일 때만 설정 불러오기
    if (!isAdmin) return;
    
    // 서버에서 설정 불러오기
    const loadSettings = async () => {
      try {
        const response = await fetch('/api/admin/chatbot-settings');
        if (response.ok) {
          const data = await response.json();
          setApiProvider(data.provider || "gemini");
          setSystemPrompt(data.systemPrompt || getFullSystemPrompt());
          
          // API 키 설정 여부 표시
          if (data.hasApiKey) {
            setApiKey("***API 키가 서버에 설정되어 있습니다***");
          }
          
          console.log('📋 챗봇 설정 로드 완료:', {
            provider: data.provider,
            hasApiKey: data.hasApiKey,
            availableProviders: data.availableProviders
          });
        } else {
          // 서버 응답 실패 시 로컬 스토리지 폴백
          const savedProvider = localStorage.getItem("chatbot_api_provider");
          const savedPrompt = localStorage.getItem("chatbot_system_prompt");
          
          if (savedProvider) {
            setApiProvider(savedProvider as "anthropic" | "openai" | "gemini");
          }
          
          if (savedPrompt) {
            setSystemPrompt(savedPrompt);
          } else {
            setSystemPrompt(getFullSystemPrompt());
          }
        }
      } catch (error) {
        console.error('❌ 챗봇 설정 로드 실패:', error);
        // 에러 발생 시 기본값 설정
        setSystemPrompt(getFullSystemPrompt());
      }
    };
    
    loadSettings();
  }, [isAdmin]);

  const handleSavePrompt = () => {
    localStorage.setItem("chatbot_system_prompt", systemPrompt);
    setIsEditingPrompt(false);
    alert("프롬프트가 저장되었습니다.");
  };

  const handleSaveApiSettings = async () => {
    try {
      const response = await fetch('/api/admin/chatbot-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: apiProvider,
          systemPrompt: systemPrompt
        })
      });
      
      if (response.ok) {
        // 로컬 스토리지에도 저장 (폴백용)
        localStorage.setItem("chatbot_api_provider", apiProvider);
        alert("API 설정이 저장되었습니다.");
      } else {
        alert("API 설정 저장에 실패했습니다.");
      }
    } catch (error) {
      console.error('❌ API 설정 저장 실패:', error);
      alert("API 설정 저장 중 오류가 발생했습니다.");
    }
  };

  // 로딩 중
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">권한 확인 중...</p>
        </div>
      </div>
    );
  }

  // 권한 없음 (리다이렉트 전 잠시 표시)
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <div className="text-center">
          <p className="text-red-600 font-semibold">접근 권한이 없습니다</p>
          <p className="mt-2 text-gray-600">관리자만 접근 가능한 페이지입니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <StickyAppHeader 
          pageTitle="챗봇 관리자 대시보드"
          showDemoVideo={false}
        />

        <div className="container mx-auto px-6 lg:px-8 py-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50">
            {/* 탭 네비게이션 */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6" aria-label="Tabs">
                <button
                  onClick={() => setActiveTab("prompts")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === "prompts"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <DocumentTextIcon className="w-5 h-5 inline-block mr-2" />
                  프롬프트 관리
                </button>
                <button
                  onClick={() => setActiveTab("api")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === "api"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <CogIcon className="w-5 h-5 inline-block mr-2" />
                  API 설정
                </button>
                <button
                  onClick={() => setActiveTab("usage")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === "usage"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <ChartBarIcon className="w-5 h-5 inline-block mr-2" />
                  사용량 추적
                </button>
                <button
                  onClick={() => setActiveTab("medical")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === "medical"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <HeartIcon className="w-5 h-5 inline-block mr-2" />
                  의료 기준
                </button>
              </nav>
            </div>

            {/* 탭 내용 */}
            <div className="p-6">
              {/* 프롬프트 관리 탭 */}
              {activeTab === "prompts" && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900">시스템 프롬프트</h2>
                      {!isEditingPrompt ? (
                        <button
                          onClick={() => setIsEditingPrompt(true)}
                          className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <PencilIcon className="w-4 h-4 mr-2" />
                          수정
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={handleSavePrompt}
                            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <CheckIcon className="w-4 h-4 mr-2" />
                            저장
                          </button>
                          <button
                            onClick={() => setIsEditingPrompt(false)}
                            className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4 mr-2" />
                            취소
                          </button>
                        </div>
                      )}
                    </div>
                    <textarea
                      value={systemPrompt}
                      onChange={(e) => setSystemPrompt(e.target.value)}
                      disabled={!isEditingPrompt}
                      className={`w-full h-64 px-4 py-3 text-sm font-mono rounded-lg border ${
                        isEditingPrompt 
                          ? "border-blue-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
                          : "border-gray-200 bg-gray-50"
                      } transition-colors`}
                    />
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      <strong>주의:</strong> 프롬프트 변경은 모든 사용자의 챗봇 응답에 영향을 미칩니다.
                      신중하게 수정해주세요.
                    </p>
                  </div>
                </div>
              )}

              {/* API 설정 탭 */}
              {activeTab === "api" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      AI 제공자 선택
                    </label>
                    <select
                      value={apiProvider}
                      onChange={(e) => setApiProvider(e.target.value as "anthropic" | "openai" | "gemini")}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="anthropic">Anthropic Claude</option>
                      <option value="openai">OpenAI GPT-4</option>
                      <option value="gemini">Google Gemini</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API 키 상태
                    </label>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      {apiKey.includes("서버에 설정") ? (
                        <div className="text-sm">
                          <p className="text-green-600 font-medium mb-2">✅ API 키가 서버에 안전하게 설정되어 있습니다</p>
                          <p className="text-gray-600">환경변수에서 관리되고 있습니다.</p>
                        </div>
                      ) : (
                        <div className="text-sm">
                          <p className="text-yellow-600 font-medium mb-2">⚠️ API 키가 설정되지 않았습니다</p>
                          <p className="text-gray-600">서버의 .env.local 파일에 다음과 같이 설정하세요:</p>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs">
{apiProvider === "anthropic" && "ANTHROPIC_API_KEY=your_api_key_here"}
{apiProvider === "openai" && "OPENAI_API_KEY=your_api_key_here"}
{apiProvider === "gemini" && "GEMINI_API_KEY=your_api_key_here"}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={handleSaveApiSettings}
                      className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      API 설정 저장
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>정보:</strong> API 키는 서버 측에 안전하게 저장되며, 
                      클라이언트에는 노출되지 않습니다.
                    </p>
                  </div>
                </div>
              )}

              {/* 사용량 추적 탭 */}
              {activeTab === "usage" && (
                <UsageStatsTab />
              )}

              {/* 의료 기준 탭 */}
              {activeTab === "medical" && (
                <div className="space-y-6">
                  {/* 의료 기준 선택 탭 */}
                  <div className="border-b border-gray-200">
                    <nav className="flex space-x-4">
                      <button
                        onClick={() => setSelectedMedicalCriteria("disability")}
                        className={`pb-2 px-1 border-b-2 text-sm font-medium transition-colors ${
                          selectedMedicalCriteria === "disability"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <ShieldCheckIcon className="w-4 h-4 inline-block mr-1" />
                        장애진단
                      </button>
                      <button
                        onClick={() => setSelectedMedicalCriteria("military")}
                        className={`pb-2 px-1 border-b-2 text-sm font-medium transition-colors ${
                          selectedMedicalCriteria === "military"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <ClipboardDocumentListIcon className="w-4 h-4 inline-block mr-1" />
                        병사용
                      </button>
                      <button
                        onClick={() => setSelectedMedicalCriteria("injury")}
                        className={`pb-2 px-1 border-b-2 text-sm font-medium transition-colors ${
                          selectedMedicalCriteria === "injury"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <HeartIcon className="w-4 h-4 inline-block mr-1" />
                        상해진단
                      </button>
                      <button
                        onClick={() => setSelectedMedicalCriteria("driving")}
                        className={`pb-2 px-1 border-b-2 text-sm font-medium transition-colors ${
                          selectedMedicalCriteria === "driving"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <TruckIcon className="w-4 h-4 inline-block mr-1" />
                        운전면허
                      </button>
                    </nav>
                  </div>

                  {/* 의료 기준 내용 */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    {selectedMedicalCriteria === "disability" && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                          {DISABILITY_CRITERIA.title}
                        </h3>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-gray-700 mb-2">
                              {DISABILITY_CRITERIA.severe.title}
                            </h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                              {DISABILITY_CRITERIA.severe.items.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-700 mb-2">
                              {DISABILITY_CRITERIA.mild.title}
                            </h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                              {DISABILITY_CRITERIA.mild.items.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedMedicalCriteria === "military" && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {MILITARY_SERVICE_CRITERIA.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">{MILITARY_SERVICE_CRITERIA.subtitle}</p>
                        
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-gray-700 mb-2">급수 해석</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(MILITARY_SERVICE_CRITERIA.gradeExplanation).map(([grade, desc]) => (
                                <div key={grade} className="text-sm">
                                  <span className="font-medium">{grade}:</span> {desc}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-gray-700 mb-2">2024년 주요 개정사항</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                              {MILITARY_SERVICE_CRITERIA.majorRevisions2024.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-gray-700 mb-2">주요 안과 질환별 등급</h4>
                            <div className="space-y-1">
                              {Object.entries(MILITARY_SERVICE_CRITERIA.conditions).map(([condition, criteria]) => (
                                <div key={condition} className="text-sm text-gray-600">
                                  <span className="font-medium">{condition}:</span> {criteria}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedMedicalCriteria === "injury" && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {INJURY_DIAGNOSIS_CRITERIA.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">{INJURY_DIAGNOSIS_CRITERIA.subtitle}</p>
                        
                        <div className="space-y-4">
                          {Object.entries(INJURY_DIAGNOSIS_CRITERIA.categories).map(([severity, conditions]) => (
                            <div key={severity}>
                              <h4 className="font-medium text-gray-700 mb-2">{severity}</h4>
                              <div className="space-y-1">
                                {Object.entries(conditions).map(([name, criteria]) => (
                                  <div key={name} className="text-sm text-gray-600">
                                    • {criteria}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedMedicalCriteria === "driving" && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {DRIVING_LICENSE_CRITERIA.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">{DRIVING_LICENSE_CRITERIA.subtitle}</p>
                        
                        <div className="space-y-4">
                          {Object.entries(DRIVING_LICENSE_CRITERIA.categories).map(([category, requirements]) => (
                            <div key={category}>
                              <h4 className="font-medium text-gray-700 mb-2">{category}</h4>
                              <div className="space-y-1">
                                {Object.entries(requirements).map(([key, value]) => (
                                  <div key={key} className="text-sm text-gray-600">
                                    <span className="font-medium">{key}:</span> {value}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                          
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                            <h4 className="font-medium text-yellow-800 mb-1">참고사항</h4>
                            <ul className="text-sm text-yellow-700 space-y-1">
                              {DRIVING_LICENSE_CRITERIA.specialNotes.map((note, idx) => (
                                <li key={idx}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 수술 템플릿 편집 */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">수술 확인서 템플릿</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-gray-700">일반 수술 템플릿</label>
                          {editingTemplate === "general" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  localStorage.setItem("surgery_template_general", surgeryTemplates.general);
                                  setEditingTemplate(null);
                                }}
                                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                              >
                                저장
                              </button>
                              <button
                                onClick={() => {
                                  setSurgeryTemplates(SURGERY_TEMPLATES);
                                  setEditingTemplate(null);
                                }}
                                className="px-3 py-1 text-xs bg-gray-400 text-white rounded hover:bg-gray-500"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setEditingTemplate("general")}
                              className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                            >
                              수정
                            </button>
                          )}
                        </div>
                        <textarea
                          value={surgeryTemplates.general}
                          onChange={(e) => setSurgeryTemplates({...surgeryTemplates, general: e.target.value})}
                          disabled={editingTemplate !== "general"}
                          className={`w-full h-20 px-3 py-2 text-sm rounded-lg border ${
                            editingTemplate === "general"
                              ? "border-blue-300 bg-white"
                              : "border-gray-200 bg-gray-50"
                          }`}
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-gray-700">다초점 렌즈 템플릿</label>
                          {editingTemplate === "multifocal" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  localStorage.setItem("surgery_template_multifocal", surgeryTemplates.multifocal);
                                  setEditingTemplate(null);
                                }}
                                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                              >
                                저장
                              </button>
                              <button
                                onClick={() => {
                                  setSurgeryTemplates(SURGERY_TEMPLATES);
                                  setEditingTemplate(null);
                                }}
                                className="px-3 py-1 text-xs bg-gray-400 text-white rounded hover:bg-gray-500"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setEditingTemplate("multifocal")}
                              className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                            >
                              수정
                            </button>
                          )}
                        </div>
                        <textarea
                          value={surgeryTemplates.multifocal}
                          onChange={(e) => setSurgeryTemplates({...surgeryTemplates, multifocal: e.target.value})}
                          disabled={editingTemplate !== "multifocal"}
                          className={`w-full h-32 px-3 py-2 text-sm rounded-lg border ${
                            editingTemplate === "multifocal"
                              ? "border-blue-300 bg-white"
                              : "border-gray-200 bg-gray-50"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  );
}