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
import { TREATMENT_COLORS_SOLID } from '@/constants';

interface DashboardPieChartProps {
  treatmentDistribution: Record<TreatmentMethod, number>;
  treatmentColors?: Record<string, string>;
}

export function DashboardPieChart({ treatmentDistribution, treatmentColors }: DashboardPieChartProps) {
  const chartData = useMemo(() => {
    const colors = treatmentColors || TREATMENT_COLORS_SOLID;
    return Object.entries(treatmentDistribution).map(([method, count]) => ({
      name: TREATMENT_METHOD_LABELS[method as TreatmentMethod],
      value: count,
      color: colors[method] || '#6b7280'
    }));
  }, [treatmentDistribution, treatmentColors]);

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