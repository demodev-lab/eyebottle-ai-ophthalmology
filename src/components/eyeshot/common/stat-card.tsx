import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label?: string;
    direction: 'up' | 'down' | 'neutral';
  };
  className?: string;
  color?: 'default' | 'emerald' | 'blue' | 'amber' | 'red' | 'purple';
}

const colorVariants = {
  default: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-slate-50 to-slate-100',
    iconColor: 'text-slate-600',
    valueColor: 'text-slate-900',
    gradientOverlay: 'from-slate-500/5 to-slate-500/10'
  },
  emerald: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
    iconColor: 'text-emerald-700',
    valueColor: 'text-emerald-900',
    gradientOverlay: 'from-emerald-500/5 to-emerald-500/10'
  },
  blue: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-blue-50 to-indigo-100',
    iconColor: 'text-blue-700',
    valueColor: 'text-blue-900',
    gradientOverlay: 'from-blue-500/5 to-indigo-500/10'
  },
  amber: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-amber-50 to-amber-100',
    iconColor: 'text-amber-700',
    valueColor: 'text-amber-900',
    gradientOverlay: 'from-amber-500/5 to-amber-500/10'
  },
  red: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-red-50 to-red-100',
    iconColor: 'text-red-700',
    valueColor: 'text-red-900',
    gradientOverlay: 'from-red-500/5 to-red-500/10'
  },
  purple: {
    bg: 'bg-white',
    border: 'border-0',
    iconBg: 'bg-gradient-to-br from-purple-50 to-indigo-100',
    iconColor: 'text-purple-700',
    valueColor: 'text-purple-900',
    gradientOverlay: 'from-purple-500/5 to-indigo-500/10'
  }
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
  color = 'default'
}: StatCardProps) {
  const colorConfig = colorVariants[color];

  const getTrendIcon = () => {
    switch (trend?.direction) {
      case 'up':
        return <TrendingUp className="h-3 w-3" />;
      case 'down':
        return <TrendingDown className="h-3 w-3" />;
      default:
        return <Minus className="h-3 w-3" />;
    }
  };

  const getTrendColor = () => {
    switch (trend?.direction) {
      case 'up':
        return 'text-emerald-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-slate-500';
    }
  };

  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      // 큰 숫자는 K, M 단위로 축약
      if (val >= 1000000) {
        return (val / 1000000).toFixed(1) + 'M';
      }
      if (val >= 1000) {
        return (val / 1000).toFixed(1) + 'K';
      }
      return val.toLocaleString();
    }
    return val;
  };

  return (
    <Card className={cn(
      'relative group bg-white overflow-hidden transition-all duration-300 shadow-lg hover:shadow-xl',
      colorConfig.border,
      className
    )}>
      <div className={cn(
        'absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300',
        colorConfig.gradientOverlay
      )} />
      <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg group-hover:scale-110 transition-transform duration-300',
            colorConfig.iconBg
          )}>
            <Icon className={cn('h-4 w-4', colorConfig.iconColor)} />
          </div>
        )}
      </CardHeader>
      
      <CardContent className="relative z-10">
        <div className="flex flex-col space-y-2">
          <div className={cn(
            'text-2xl font-bold tracking-tight',
            colorConfig.valueColor
          )}>
            {formatValue(value)}
          </div>
          
          <div className="flex items-center space-x-2 text-xs">
            {trend && (
              <div className={cn(
                'flex items-center space-x-1 rounded-full px-2 py-0.5',
                getTrendColor(),
                trend.direction === 'up' && 'bg-emerald-100',
                trend.direction === 'down' && 'bg-red-100',
                trend.direction === 'neutral' && 'bg-slate-100'
              )}>
                {getTrendIcon()}
                <span className="font-medium">
                  {trend.value > 0 && trend.direction !== 'neutral' ? '+' : ''}
                  {trend.value}
                  {trend.direction !== 'neutral' ? '%' : ''}
                </span>
                {trend.label && (
                  <span className="text-slate-500">
                    {trend.label}
                  </span>
                )}
              </div>
            )}
            
            {description && (
              <span className="text-slate-500 leading-relaxed">
                {description}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Preset stat cards for common EyeShot metrics
export function PatientCountCard({ count, trend }: { 
  count: number; 
  trend?: StatCardProps['trend']; 
}) {
  return (
    <StatCard
      title="총 환자 수"
      value={count}
      color="blue"
      trend={trend}
      description="등록된 환자"
    />
  );
}

export function InjectionCountCard({ 
  count, 
  trend,
  period 
}: { 
  count: number; 
  trend?: StatCardProps['trend'];
  period?: string;
}) {
  return (
    <StatCard
      title="총 주사 횟수"
      value={count}
      color="emerald"
      trend={trend}
      description={period ? `${period} 기준` : '전체 기간'}
    />
  );
}

export function InsuranceCoverageCard({ 
  percentage,
  count,
  total
}: { 
  percentage: number;
  count: number;
  total: number;
}) {
  return (
    <StatCard
      title="보험 급여율"
      value={`${percentage}%`}
      color="purple"
      description={`${count}건 / ${total}건`}
    />
  );
}

export function RecentInjectionCard({ 
  count,
  days = 7
}: { 
  count: number;
  days?: number;
}) {
  return (
    <StatCard
      title={`최근 ${days}일 주사`}
      value={count}
      color="amber"
      description="신규 주사 기록"
    />
  );
}