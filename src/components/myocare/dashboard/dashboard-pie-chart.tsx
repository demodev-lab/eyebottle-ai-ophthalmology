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

export function DashboardPieChart({ treatmentDistribution, treatmentColors: _ignored }: DashboardPieChartProps) {
  const chartData = useMemo(() => {
    const colors = TREATMENT_COLORS_SOLID; // 항상 진한 팔레트 적용
    return Object.entries(treatmentDistribution).map(([method, count]) => ({
      name: TREATMENT_METHOD_LABELS[method as TreatmentMethod],
      value: count,
      color: colors[method] || '#6b7280'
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
    <div className="w-full h-[320px]" role="img" aria-label="치료방법 분포 도넛 차트">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={60}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [value, '환자 수']}
            contentStyle={{
              backgroundColor: 'white',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
              fontSize: '13px'
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={40}
            wrapperStyle={{ fontSize: '12px', fontWeight: 500 }}
            iconSize={10}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}