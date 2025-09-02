'use client';

import React, { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DrugCostSettings } from '@/components/eyeshot/settings/drug-cost-settings';
import { EMRTemplateSettings } from '@/components/eyeshot/settings/emr-template-settings';
import { Settings, DollarSign, FileText, Shield } from 'lucide-react';

export default function EyeShotSettingsPage() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('costs');

  if (!user?.id) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">로그인이 필요합니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Settings className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">설정</h1>
          </div>
          <p className="text-gray-600">
            EyeShot 애플리케이션의 설정을 관리합니다.
          </p>
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-4">
            <TabsTrigger value="costs" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">약물 비용</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">EMR 템플릿</span>
            </TabsTrigger>
            <TabsTrigger value="insurance" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">보험 기준</span>
            </TabsTrigger>
          </TabsList>

          <div className="p-6">
            <TabsContent value="costs" className="mt-0">
              <DrugCostSettings userId={user.id} />
            </TabsContent>

            <TabsContent value="templates" className="mt-0">
              <EMRTemplateSettings userId={user.id} />
            </TabsContent>

            <TabsContent value="insurance" className="mt-0">
              <div className="text-center py-12">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  보험 기준 관리
                </h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  보험 급여 기준 업데이트 및 관리 기능이 곧 추가될 예정입니다.
                </p>
              </div>
            </TabsContent>
          </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
