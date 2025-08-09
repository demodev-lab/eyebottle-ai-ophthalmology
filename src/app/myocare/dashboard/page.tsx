'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { loadDashboardStats } from '@/lib/supabase/dashboard';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth, useUser } from '@clerk/nextjs';
import { ensureUserAndGetId } from '@/lib/auth/clerk-supabase-helper';
import { 
  DashboardStats, 
  TREATMENT_METHOD_LABELS,
  TreatmentMethod
} from '@/types/database';
import { Users, AlertTriangle, Activity, CheckCircle, TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import { TREATMENT_COLORS_PASTEL, TREATMENT_COLORS_SOLID } from '@/constants';
import { getDisplaySettings } from '@/lib/supabase-storage';
// Recharts는 동적 import로 로드하여 번들 크기 최적화
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// 차트 컴포넌트들을 동적으로 로드
const DashboardPieChart = dynamic(() => 
  import('@/components/myocare/dashboard/dashboard-pie-chart').then(mod => ({ default: mod.DashboardPieChart })), 
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[300px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">차트 로딩 중...</p>
        </div>
      </div>
    )
  }
);

const RiskDistributionChart = dynamic(() => 
  import('@/components/myocare/dashboard/risk-distribution-chart').then(mod => ({ default: mod.RiskDistributionChart })), 
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[300px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">차트 로딩 중...</p>
        </div>
      </div>
    )
  }
);

