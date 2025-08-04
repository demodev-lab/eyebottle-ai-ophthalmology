'use client';

import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { TREATMENT_METHOD_LABELS, TreatmentMethod } from '@/types/database';

interface DashboardPieChartProps {
  treatmentDistribution: Record<TreatmentMethod, number>;
}

const TREATMENT_COLORS = {
  orthokeratology: '#3b82f6',
  atropine: '#f97316', 
  multifocal_contact: '#10b981',
  multifocal_glasses: '#8b5cf6',
  glasses: '#f59e0b',
  none: '#6b7280'
};

export function DashboardPieChart({ treatmentDistribution }: DashboardPieChartProps) {
  const chartData = useMemo(() => {
    return Object.entries(treatmentDistribution).map(([method, count]) => ({
      name: TREATMENT_METHOD_LABELS[method as TreatmentMethod],
      value: count,
      color: TREATMENT_COLORS[method as TreatmentMethod] || '#6b7280'
    }));
  }, [treatmentDistribution]);

  if (chartData.length === 0 || chartData.every(item => item.value === 0)) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center text-gray-500">
        <div className="text-center">
          <p>치료 데이터가 없습니다</p>
          <p className="text-sm mt-1">환자를 추가하고 치료 방법을 설정해보세요</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={40}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [value, '환자 수']}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            wrapperStyle={{ fontSize: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}