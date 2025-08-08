'use client';

import { cn } from '@/lib/utils';

type ExamType = 'diabetes' | 'hypertension' | 'comprehensive' | null;

interface ExamTabNavigationProps {
  selectedType: ExamType;
  onTypeChange: (type: ExamType) => void;
}

const navigation = [
  { name: '전체보기', type: null as ExamType },
  { name: '당뇨망막병증', type: 'diabetes' as ExamType },
  { name: '고혈압망막병증', type: 'hypertension' as ExamType },
  { name: '눈종합검진', type: 'comprehensive' as ExamType },
];

export function ExamTabNavigation({ selectedType, onTypeChange }: ExamTabNavigationProps) {
  return (
    <nav className="flex space-x-2">
      {navigation.map((item) => {
        const isActive = selectedType === item.type;
        return (
          <button
            key={item.name}
            onClick={() => onTypeChange(item.type)}
            className={cn(
              'px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200',
              isActive
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            {item.name}
          </button>
        );
      })}
    </nav>
  );
}