'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Glasses } from 'lucide-react';
import { getRiskColor } from '@/lib/calculations';
import type { ChartDataPoint } from '@/types/myocare-chart';
import { MYOCARE_CHART_CONSTANTS } from '@/constants';

// 커스텀 Dot 컴포넌트 - 인쇄 최적화
const CustomDot = (props: any) => {
  const { cx, cy, payload, dataKey } = props;
  
  if (!cx || !cy || !payload) {
    return (
      <circle 
        cx={cx || 0} 
        cy={cy || 0} 
        r={4} 
        fill="#3b82f6" 
        stroke="#ffffff" 
        strokeWidth={2}
        style={{ 
          visibility: 'visible',
          opacity: 1,
          printColorAdjust: 'exact',
          WebkitPrintColorAdjust: 'exact'
        }}
      />
    );
  }
  
  const riskLevel = dataKey === 'od' ? payload.odRisk : payload.osRisk;
  const color = getRiskColor(riskLevel);

  return (
    <g style={{ visibility: 'visible', opacity: 1 }}>
      {/* 안경 처방이 있으면 아이콘 표시 */}
      {payload.new_prescription && (
        <g transform={`translate(${cx - 8}, ${cy - 20})`}>
          <Glasses 
            size={16} 
            className="text-blue-600 print:block" 
            stroke="#2563eb"
            strokeWidth={2}
            style={{ 
              visibility: 'visible',
              opacity: 1,
              printColorAdjust: 'exact',
              WebkitPrintColorAdjust: 'exact'
            }}
          />
        </g>
      )}
      {/* 데이터 포인트 */}
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill={color}
        stroke="#ffffff"
        strokeWidth={2}
        style={{ 
          visibility: 'visible',
          opacity: 1,
          printColorAdjust: 'exact',
          WebkitPrintColorAdjust: 'exact'
        }}
      />
    </g>
  );
};

interface MyoCareChartProps {
  chartData: ChartDataPoint[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  yAxisLabel: string;
  formatValue: (value: number) => string;
  yAxisDomain?: [number, number];
  margin?: { top: number; right: number; left: number; bottom: number };
}

export function MyoCareChart({ 
  chartData, 
  selectedEye, 
  yAxisType, 
  yAxisLabel, 
  formatValue,
  yAxisDomain,
  margin = { top: 20, right: 10, left: 15, bottom: 5 }
}: MyoCareChartProps) {
  const memoizedChartData = useMemo(() => chartData, [chartData]);

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={memoizedChartData}
          margin={margin}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
          <XAxis 
            dataKey="age" 
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value}세`}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={formatValue}
            domain={yAxisDomain}
            reversed={yAxisType === 'se'}  // SE 그래프일 때만 Y축 반전
            label={{ 
              value: yAxisLabel, 
              angle: -90, 
              position: 'insideLeft',
              style: { textAnchor: 'middle' }
            }}
          />
          <Tooltip
            labelFormatter={(value) => `나이: ${value}세`}
            formatter={(value: number, name: string) => [
              formatValue(value),
              name
            ]}
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            labelStyle={{ color: '#374151', fontWeight: 'bold' }}
          />
          <Legend 
            verticalAlign="top" 
            height={36}
            iconType="line"
            align="left"
            wrapperStyle={{ paddingLeft: '40px' }}
          />
          
          {/* 위험 구간 표시 */}
          {yAxisType === 'se' && (
            <>
              <ReferenceLine y={MYOCARE_CHART_CONSTANTS.SE_HIGH_RISK_LINE} stroke="#ef4444" strokeDasharray="5 5" />
              <ReferenceLine y={MYOCARE_CHART_CONSTANTS.SE_MEDIUM_RISK_LINE} stroke="#eab308" strokeDasharray="5 5" />
            </>
          )}
          
          {/* 안축장 기준선 표시 */}
          {yAxisType === 'axial' && (
            <>
              <ReferenceLine y={MYOCARE_CHART_CONSTANTS.AL_HIGH_RISK_LINE} stroke="#ef4444" strokeDasharray="5 5" />
              <ReferenceLine y={MYOCARE_CHART_CONSTANTS.AL_MEDIUM_RISK_LINE} stroke="#eab308" strokeDasharray="5 5" />
            </>
          )}
          
          {(selectedEye === 'both' || selectedEye === 'od') && (
            <Line
              name="우안 (OD)"
              type="monotone"
              dataKey="od"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={<CustomDot dataKey="od" cx={0} cy={0} />}
              connectNulls
              isAnimationActive={false}
              style={{ 
                visibility: 'visible',
                opacity: 1
              }}
            />
          )}
          {(selectedEye === 'both' || selectedEye === 'os') && (
            <Line
              name="좌안 (OS)"
              type="monotone"
              dataKey="os"
              stroke="#f97316"
              strokeWidth={2}
              dot={<CustomDot dataKey="os" cx={0} cy={0} />}
              connectNulls
              isAnimationActive={false}
              style={{ 
                visibility: 'visible',
                opacity: 1
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}