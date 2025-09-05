'use client';

import React, { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent } from '@/components/ui/card';
import { DrugCostSettings } from '@/components/eyeshot/settings/drug-cost-settings';
import { EMRTemplateSettings } from '@/components/eyeshot/settings/emr-template-settings';
import { Settings, DollarSign, FileText, Shield, Calendar } from 'lucide-react';

export default function EyeShotSettingsPage() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('costs');

  if (!user?.id) {
    return (
      <div className="space-y-6">
        <Card className="bg-white border-0 shadow-lg">
          <CardContent className="p-12">
            <div className="text-center">
              <Settings className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                로그인이 필요합니다
              </h3>
              <p className="text-slate-600">설정을 사용하려면 먼저 로그인해주세요.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 정보 - MyoCare 스타일 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
          {/* 제목 섹션 */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">설정</h1>
              <p className="text-slate-600 font-medium">EyeShot 애플리케이션 설정 관리</p>
            </div>
          </div>
          
          {/* 탭 버튼들 - MyoCare 스타일 */}
          <nav className="flex space-x-2">
            <button
              onClick={() => setActiveTab('costs')}
              className={`px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'costs'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <DollarSign className="h-4 w-4" />
              약물 비용
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'templates'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              EMR 템플릿
            </button>
            <button
              onClick={() => setActiveTab('insurance')}
              className={`px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'insurance'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Shield className="h-4 w-4" />
              보험 기준
            </button>
          </nav>
        </div>
        
        {/* 날짜 정보 */}
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="flex items-center space-x-2 text-slate-700">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-semibold">{new Date().toLocaleDateString('ko-KR')}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">설정 관리</p>
          </div>
        </div>
      </div>
      
      {/* 설정 내용 카드 */}
      <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardContent className="pt-6">
          {activeTab === 'costs' && (
            <DrugCostSettings userId={user.id} />
          )}

          {activeTab === 'templates' && (
            <EMRTemplateSettings userId={user.id} />
          )}

          {activeTab === 'insurance' && (
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-8 rounded-xl border border-amber-100">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-amber-700" />
                </div>
                <h3 className="text-xl font-bold text-amber-900 mb-2">
                  보험 기준 관리
                </h3>
                <p className="text-amber-700 max-w-md mx-auto">
                  보험 급여 기준 업데이트 및 관리 기능이 곧 추가될 예정입니다.
                  더 나은 보험 심사 지원을 위해 준비 중입니다.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}