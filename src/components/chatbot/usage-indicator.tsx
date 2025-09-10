/**
 * 사용량 표시 컴포넌트
 * 실시간 사용량 및 제한 상태 표시
 */

'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { semanticColors } from '@/lib/design-system/colors';
import { typography } from '@/lib/design-system/typography';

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
        <div 
          className="w-4 h-4 rounded-full animate-pulse" 
          style={{ backgroundColor: semanticColors.border.light }}
        />
        <span 
          className="text-sm"
          style={{ color: semanticColors.text.tertiary, ...typography.body[3] }}
        >
          사용량 로딩 중...
        </span>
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
          color: semanticColors.status.error,
          textColor: semanticColors.status.error,
          badgeVariant: 'destructive' as const,
          icon: XCircle,
          message: '사용량 초과'
        };
      case 'critical':
        return {
          color: semanticColors.status.warning,
          textColor: semanticColors.status.warning,
          badgeVariant: 'destructive' as const,
          icon: AlertTriangle,
          message: '사용량 임계'
        };
      case 'warning':
        return {
          color: semanticColors.status.warning,
          textColor: semanticColors.status.warning,
          badgeVariant: 'outline' as const,
          icon: AlertTriangle,
          message: '사용량 경고'
        };
      default:
        return {
          color: semanticColors.status.success,
          textColor: semanticColors.status.success,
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
          <StatusIcon className="w-4 h-4" style={{ color: status.textColor }} />
          <span 
            className="font-medium"
            style={{ ...typography.bodyBold[3], color: semanticColors.text.primary }}
          >
            오늘 사용량: {usage.current}/{usage.limit}
          </span>
          <Badge variant={status.badgeVariant} className="text-xs">
            {usage.usageRate}%
          </Badge>
        </div>
        
        {showDetails && (
          <div 
            className="flex items-center gap-1"
            style={{ ...typography.body[4], color: semanticColors.text.tertiary }}
          >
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
          <div 
            className="flex justify-between"
            style={{ ...typography.body[4], color: semanticColors.text.tertiary }}
          >
            <span>남은 횟수: {usage.remaining}회</span>
            <span>{status.message}</span>
          </div>
        )}
      </div>

      {/* 경고 메시지 */}
      {warningLevel === 'critical' && (
        <div 
          className="flex items-center gap-2 p-2 rounded-lg border"
          style={{
            backgroundColor: `${semanticColors.status.warning}10`,
            borderColor: semanticColors.status.warning
          }}
        >
          <AlertTriangle className="w-4 h-4" style={{ color: semanticColors.status.warning }} />
          <span 
            style={{ ...typography.body[3], color: semanticColors.status.warning }}
          >
            {usage.remaining}회만 더 사용 가능합니다
          </span>
        </div>
      )}

      {warningLevel === 'exceeded' && (
        <div 
          className="flex items-center gap-2 p-2 rounded-lg border"
          style={{
            backgroundColor: `${semanticColors.status.error}10`,
            borderColor: semanticColors.status.error
          }}
        >
          <XCircle className="w-4 h-4" style={{ color: semanticColors.status.error }} />
          <span 
            style={{ ...typography.body[3], color: semanticColors.status.error }}
          >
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
        <div 
          className="w-3 h-3 rounded-full animate-pulse" 
          style={{ backgroundColor: semanticColors.border.light }}
        />
        <span 
          style={{ ...typography.body[4], color: semanticColors.text.tertiary }}
        >
          로딩...
        </span>
      </div>
    );
  }

  const warningLevel = usage.usageRate >= 100 ? 'exceeded' : 
                      usage.usageRate >= 95 ? 'critical' : 
                      usage.usageRate >= 80 ? 'warning' : 'safe';

  const getColor = (level: string) => {
    switch (level) {
      case 'exceeded': return semanticColors.status.error;
      case 'critical': return semanticColors.status.warning;
      case 'warning': return semanticColors.status.warning;
      default: return semanticColors.status.success;
    }
  };

  const getBgColor = (level: string) => {
    switch (level) {
      case 'exceeded': return semanticColors.status.error;
      case 'critical': return semanticColors.status.warning;
      case 'warning': return semanticColors.status.warning;
      default: return semanticColors.status.success;
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div 
        className="w-2 h-2 rounded-full" 
        style={{ backgroundColor: getBgColor(warningLevel) }}
      />
      <span 
        className="font-medium"
        style={{ 
          ...typography.bodyBold[4], 
          color: getColor(warningLevel) 
        }}
      >
        {usage.current}/{usage.limit}
      </span>
    </div>
  );
}