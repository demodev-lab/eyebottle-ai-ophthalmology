/**
 * 사용량 표시 컴포넌트
 * 실시간 사용량 및 제한 상태 표시
 */

'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';

interface DailyUsageInfo {
  current: number;
  limit: number;
  remaining: number;
  usageRate: number;
  resetAt: string;
}

interface UsageIndicatorProps {
  usage?: DailyUsageInfo;
  className?: string;
  showDetails?: boolean;
}

export function UsageIndicator({ usage, className = '', showDetails = true }: UsageIndicatorProps) {
  const [timeToReset, setTimeToReset] = useState<string>('');

  // 초기화까지 남은 시간 계산
  useEffect(() => {
    if (!usage?.resetAt) return;

    const updateTimeToReset = () => {
      const now = new Date();
      const resetTime = new Date(usage.resetAt);
      const diff = resetTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeToReset('곧 초기화됩니다');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (hours > 0) {
        setTimeToReset(`${hours}시간 ${minutes}분 후 초기화`);
      } else {
        setTimeToReset(`${minutes}분 후 초기화`);
      }
    };

    updateTimeToReset();
    const interval = setInterval(updateTimeToReset, 60000); // 1분마다 업데이트

    return () => clearInterval(interval);
  }, [usage?.resetAt]);

  if (!usage) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="w-4 h-4 bg-gray-200 rounded-full animate-pulse" />
        <span className="text-sm text-gray-500">사용량 로딩 중...</span>
      </div>
    );
  }

  // 경고 레벨 계산
  const getWarningLevel = (rate: number) => {
    if (rate >= 100) return 'exceeded';
    if (rate >= 95) return 'critical';
    if (rate >= 80) return 'warning';
    return 'safe';
  };

  const warningLevel = getWarningLevel(usage.usageRate);

  // 색상 및 아이콘 설정
  const getStatusConfig = (level: string) => {
    switch (level) {
      case 'exceeded':
        return {
          color: 'bg-red-500',
          textColor: 'text-red-600',
          badgeVariant: 'destructive' as const,
          icon: XCircle,
          message: '사용량 초과'
        };
      case 'critical':
        return {
          color: 'bg-orange-500',
          textColor: 'text-orange-600',
          badgeVariant: 'destructive' as const,
          icon: AlertTriangle,
          message: '사용량 임계'
        };
      case 'warning':
        return {
          color: 'bg-yellow-500',
          textColor: 'text-yellow-600',
          badgeVariant: 'outline' as const,
          icon: AlertTriangle,
          message: '사용량 경고'
        };
      default:
        return {
          color: 'bg-green-500',
          textColor: 'text-green-600',
          badgeVariant: 'outline' as const,
          icon: CheckCircle,
          message: '정상'
        };
    }
  };

  const status = getStatusConfig(warningLevel);
  const StatusIcon = status.icon;

  return (
    <div className={`space-y-2 ${className}`}>
      {/* 메인 표시 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusIcon className={`w-4 h-4 ${status.textColor}`} />
          <span className="text-sm font-medium">
            오늘 사용량: {usage.current}/{usage.limit}
          </span>
          <Badge variant={status.badgeVariant} className="text-xs">
            {usage.usageRate}%
          </Badge>
        </div>
        
        {showDetails && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {timeToReset}
          </div>
        )}
      </div>

      {/* 진행률 바 */}
      <div className="space-y-1">
        <Progress 
          value={usage.usageRate} 
          className="h-2"
          // Progress 컴포넌트에 따라 색상 커스터마이징이 다를 수 있음
        />
        
        {/* 상세 정보 */}
        {showDetails && (
          <div className="flex justify-between text-xs text-gray-500">
            <span>남은 횟수: {usage.remaining}회</span>
            <span>{status.message}</span>
          </div>
        )}
      </div>

      {/* 경고 메시지 */}
      {warningLevel === 'critical' && (
        <div className="flex items-center gap-2 p-2 bg-orange-50 border border-orange-200 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-orange-600" />
          <span className="text-sm text-orange-800">
            {usage.remaining}회만 더 사용 가능합니다
          </span>
        </div>
      )}

      {warningLevel === 'exceeded' && (
        <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
          <XCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-800">
            일일 사용량을 모두 사용했습니다. {timeToReset}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * 간단한 사용량 표시 (헤더용)
 */
export function UsageIndicatorCompact({ usage, className = '' }: UsageIndicatorProps) {
  if (!usage) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <div className="w-3 h-3 bg-gray-200 rounded-full animate-pulse" />
        <span className="text-xs text-gray-500">로딩...</span>
      </div>
    );
  }

  const warningLevel = usage.usageRate >= 100 ? 'exceeded' : 
                      usage.usageRate >= 95 ? 'critical' : 
                      usage.usageRate >= 80 ? 'warning' : 'safe';

  const getColor = (level: string) => {
    switch (level) {
      case 'exceeded': return 'text-red-600';
      case 'critical': return 'text-orange-600';
      case 'warning': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${
        warningLevel === 'exceeded' ? 'bg-red-500' :
        warningLevel === 'critical' ? 'bg-orange-500' :
        warningLevel === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
      }`} />
      <span className={`text-xs font-medium ${getColor(warningLevel)}`}>
        {usage.current}/{usage.limit}
      </span>
    </div>
  );
}