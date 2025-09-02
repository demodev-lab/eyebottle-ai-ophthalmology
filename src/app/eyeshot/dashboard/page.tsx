'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { 
  Activity,
  Users,
  Syringe,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Plus,
  Eye,
  FileText,
  Settings,
  Database
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatisticsCards } from '@/components/eyeshot/dashboard/statistics-cards';
import { RecentInjectionsList } from '@/components/eyeshot/dashboard/recent-injections-list';
import { PeriodSelector, type Period } from '@/components/eyeshot/dashboard/period-selector';
import { initializeDummyData, clearAllData } from '@/lib/eyeshot/init-dummy-data';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

interface QuickAction {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  color: string;
  description: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: '환자 등록',
    icon: Plus,
    href: '/eyeshot/patients',
    color: 'text-emerald-600',
    description: '새 환자 추가'
  },
  {
    label: '주사 기록',
    icon: Syringe,
    href: '/eyeshot/injections',
    color: 'text-blue-600',
    description: '주사 시행 기록'
  },
  {
    label: '타임라인',
    icon: Eye,
    href: '/eyeshot/timeline',
    color: 'text-purple-600',
    description: '치료 이력 확인'
  },
  {
    label: '서류 발급',
    icon: FileText,
    href: '/eyeshot/documents',
    color: 'text-orange-600',
    description: 'EMR 복사, 진료의뢰서'
  }
];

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  EyeShot 대시보드
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  눈주사케어 차트 시스템 • 마지막 업데이트: {formatLastRefresh()}
                </p>
              </div>
              <div className="flex items-center gap-3">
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
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Card
                key={action.label}
                className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
                onClick={() => router.push(action.href)}
              >
                <CardContent className="relative p-6 z-10">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="flex flex-col items-center text-center space-y-3 relative">
                    <div className={`p-3 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 ${action.color} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{action.label}</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {action.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="overview">
              <Activity className="h-4 w-4 mr-2" />
              개요
            </TabsTrigger>
            <TabsTrigger value="patients">
              <Users className="h-4 w-4 mr-2" />
              환자
            </TabsTrigger>
            <TabsTrigger value="injections">
              <Syringe className="h-4 w-4 mr-2" />
              주사
            </TabsTrigger>
            <TabsTrigger value="trends">
              <TrendingUp className="h-4 w-4 mr-2" />
              추세
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <StatisticsCards period={selectedPeriod} userId={userId} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentInjectionsList 
                limit={5} 
                userId={userId}
                onInjectionClick={handleInjectionClick}
              />
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    예정된 주사
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>예정된 주사 일정이 없습니다</p>
                      <p className="text-sm mt-1">
                        환자별 주사 주기를 기반으로 자동 계산됩니다
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Insurance Alert */}
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <Filter className="h-5 w-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-900">
                      보험 심사 알림
                    </h3>
                    <p className="text-sm text-amber-700 mt-1">
                      이번 달 보험 심사 대상 환자가 3명 있습니다.
                      심사 기준 충족 여부를 확인하세요.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => router.push('/eyeshot/insurance')}
                    >
                      심사 대상 확인
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patients Tab */}
          <TabsContent value="patients" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>환자 통계</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  환자별 상세 통계가 여기에 표시됩니다.
                </p>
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

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>치료 추세 분석</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  시간대별 치료 추세 그래프가 여기에 표시됩니다.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}