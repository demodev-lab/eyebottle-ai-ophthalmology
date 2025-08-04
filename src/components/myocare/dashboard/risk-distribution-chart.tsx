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

interface RiskDistributionChartProps {
  highRiskPatients: number;
  mediumRiskPatients: number;
  totalPatients: number;
}

export function RiskDistributionChart({ 
  highRiskPatients, 
  mediumRiskPatients, 
  totalPatients 
}: RiskDistributionChartProps) {
  const chartData = useMemo(() => {
    const normalPatients = totalPatients - highRiskPatients - mediumRiskPatients;
    return [
      { name: '고위험', value: highRiskPatients, color: '#ef4444' },
      { name: '중위험', value: mediumRiskPatients, color: '#eab308' },
      { name: '정상', value: normalPatients, color: '#22c55e' },
    ].filter(item => item.value > 0);
  }, [highRiskPatients, mediumRiskPatients, totalPatients]);

  if (totalPatients === 0 || chartData.length === 0) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center text-gray-500">
        <div className="text-center">
          <p>위험도 데이터가 없습니다</p>
          <p className="text-sm mt-1">환자를 추가하고 검사 결과를 입력해보세요</p>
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
            innerRadius={60}
            outerRadius={100}
            dataKey="value"
            paddingAngle={5}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value}명`, '환자 수']}
            contentStyle={{
              backgroundColor: 'white',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              fontSize: '13px'
            }}
          />
          <Legend 
            verticalAlign="middle" 
            align="right"
            layout="vertical"
            iconSize={8}
            wrapperStyle={{
              fontSize: '12px',
              paddingLeft: '24px',
              fontWeight: '500'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}