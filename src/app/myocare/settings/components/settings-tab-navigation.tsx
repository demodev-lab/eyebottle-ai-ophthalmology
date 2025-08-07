'use client';

import { cn } from '@/lib/utils';

export type SettingsTab = 'threshold' | 'treatment-colors' | 'emr-template';

interface SettingsTabNavigationProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

const tabs: { id: SettingsTab; label: string }[] = [
  { id: 'threshold', label: '임계값 설정' },
  { id: 'treatment-colors', label: '치료 색상' },
  { id: 'emr-template', label: 'EMR 템플릿' },
];

export function SettingsTabNavigation({ activeTab, onTabChange }: SettingsTabNavigationProps) {
  return (
    <nav className="flex space-x-2">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200',
              isActive
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}