export default function DashboardPage() {
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  const { user: clerkUser } = useUser();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    highRiskPatients: 0,
    mediumRiskPatients: 0,
    activePatients: 0,
    recentPatients: 0,
    treatmentDistribution: {} as Record<TreatmentMethod, number>,
  });
  const [treatmentColors, setTreatmentColors] = useState<Record<string, string>>(TREATMENT_COLORS_SOLID);
  const [loading, setLoading] = useState(true);
  const [noUser, setNoUser] = useState(false);

  useEffect(() => {
    if (!authLoading && isSignedIn) {
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isSignedIn]);

  const loadDashboardData = async () => {
    try {
      // 현재 사용자 확인
      if (!isSignedIn || !supabase || !clerkUser) {
        console.log('사용자 정보가 없습니다. Clerk를 통해 로그인해주세요.');
        setNoUser(true);
        setLoading(false);
        return;
      }

      // 사용자 ID 확인
      const userId = await ensureUserAndGetId(clerkUser);
      if (!userId) {
        console.error('사용자 ID를 가져올 수 없습니다.');
        setNoUser(true);
        setLoading(false);
        return;
      }

      // Supabase 대시보드 통계 로드 (사용자 ID 전달)
      const dashboardStats = await loadDashboardStats(userId);
      setStats(dashboardStats);
      
      // 디스플레이 설정 (치료 색상) 로드
      try {
        const displaySettings = await getDisplaySettings();
        if (displaySettings?.treatment_colors) {
          setTreatmentColors(displaySettings.treatment_colors);
          console.log('[Dashboard] 치료 색상 설정 로드 완료');
        }
      } catch (error) {
        console.log('[Dashboard] 치료 색상 로드 실패, 기본값 사용:', error);
      }
    } catch (error) {
      console.error('대시보드 데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-500">데이터를 불러오고 있습니다...</div>
        </div>
      </div>
    );
  }

  if (noUser) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto" />
              <h3 className="text-lg font-semibold">로그인이 필요합니다</h3>
              <p className="text-gray-600">
                MyoCare Dashboard를 사용하려면 먼저 로그인해주세요.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const normalPatients = stats.activePatients - stats.highRiskPatients - stats.mediumRiskPatients;

  return (
    <div className="space-y-6">
        {/* 페이지 헤더 정보 */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">MyoCare Dashboard</h1>
                <p className="text-slate-600 font-medium">근시 진행 관리 임상 현황</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className="flex items-center space-x-2 text-slate-700">
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-semibold">{new Date().toLocaleDateString('ko-KR')}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">실시간 업데이트</p>
            </div>
            <div className="hidden lg:flex items-center px-4 py-2 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
              <span className="text-xs font-medium text-slate-600">시스템 정상</span>
            </div>
          </div>
        </div>
        
        {/* 핵심 지표 카드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* 전체 환자 카드 */}
          <Card className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-blue-600/10"></div>
            <CardContent className="relative p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">전체 환자</h3>
                    <p className="text-xs text-slate-500">등록된 총 환자</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900">{stats.totalPatients}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 고위험 환자 카드 */}
          <Card className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-red-600/10"></div>
            <CardContent className="relative p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">고위험군</h3>
                    <p className="text-xs text-slate-500">&gt;0.6mm/yr</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-bold text-red-600">{stats.highRiskPatients}</span>
                    {stats.activePatients > 0 && (
                      <span className="text-xs text-red-500 font-medium">
                        ({Math.round((stats.highRiskPatients / stats.activePatients) * 100)}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 중위험 환자 카드 */}
          <Card className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/10"></div>
            <CardContent className="relative p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-100 rounded-lg group-hover:bg-amber-200 transition-colors">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">중위험군</h3>
                    <p className="text-xs text-slate-500">0.3-0.6mm/yr</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-bold text-amber-600">{stats.mediumRiskPatients}</span>
                    {stats.activePatients > 0 && (
                      <span className="text-xs text-amber-500 font-medium">
                        ({Math.round((stats.mediumRiskPatients / stats.activePatients) * 100)}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 정상 환자 카드 */}
          <Card className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-600/10"></div>
            <CardContent className="relative p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">정상군</h3>
                    <p className="text-xs text-slate-500">≤0.3mm/yr</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-bold text-emerald-600">{normalPatients}</span>
                    {stats.activePatients > 0 && (
                      <span className="text-xs text-emerald-500 font-medium">
                        ({Math.round((normalPatients / stats.activePatients) * 100)}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 활성 환자 카드 */}
          <Card className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-600/10"></div>
            <CardContent className="relative p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-violet-100 rounded-lg group-hover:bg-violet-200 transition-colors">
                    <Activity className="h-5 w-5 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">활성 환자</h3>
                    <p className="text-xs text-slate-500">6개월내 방문</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-bold text-violet-600">{stats.activePatients}</span>
                    {stats.totalPatients > 0 && (
                      <span className="text-xs text-violet-500 font-medium">
                        ({Math.round((stats.activePatients / stats.totalPatients) * 100)}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 분석 차트 섹션 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* 치료방법 분포 차트 */}
          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-xl font-bold text-slate-900">치료방법 분포 (활성환자)</CardTitle>
                  <p className="text-sm text-slate-600">활성 환자 중 치료법별 현황</p>
                </div>
                <div className="p-2 bg-blue-50 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <Suspense fallback={
                <div className="w-full h-[300px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">차트 로딩 중...</p>
                  </div>
                </div>
              }>
                <DashboardPieChart treatmentDistribution={stats.treatmentDistribution} treatmentColors={treatmentColors} />
              </Suspense>
              
              {/* 치료방법 요약 통계 */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {Object.entries(stats.treatmentDistribution)
                  .filter(([, count]) => count > 0)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 2)
                  .map(([key, count]) => {
                    // constants에서 가져온 파스텔 색상 사용
                    const bgColor = TREATMENT_COLORS_PASTEL[key] || '#F5F5F5';
                    const solidColor = TREATMENT_COLORS_SOLID[key] || '#9E9E9E';
                    
                    return (
                      <div key={key} 
                        className="p-4 rounded-xl border"
                        style={{ 
                          backgroundColor: bgColor,
                          borderColor: solidColor + '40' // 40% opacity for border
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-medium mb-1" style={{ color: solidColor }}>
                              {TREATMENT_METHOD_LABELS[key as TreatmentMethod]}
                            </p>
                            <p className="text-xl font-bold" style={{ color: solidColor }}>
                              {stats.activePatients > 0 ? 
                                `${Math.round((count / stats.activePatients) * 100)}%` : '0%'}
                            </p>
                          </div>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: solidColor + '30' }} // 30% opacity
                          >
                            <span className="text-xs font-bold" style={{ color: solidColor }}>{count}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>

          {/* 위험도 분포 차트 */}
          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-xl font-bold text-slate-900">위험도 분포 (활성환자)</CardTitle>
                  <p className="text-sm text-slate-600">활성 환자의 근시 진행 위험도</p>
                </div>
                <div className="p-2 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <Suspense fallback={
                <div className="w-full h-[300px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">차트 로딩 중...</p>
                  </div>
                </div>
              }>
                <RiskDistributionChart 
                  highRiskPatients={stats.highRiskPatients}
                  mediumRiskPatients={stats.mediumRiskPatients}
                  totalPatients={stats.activePatients}
                />
              </Suspense>
              
              {/* 위험도 요약 통계 */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl border border-red-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-red-700 mb-1">고위험 비율</p>
                      <p className="text-xl font-bold text-red-800">
                        {stats.activePatients > 0 ? 
                          `${Math.round((stats.highRiskPatients / stats.activePatients) * 100)}%` : '0%'}
                      </p>
                    </div>
                    <div className="w-8 h-8 bg-red-200 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="h-4 w-4 text-red-700" />
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-amber-700 mb-1">중위험 비율</p>
                      <p className="text-xl font-bold text-amber-800">
                        {stats.activePatients > 0 ? 
                          `${Math.round((stats.mediumRiskPatients / stats.activePatients) * 100)}%` : '0%'}
                      </p>
                    </div>
                    <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-amber-700" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
  );
}