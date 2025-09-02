'use client';

import { useState } from 'react';
import { 
  Calendar, 
  ChevronDown,
  Clock,
  CalendarDays,
  CalendarRange,
  TrendingUp,
  Infinity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type Period = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'all' | 'custom';

interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period) => void;
  showCustom?: boolean;
  onCustomDateRange?: (start: Date, end: Date) => void;
  className?: string;
  size?: 'default' | 'sm' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
}

interface PeriodOption {
  value: Period;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  color: string;
}

const PERIOD_OPTIONS: PeriodOption[] = [
  {
    value: 'today',
    label: '오늘',
    shortLabel: '오늘',
    icon: Clock,
    description: '오늘 하루 데이터',
    color: 'text-green-600'
  },
  {
    value: 'week',
    label: '이번 주',
    shortLabel: '주간',
    icon: CalendarDays,
    description: '최근 7일간 데이터',
    color: 'text-blue-600'
  },
  {
    value: 'month',
    label: '이번 달',
    shortLabel: '월간',
    icon: Calendar,
    description: '최근 30일간 데이터',
    color: 'text-purple-600'
  },
  {
    value: 'quarter',
    label: '이번 분기',
    shortLabel: '분기',
    icon: CalendarRange,
    description: '최근 3개월간 데이터',
    color: 'text-orange-600'
  },
  {
    value: 'year',
    label: '올해',
    shortLabel: '연간',
    icon: TrendingUp,
    description: '올해 전체 데이터',
    color: 'text-indigo-600'
  },
  {
    value: 'all',
    label: '전체 기간',
    shortLabel: '전체',
    icon: Infinity,
    description: '모든 데이터',
    color: 'text-gray-600'
  }
];

export function PeriodSelector({
  value,
  onChange,
  showCustom = false,
  onCustomDateRange,
  className,
  size = 'default',
  variant = 'outline'
}: PeriodSelectorProps) {
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const currentOption = PERIOD_OPTIONS.find(opt => opt.value === value) || PERIOD_OPTIONS[2]; // Default to month
  const Icon = currentOption.icon;

  const handleCustomPeriod = () => {
    if (customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      
      if (start <= end) {
        onChange('custom');
        onCustomDateRange?.(start, end);
        setIsCustomModalOpen(false);
      }
    }
  };

  const getPeriodDateRange = (period: Period): { start: Date; end: Date } => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (period) {
      case 'today':
        return { start: today, end: now };
      
      case 'week': {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 6);
        return { start: weekAgo, end: now };
      }
      
      case 'month': {
        const monthAgo = new Date(today);
        monthAgo.setDate(monthAgo.getDate() - 29);
        return { start: monthAgo, end: now };
      }
      
      case 'quarter': {
        const quarterAgo = new Date(today);
        quarterAgo.setMonth(quarterAgo.getMonth() - 3);
        return { start: quarterAgo, end: now };
      }
      
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        return { start: yearStart, end: now };
      }
      
      case 'all':
        return { start: new Date(0), end: now };
      
      default:
        return { start: today, end: now };
    }
  };

  const formatDateRange = (period: Period): string => {
    if (period === 'custom' && customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      return `${start.toLocaleDateString('ko-KR')} ~ ${end.toLocaleDateString('ko-KR')}`;
    }
    
    const { start, end } = getPeriodDateRange(period);
    
    if (period === 'today') {
      return end.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    
    if (period === 'all') {
      return '전체 기간';
    }
    
    return `${start.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric'
    })} ~ ${end.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric'
    })}`;
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={size}
            className={cn('justify-between', className)}
          >
            <div className="flex items-center gap-2">
              <Icon className={cn('h-4 w-4', currentOption.color)} />
              <span>{currentOption.label}</span>
              <Badge variant="secondary" className="ml-1">
                {formatDateRange(value)}
              </Badge>
            </div>
            <ChevronDown className="h-4 w-4 ml-2 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>기간 선택</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {PERIOD_OPTIONS.map((option) => {
            const OptionIcon = option.icon;
            return (
              <DropdownMenuItem
                key={option.value}
                onClick={() => onChange(option.value)}
                className={cn(
                  'cursor-pointer',
                  value === option.value && 'bg-accent'
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <OptionIcon className={cn('h-4 w-4', option.color)} />
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-gray-500">{option.description}</div>
                    </div>
                  </div>
                  {value === option.value && (
                    <Badge variant="default" className="ml-2">
                      선택됨
                    </Badge>
                  )}
                </div>
              </DropdownMenuItem>
            );
          })}
          
          {showCustom && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setIsCustomModalOpen(true)}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <CalendarRange className="h-4 w-4 text-gray-600" />
                  <div>
                    <div className="font-medium">사용자 지정</div>
                    <div className="text-xs text-gray-500">날짜 범위 직접 선택</div>
                  </div>
                </div>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Custom date range modal */}
      {isCustomModalOpen && showCustom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">사용자 지정 기간</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">시작일</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">종료일</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsCustomModalOpen(false)}
              >
                취소
              </Button>
              <Button
                onClick={handleCustomPeriod}
                disabled={!customStartDate || !customEndDate}
              >
                적용
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Export preset configurations for common use cases
export function DashboardPeriodSelector({
  value,
  onChange,
  className
}: {
  value: Period;
  onChange: (period: Period) => void;
  className?: string;
}) {
  return (
    <PeriodSelector
      value={value}
      onChange={onChange}
      className={className}
    />
  );
}

export function CompactPeriodSelector({
  value,
  onChange
}: {
  value: Period;
  onChange: (period: Period) => void;
}) {
  return (
    <div className="flex gap-1">
      {PERIOD_OPTIONS.slice(0, 5).map((option) => (
        <Button
          key={option.value}
          variant={value === option.value ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onChange(option.value)}
          className="px-3"
        >
          {option.shortLabel}
        </Button>
      ))}
    </div>
  );
}

export function InlinePeriodSelector({
  value,
  onChange
}: {
  value: Period;
  onChange: (period: Period) => void;
}) {
  const currentOption = PERIOD_OPTIONS.find(opt => opt.value === value) || PERIOD_OPTIONS[2];
  
  return (
    <div className="inline-flex items-center gap-2 text-sm">
      <span className="text-gray-500">기간:</span>
      <button
        onClick={() => {
          const currentIndex = PERIOD_OPTIONS.findIndex(opt => opt.value === value);
          const nextIndex = (currentIndex + 1) % PERIOD_OPTIONS.length;
          onChange(PERIOD_OPTIONS[nextIndex].value);
        }}
        className={cn(
          'font-medium hover:underline cursor-pointer',
          currentOption.color
        )}
      >
        {currentOption.label}
      </button>
    </div>
  );
}