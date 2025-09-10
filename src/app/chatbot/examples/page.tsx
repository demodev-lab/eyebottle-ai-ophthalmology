"use client";

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { chatbotStorage } from '@/lib/chatbot/storage';
import { semanticColors, colors } from '@/lib/design-system/colors';
import { typography } from '@/lib/design-system/typography';
import type { ChatbotUserExample, ExampleCategory } from '@/lib/chatbot/storage';

export default function ChatbotExamplesPage() {
  const { user, isLoaded } = useUser();
  const [examples, setExamples] = useState<ChatbotUserExample[]>([]);
  const [categories, setCategories] = useState<ExampleCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 예시 편집 상태
  const [editingExample, setEditingExample] = useState<ChatbotUserExample | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // 새 예시 폼 데이터
  const [newExample, setNewExample] = useState({
    category: 'diagnosis_certificate',
    title: '',
    input_example: '',
    output_example: '',
    tags: [] as string[]
  });

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const userExamples = await chatbotStorage.examples.getUserExamples(user.id);
      const availableCategories = await chatbotStorage.examples.getCategories();
      
      setExamples(userExamples || []);
      setCategories(availableCategories || []);
      
      console.log('📝 예시 데이터 로드 완료:', {
        examples: userExamples.length,
        categories: availableCategories.length
      });
    } catch (error) {
      console.error('❌ 예시 데이터 로드 실패:', error);
      showMessage('error', '데이터를 불러오는데 실패했습니다');
    }
  }, [user?.id]);

  // 초기 데이터 로드
  useEffect(() => {
    if (!user?.id) return;
    
    loadData();
  }, [user?.id, loadData]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // 필터링된 예시 목록 - undefined 배열 처리
  const filteredExamples = (examples || []).filter(example => {
    const matchesCategory = selectedCategory === 'all' || example.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      example.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      example.input_example?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      example.output_example?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (example.tags || []).some(tag => tag?.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  // 예시 추가
  const handleAddExample = async () => {
    if (!user?.id || !newExample.title.trim() || !newExample.input_example.trim() || !newExample.output_example.trim()) {
      showMessage('error', '모든 필수 항목을 입력해주세요');
      return;
    }

    setIsLoading(true);
    try {
      const added = await chatbotStorage.examples.addExample(user.id, {
        ...newExample,
        order_index: (examples || []).length,
        is_active: true
      });
      
      // 추가된 예시가 유효한 ID를 가지고 있는지 확인
      if (added && added.id) {
        setExamples(prev => [...prev, added]);
        
        setNewExample({
          category: 'diagnosis_certificate',
          title: '',
          input_example: '',
          output_example: '',
          tags: []
        });
        setShowAddForm(false);
        showMessage('success', '예시가 추가되었습니다');
        
        // 안전을 위해 데이터 다시 로드
        await loadData();
      } else {
        throw new Error('추가된 예시에 유효한 ID가 없습니다');
      }
    } catch (error) {
      console.error('❌ 예시 추가 실패:', error);
      showMessage('error', '예시 추가에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 예시 수정
  const handleUpdateExample = async () => {
    if (!user?.id || !editingExample) return;

    setIsLoading(true);
    try {
      const updated = await chatbotStorage.examples.updateExample(user.id, editingExample.id, editingExample);
      
      if (updated) {
        setExamples(prev => prev.map(ex => ex.id === updated.id ? updated : ex));
        setEditingExample(null);
        showMessage('success', '예시가 수정되었습니다');
      }
    } catch (error) {
      console.error('❌ 예시 수정 실패:', error);
      showMessage('error', '예시 수정에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 예시 삭제
  const handleDeleteExample = async (exampleId: string) => {
    if (!user?.id || !confirm('정말 이 예시를 삭제하시겠습니까?')) return;

    setIsLoading(true);
    try {
      const success = await chatbotStorage.examples.deleteExample(user.id, exampleId);
      
      if (success) {
        setExamples(prev => prev.filter(ex => ex.id !== exampleId));
        showMessage('success', '예시가 삭제되었습니다');
      }
    } catch (error) {
      console.error('❌ 예시 삭제 실패:', error);
      showMessage('error', '예시 삭제에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 예시 활성화/비활성화
  const handleToggleExample = async (exampleId: string) => {
    if (!user?.id) return;

    try {
      const success = await chatbotStorage.examples.toggleExample(user.id, exampleId);
      
      if (success) {
        setExamples(prev => prev.map(ex => 
          ex.id === exampleId ? { ...ex, is_active: !ex.is_active } : ex
        ));
      }
    } catch (error) {
      console.error('❌ 예시 상태 변경 실패:', error);
      showMessage('error', '상태 변경에 실패했습니다');
    }
  };

  // 기본 템플릿 설치
  const handleInstallTemplates = async () => {
    if (!user?.id || !confirm('기본 예시 템플릿을 설치하시겠습니까?')) return;

    setIsLoading(true);
    try {
      const installed = await chatbotStorage.examples.installDefaultTemplates(user.id);
      setExamples(prev => [...prev, ...installed]);
      showMessage('success', `${installed.length}개의 기본 템플릿이 설치되었습니다`);
    } catch (error) {
      console.error('❌ 템플릿 설치 실패:', error);
      showMessage('error', '템플릿 설치에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 예시 내보내기
  const handleExportExamples = async () => {
    if (!user?.id) return;

    try {
      const exportData = await chatbotStorage.examples.exportExamples(user.id);
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chatbot-examples-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      showMessage('success', '예시 데이터가 내보내기되었습니다');
    } catch (error) {
      console.error('❌ 예시 내보내기 실패:', error);
      showMessage('error', '내보내기에 실패했습니다');
    }
  };


  const getCategoryInfo = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId) || {
      name: categoryId,
      color: '#6B7280'
    };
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
        <p className="text-gray-600">예시 관리를 사용하려면 로그인해주세요.</p>
      </div>
    );
  }

  return (
    <div className="p-2 max-w-7xl mx-auto">
      {/* 통합 헤더 카드 - 모든 컨트롤을 포함 */}
      <div className="mb-6 p-5 rounded-xl border" 
           style={{ backgroundColor: semanticColors.background.primary, 
                    borderColor: semanticColors.border.default }}>
        {/* 첫 번째 행: 제목과 통계, 주요 버튼들 */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0" 
                 style={{ backgroundColor: colors.sky[10], 
                          border: `2px solid ${colors.sky[30]}` }}>
              <span className="text-xl">✨</span>
            </div>
            <div>
              <h1 style={{ ...typography.heading.h3, color: semanticColors.text.primary }} className="mb-2">
                챗봇 응답 스타일 설정
              </h1>
              <p style={{ ...typography.body[3], color: semanticColors.text.secondary }}>
                귀하의 병원 스타일에 맞는 응답 예시를 등록하여 챗봇을 맞춤 설정하세요
              </p>
            </div>
          </div>
          
          {/* 통계 정보만 우측에 배치 */}
          <div className="flex gap-4">
            <div className="text-center px-3">
              <p style={{ ...typography.body[5], color: semanticColors.text.tertiary }}>전체</p>
              <p style={{ ...typography.bodyBold[2], color: semanticColors.text.primary }}>
                {(examples || []).length}
              </p>
            </div>
            <div className="text-center px-3 border-l" style={{ borderColor: semanticColors.border.default }}>
              <p style={{ ...typography.body[5], color: semanticColors.text.tertiary }}>활성</p>
              <p style={{ ...typography.bodyBold[2], color: colors.sky[60] }}>
                {(examples || []).filter(ex => ex.is_active).length}
              </p>
            </div>
            <div className="text-center px-3 border-l" style={{ borderColor: semanticColors.border.default }}>
              <p style={{ ...typography.body[5], color: semanticColors.text.tertiary }}>카테고리</p>
              <p style={{ ...typography.bodyBold[2], color: semanticColors.text.primary }}>
                {(categories || []).length}
              </p>
            </div>
          </div>
        </div>
        
        {/* 두 번째 행: 모든 액션 버튼과 필터 */}
        <div className="flex justify-between items-center pt-3 border-t" style={{ borderColor: semanticColors.border.default }}>
          <div className="flex gap-2">
            <button
              onClick={handleExportExamples}
              className="px-4 py-2 rounded-lg font-medium transition-all hover:shadow-md active:scale-[0.98]"
              style={{ 
                backgroundColor: semanticColors.background.secondary,
                color: semanticColors.text.primary,
                border: `1px solid ${semanticColors.border.default}`
              }}
            >
              📤 내보내기
            </button>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 rounded-lg font-medium transition-all hover:shadow-md active:scale-[0.98]"
              style={{ 
                backgroundColor: colors.sky[60],
                color: semanticColors.text.inverse
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.sky[70]}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.sky[60]}
            >
              ➕ 새 예시 추가
            </button>
            
            <button
              onClick={handleInstallTemplates}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg font-medium transition-all hover:shadow-md active:scale-[0.98] disabled:opacity-50"
              style={{ 
                backgroundColor: colors.sky[50],
                color: semanticColors.text.inverse
              }}
            >
              📦 템플릿 설치
            </button>
          </div>

          {/* 필터 영역 */}
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="🔍 예시 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-4 py-2 rounded-lg transition-all"
              style={{
                border: `1px solid ${semanticColors.border.default}`,
                backgroundColor: semanticColors.background.primary,
                ...typography.body[3]
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.sky[60]}
              onBlur={(e) => e.currentTarget.style.borderColor = semanticColors.border.default}
            />
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 rounded-lg transition-all cursor-pointer"
              style={{
                border: `1px solid ${semanticColors.border.default}`,
                backgroundColor: semanticColors.background.primary,
                color: semanticColors.text.primary,
                ...typography.body[3]
              }}
            >
              <option value="all">모든 카테고리</option>
              {(categories || []).map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>


      {/* 메시지 표시 */}
      {message && (
        <div className="mb-6 p-4 rounded-lg border" style={{
          backgroundColor: message.type === 'success' ? `${semanticColors.status.success}10` : `${semanticColors.status.error}10`,
          borderColor: message.type === 'success' ? semanticColors.status.success : semanticColors.status.error,
          color: message.type === 'success' ? semanticColors.status.success : semanticColors.status.error
        }}>
          {message.text}
        </div>
      )}

      {/* 예시 목록 또는 빈 상태 */}
      {filteredExamples.length > 0 ? (
        <div className="space-y-4">
          {filteredExamples.map((example) => {
            const categoryInfo = getCategoryInfo(example.category);
            
            return (
              <div
                key={example.id}
                className="rounded-xl border p-6 transition-all hover:shadow-md"
                style={{ 
                  backgroundColor: semanticColors.background.primary,
                  borderColor: semanticColors.border.default 
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: categoryInfo.color }}
                    />
                    <div>
                      <h3 style={{ ...typography.bodyBold[2], color: semanticColors.text.primary }}>
                        {example.title}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span style={{ ...typography.body[4], color: semanticColors.text.tertiary }}>
                          {categoryInfo.name}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-medium" style={{
                          backgroundColor: example.is_active ? `${semanticColors.status.success}15` : semanticColors.background.secondary,
                          color: example.is_active ? semanticColors.status.success : semanticColors.text.tertiary
                        }}>
                          {example.is_active ? '활성' : '비활성'}
                        </span>
                        {(example.tags || []).length > 0 && (
                          <div className="flex space-x-1">
                            {(example.tags || []).map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 rounded text-xs"
                                style={{
                                  backgroundColor: semanticColors.background.tertiary,
                                  color: semanticColors.primary
                                }}
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleToggleExample(example.id)}
                      className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm"
                      style={{
                        backgroundColor: example.is_active ? semanticColors.background.secondary : colors.sky[10],
                        color: example.is_active ? semanticColors.text.secondary : colors.sky[60]
                      }}
                    >
                      {example.is_active ? '비활성화' : '활성화'}
                    </button>
                    <button
                      onClick={() => setEditingExample(example)}
                      className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm"
                      style={{
                        backgroundColor: colors.sky[10],
                        color: colors.sky[70]
                      }}
                    >
                      편집
                    </button>
                    <button
                      onClick={() => handleDeleteExample(example.id)}
                      className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm"
                      style={{
                        backgroundColor: `${semanticColors.status.error}10`,
                        color: semanticColors.status.error
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <h4 style={{ ...typography.bodyBold[4], color: semanticColors.text.secondary }} className="mb-2">
                      입력 예시
                    </h4>
                    <div className="rounded-lg p-4" style={{ 
                      backgroundColor: semanticColors.background.secondary,
                      minHeight: '120px'
                    }}>
                      <pre style={{ ...typography.body[3], color: semanticColors.text.primary }} className="whitespace-pre-wrap font-mono">
                        {example.input_example}
                      </pre>
                    </div>
                  </div>
                  <div>
                    <h4 style={{ ...typography.bodyBold[4], color: semanticColors.text.secondary }} className="mb-2">
                      출력 예시
                    </h4>
                    <div className="rounded-lg p-4" style={{ 
                      backgroundColor: colors.sky[5],
                      minHeight: '120px'
                    }}>
                      <pre style={{ ...typography.body[3], color: semanticColors.text.primary }} className="whitespace-pre-wrap font-mono">
                        {example.output_example}
                      </pre>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3" style={{ ...typography.body[5], color: semanticColors.text.tertiary }}>
                  생성: {new Date(example.created_at).toLocaleString()} | 
                  수정: {new Date(example.updated_at).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border p-16" 
             style={{ 
               backgroundColor: semanticColors.background.primary,
               borderColor: semanticColors.border.default 
             }}>
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                 style={{ backgroundColor: semanticColors.background.tertiary }}>
              <span className="text-4xl">📝</span>
            </div>
            <h3 style={{ ...typography.heading.h4, color: semanticColors.text.primary }} className="mb-3">
              아직 등록된 예시가 없습니다
            </h3>
            <p style={{ ...typography.body[3], color: semanticColors.text.secondary }} className="mb-8 max-w-md mx-auto">
              {(examples || []).length === 0 
                ? "귀하의 병원 스타일에 맞는 응답 예시를 등록해보세요. 예시를 등록하면 챗봇이 더욱 정확하고 일관된 답변을 제공합니다."
                : "검색 조건과 일치하는 예시가 없습니다"
              }
            </p>
            {(examples || []).length === 0 && (
              <div className="flex justify-center gap-3">
                <button
                  key="add-example-btn"
                  onClick={() => setShowAddForm(true)}
                  className="px-5 py-2.5 rounded-lg font-medium transition-all hover:shadow-md"
                  style={{ 
                    backgroundColor: colors.sky[60],
                    color: semanticColors.text.inverse
                  }}
                >
                  예시 추가
                </button>
                <button
                  key="install-templates-btn"
                  onClick={handleInstallTemplates}
                  className="px-5 py-2.5 rounded-lg font-medium transition-all hover:shadow-md"
                  style={{ 
                    backgroundColor: colors.sky[50],
                    color: semanticColors.text.inverse
                  }}
                >
                  기본 템플릿 설치
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 예시 추가/편집 모달 */}
      {(showAddForm || editingExample) && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" 
             style={{ backgroundColor: `${semanticColors.text.primary}20` }}>
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {editingExample ? '예시 편집' : '예시 추가'}
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              {/* 기본 정보 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    카테고리 *
                  </label>
                  <select
                    value={editingExample?.category || newExample.category}
                    onChange={(e) => {
                      if (editingExample) {
                        setEditingExample({ ...editingExample, category: e.target.value });
                      } else {
                        setNewExample({ ...newExample, category: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {(categories || []).map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    제목 *
                  </label>
                  <input
                    type="text"
                    value={editingExample?.title || newExample.title}
                    onChange={(e) => {
                      if (editingExample) {
                        setEditingExample({ ...editingExample, title: e.target.value });
                      } else {
                        setNewExample({ ...newExample, title: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="예시 제목을 입력하세요"
                  />
                </div>
              </div>
              
              {/* 입력/출력 예시 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    입력 예시 *
                  </label>
                  <textarea
                    value={editingExample?.input_example || newExample.input_example}
                    onChange={(e) => {
                      if (editingExample) {
                        setEditingExample({ ...editingExample, input_example: e.target.value });
                      } else {
                        setNewExample({ ...newExample, input_example: e.target.value });
                      }
                    }}
                    className="w-full h-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                    placeholder="사용자가 입력할 내용의 예시를 작성하세요"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    출력 예시 *
                  </label>
                  <textarea
                    value={editingExample?.output_example || newExample.output_example}
                    onChange={(e) => {
                      if (editingExample) {
                        setEditingExample({ ...editingExample, output_example: e.target.value });
                      } else {
                        setNewExample({ ...newExample, output_example: e.target.value });
                      }
                    }}
                    className="w-full h-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                    placeholder="AI가 생성해야 할 내용의 예시를 작성하세요"
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setEditingExample(null);
                  setShowAddForm(false);
                  setNewExample({
                    category: 'diagnosis_certificate',
                    title: '',
                    input_example: '',
                    output_example: '',
                    tags: []
                  });
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                취소
              </button>
              <button
                onClick={editingExample ? handleUpdateExample : handleAddExample}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isLoading ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}