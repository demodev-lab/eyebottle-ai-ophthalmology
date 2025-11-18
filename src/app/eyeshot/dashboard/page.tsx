'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { 
  Activity,
  Syringe,
  Filter,
  Download,
  RefreshCw,
  Settings,
  Database,
  Calendar,
  BarChart3,
  Users,
  AlertTriangle,
  TrendingUp,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatisticsCards } from '@/components/eyeshot/dashboard/statistics-cards';
import { RecentInjectionsList } from '@/components/eyeshot/dashboard/recent-injections-list';
import { PeriodSelector, type Period } from '@/components/eyeshot/dashboard/period-selector';
import { initializeDummyData, clearAllData } from '@/lib/eyeshot/init-dummy-data';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

export default function EyeShotDashboardPage() {
  const router = useRouter();
  const { user } = useUser();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');
  const [activeTab, setActiveTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  
  // Use Clerk user ID or fallback
  const userId = user?.id || 'demo-user';

  // Save current user ID to localStorage when user is available
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem('eyeshot_current_user', user.id);
    }
  }, [user]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setLastRefresh(new Date());
    // Trigger re-render of child components
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  const handleExport = () => {
    // Export functionality would go here
    console.log('Exporting data for period:', selectedPeriod);
  };

  const handleInjectionClick = (injection: EyeShotInjection, patient: EyeShotPatient) => {
    // Navigate to patient detail or injection detail
    router.push(`/eyeshot/patients/${patient.id}`);
  };

  const handleInitializeDummyData = () => {
    const result = initializeDummyData(userId);
    alert(result.message + '\n\n환자: ' + result.summary.totalPatients + '명\n주사: ' + result.summary.totalInjections + '건');
    handleRefresh();
  };

  const handleClearData = () => {
    if (confirm('모든 데이터를 삭제하시겠습니까?')) {
      clearAllData();
      alert('모든 데이터가 삭제되었습니다.');
      handleRefresh();
    }
  };

  const formatLastRefresh = () => {
    return lastRefresh.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 정보 - MyoCare 스타일 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">EyeShot Dashboard</h1>
              <p className="text-slate-600 font-medium">눈주사케어 차트 임상 현황</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="flex items-center space-x-2 text-slate-700">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-semibold">{new Date().toLocaleDateString('ko-KR')}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">마지막 업데이트: {formatLastRefresh()}</p>
          </div>
          <div className="hidden lg:flex items-center px-4 py-2 bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
            <span className="text-xs font-medium text-slate-600">시스템 정상</span>
          </div>
        </div>
      </div>

      {/* 컨트롤 버튼 그룹 */}
      <div className="flex items-center gap-3 flex-wrap">
        <PeriodSelector
          value={selectedPeriod}
          onChange={setSelectedPeriod}
          showCustom={true}
        />
        <Button
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
        <Button
          variant="outline"
          onClick={handleExport}
        >
          <Download className="h-4 w-4 mr-2" />
          내보내기
        </Button>
        {process.env.NODE_ENV === 'development' && (
          <>
            <Button
              variant="outline"
              onClick={handleInitializeDummyData}
              className="bg-green-50 hover:bg-green-100"
            >
              <Database className="h-4 w-4 mr-2" />
              테스트 데이터
            </Button>
            <Button
              variant="outline"
              onClick={handleClearData}
              className="bg-red-50 hover:bg-red-100"
            >
              데이터 초기화
            </Button>
          </>
        )}
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push('/eyeshot/settings')}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Main Content - Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">
            <Activity className="h-4 w-4 mr-2" />
            개요
          </TabsTrigger>
          <TabsTrigger value="injections">
            <Syringe className="h-4 w-4 mr-2" />
            주사
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <StatisticsCards period={selectedPeriod as 'week' | 'month' | 'quarter' | 'year' | 'all'} userId={userId} />
          
          <RecentInjectionsList 
            limit={5} 
            userId={userId}
            onInjectionClick={handleInjectionClick}
          />

          {/* Insurance Alert - MyoCare 스타일 카드 */}
          <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-xl font-bold text-slate-900">보험 심사 알림</CardTitle>
                  <p className="text-sm text-slate-600">이번 달 심사 대상 환자 현황</p>
                </div>
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Filter className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-100">
                <p className="text-sm text-amber-700 mb-3">
                  이번 달 보험 심사 대상 환자가 3명 있습니다.
                  심사 기준 충족 여부를 확인하세요.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/eyeshot/insurance')}
                  className="border-amber-300 hover:bg-amber-50"
                >
                  심사 대상 확인
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Injections Tab */}
        <TabsContent value="injections" className="space-y-6">
          <RecentInjectionsList 
            limit={20} 
            userId={userId}
            showFilters={true}
            onInjectionClick={handleInjectionClick}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}