"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  UserGroupIcon,
  ChartBarIcon,
  CpuChipIcon
} from "@heroicons/react/24/outline";

interface UsageStats {
  overview: {
    today: {
      requests: number;
      users: number;
      avgResponseTime: number;
      growth: string;
    };
    month: {
      requests: number;
      users: number;
      avgResponseTime: number;
      growth: string;
    };
    total: {
      requests: number;
      users: number;
    };
  };
  dailyChart: Array<{
    date: string;
    requests: number;
    uniqueUsers: number;
    avgResponseTime: number;
  }>;
  userStats: Array<{
    name: string;
    requests: number;
    lastUsed: string;
  }>;
  topQueries: Array<{
    query: string;
    count: number;
    percentage: number;
  }>;
  hasData: boolean; // 데이터 유무
}


export function UsageStatsTab() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d" | "90d">("30d");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/usage-stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("사용량 통계 로드 실패:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">통계 데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  // 기간별 데이터 필터링
  const getFilteredData = () => {
    if (!stats.dailyChart) return [];
    
    const days = selectedPeriod === "7d" ? 7 : selectedPeriod === "30d" ? 30 : 90;
    return stats.dailyChart.slice(-days);
  };

  return (
    <div className="space-y-6">
      {/* 데이터 상태 알림 */}
      {!stats.hasData && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
          <div className="text-center">
            <ChartBarIcon className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">아직 사용 데이터가 없습니다</h3>
            <p className="text-sm text-slate-600">
              챗봇을 사용하면 자동으로 통계가 수집되어 여기에 표시됩니다.
            </p>
          </div>
        </div>
      )}
      
      {/* 개요 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-blue-600">오늘 사용량</h3>
            <ChartBarIcon className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-blue-900">{stats.overview.today.requests.toLocaleString()}</p>
          <div className="flex items-center mt-2 text-sm text-blue-600">
            {stats.overview.today.users > 0 ? (
              <>
                <UserGroupIcon className="w-4 h-4 mr-1" />
                {stats.overview.today.users}명 사용
              </>
            ) : (
              <span className="text-slate-400">사용자 없음</span>
            )}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-green-600">이번 달 사용량</h3>
            <ChartBarIcon className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-900">{stats.overview.month.requests.toLocaleString()}</p>
          <div className="flex items-center mt-2 text-sm text-green-600">
            <CpuChipIcon className="w-4 h-4 mr-1" />
            평균 {stats.overview.month.avgResponseTime || 0}ms
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-purple-600">전체 통계</h3>
            <UserGroupIcon className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-purple-900">{stats.overview.total.requests.toLocaleString()}</p>
          <p className="text-sm text-purple-600 mt-2">
            {stats.overview.total.users > 0 ? `${stats.overview.total.users}명 사용` : '사용자 없음'}
          </p>
        </div>
      </div>

      {/* 사용량 추이 그래프 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">사용량 추이</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedPeriod("7d")}
              className={`px-3 py-1 text-sm rounded ${selectedPeriod === "7d" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
            >
              7일
            </button>
            <button
              onClick={() => setSelectedPeriod("30d")}
              className={`px-3 py-1 text-sm rounded ${selectedPeriod === "30d" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
            >
              30일
            </button>
            <button
              onClick={() => setSelectedPeriod("90d")}
              className={`px-3 py-1 text-sm rounded ${selectedPeriod === "90d" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
            >
              90일
            </button>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={getFilteredData()}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString('ko-KR')}
              formatter={(value: any) => value.toLocaleString()}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="requests" 
              stroke="#3B82F6" 
              name="요청 수"
              strokeWidth={2}
            />
            <Line 
              type="monotone" 
              dataKey="uniqueUsers" 
              stroke="#10B981" 
              name="사용자 수"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 인기 질문 */}
      {stats.topQueries && stats.topQueries.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">자주 묻는 질문</h3>
          <div className="space-y-3">
            {stats.topQueries.map((query, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  <span className="text-sm font-medium text-gray-500 w-6">{index + 1}</span>
                  <span className="text-sm text-gray-900 ml-3 flex-1">{query.query}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">{query.count}회</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 사용자별 통계 */}
      {stats.userStats && stats.userStats.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">최근 사용자</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    사용자
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    질문 횟수
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    마지막 사용
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.userStats.map((user, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.requests.toLocaleString()}회
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.lastUsed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}