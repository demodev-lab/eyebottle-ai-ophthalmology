import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createClient } from "@/utils/supabase/server";

// 상대 시간 포맷팅 헬퍼 함수
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;
  return date.toLocaleDateString('ko-KR');
}

export async function GET(_request: NextRequest) {
  try {
    // 사용자 인증
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 관리자 권한 확인
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const role = user.privateMetadata?.role as string | undefined;
    
    if (role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Supabase 클라이언트 생성
    const supabase = await createClient();
    
    // 실제 데이터 조회
    let dailyStats: any[] = [];
    let userStats: any[] = [];
    let topQueries: any[] = [];
    
    try {
      // 최근 30일 일별 통계 조회
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data: dailyData, error: dailyError } = await (supabase as any)
        .from('chatbot_usage_daily')
        .select('*')
        .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
        .order('date', { ascending: true });
      
      if (!dailyError && dailyData && dailyData.length > 0) {
        dailyStats = dailyData.map(day => ({
          date: day.date,
          requests: day.total_requests,
          uniqueUsers: day.unique_users,
          avgResponseTime: day.avg_processing_time_ms || 0
        }));
        
        console.log('✅ 실제 일별 통계 데이터 조회 성공:', dailyStats.length, '일');
      } else {
        // 데이터가 없으면 빈 배열로 최근 30일 생성
        const now = new Date();
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          dailyStats.push({
            date: date.toISOString().split('T')[0],
            requests: 0,
            uniqueUsers: 0,
            avgResponseTime: 0
          });
        }
      }
      
      // 사용자별 통계 조회 (최근 7일)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data: userLogs, error: userError } = await (supabase as any)
        .from('chatbot_usage_logs')
        .select('user_id, user_name, created_at')
        .gte('created_at', sevenDaysAgo.toISOString());
      
      if (!userError && userLogs && userLogs.length > 0) {
        // 사용자별 집계
        const userMap = new Map();
        userLogs.forEach(log => {
          const key = log.user_id;
          if (!userMap.has(key)) {
            userMap.set(key, {
              name: log.user_name || '익명',
              requests: 0,
              lastUsed: log.created_at
            });
          }
          const user = userMap.get(key);
          user.requests++;
          if (new Date(log.created_at) > new Date(user.lastUsed)) {
            user.lastUsed = log.created_at;
          }
        });
        
        // 상위 사용자 추출
        userStats = Array.from(userMap.values())
          .sort((a, b) => b.requests - a.requests)
          .slice(0, 10)
          .map(user => ({
            name: user.name,
            requests: user.requests,
            lastUsed: formatRelativeTime(user.lastUsed)
          }));
        
        console.log('✅ 실제 사용자 통계 조회 성공:', userStats.length, '명');
      }
      
      // 인기 검색어 조회
      const { data: queries, error: queryError } = await (supabase as any)
        .from('chatbot_popular_queries')
        .select('*')
        .order('query_count', { ascending: false })
        .limit(10);
      
      if (!queryError && queries && queries.length > 0) {
        const totalCount = queries.reduce((sum, q) => sum + q.query_count, 0);
        topQueries = queries.map(q => ({
          query: q.query_pattern,
          count: q.query_count,
          percentage: Math.round((q.query_count / totalCount) * 100)
        }));
        
        console.log('✅ 실제 인기 검색어 조회 성공:', topQueries.length, '개');
      }
    } catch (dbError) {
      console.error('⚠️ Supabase 조회 중 오류:', dbError);
      // 오류 발생 시에도 빈 데이터 구조 유지
      if (dailyStats.length === 0) {
        const now = new Date();
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          dailyStats.push({
            date: date.toISOString().split('T')[0],
            requests: 0,
            uniqueUsers: 0,
            avgResponseTime: 0
          });
        }
      }
    }
    
    // 오늘과 어제 데이터
    const today = dailyStats[dailyStats.length - 1] || { requests: 0, uniqueUsers: 0, avgResponseTime: 0 };
    const yesterday = dailyStats[dailyStats.length - 2] || { requests: 0, uniqueUsers: 0, avgResponseTime: 0 };
    
    // 이번 달 총계 계산
    const currentMonth = new Date().getMonth();
    const monthlyStats = dailyStats.filter(stat => {
      const statMonth = new Date(stat.date).getMonth();
      return statMonth === currentMonth;
    });
    
    const monthlyTotal = monthlyStats.reduce((sum, stat) => sum + stat.requests, 0);
    const monthlyUsers = Math.max(...monthlyStats.map(stat => stat.uniqueUsers));
    const _monthlyTokens = monthlyStats.reduce((sum, stat) => sum + (stat.tokens || 0), 0);
    
    // 성장률 계산
    const todayGrowth = yesterday.requests > 0 
      ? ((today.requests - yesterday.requests) / yesterday.requests * 100).toFixed(1)
      : "0";
      
    const lastMonthTotal = dailyStats.slice(0, 15).reduce((sum, stat) => sum + stat.requests, 0);
    const thisMonthTotal = dailyStats.slice(15).reduce((sum, stat) => sum + stat.requests, 0);
    const monthGrowth = lastMonthTotal > 0 
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal * 100).toFixed(1)
      : "0";

    // 전체 통계 계산
    const totalRequests = dailyStats.reduce((sum, day) => sum + day.requests, 0);
    const hasData = totalRequests > 0;
    
    // 전체 고유 사용자 수 조회
    let totalUniqueUsers = 0;
    if (hasData) {
      const { data: uniqueUserData } = await (supabase as any)
        .from('chatbot_usage_logs')
        .select('user_id', { count: 'exact', head: false });
      
      if (uniqueUserData) {
        const uniqueUsers = new Set(uniqueUserData.map(u => u.user_id));
        totalUniqueUsers = uniqueUsers.size;
      }
    }
    
    // 응답 데이터
    const stats = {
      overview: {
        today: {
          requests: today.requests || 0,
          users: today.uniqueUsers || 0,
          avgResponseTime: today.avgResponseTime || 0,
          growth: todayGrowth
        },
        month: {
          requests: monthlyTotal,
          users: monthlyUsers,
          avgResponseTime: Math.round(
            monthlyStats.reduce((sum, stat) => sum + (stat.avgResponseTime || 0), 0) / 
            (monthlyStats.length || 1)
          ),
          growth: monthGrowth
        },
        total: {
          requests: totalRequests,
          users: totalUniqueUsers
        }
      },
      dailyChart: dailyStats,
      userStats: userStats,
      topQueries: topQueries,
      hasData: hasData // 데이터 유무 표시
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching usage stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}