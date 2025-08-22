'use client';

import { useMemo, useEffect, useState, useRef } from 'react';
import { PrintChartCanvas } from './print-chart-canvas';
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
  
  // cx, cy가 숫자가 아니거나 유효하지 않으면 렌더링하지 않음
  if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) {
    return null;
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
  const [isClient, setIsClient] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // 인쇄 시 차트 최적화
  useEffect(() => {
    const handleBeforePrint = () => {
      if (chartRef.current) {
        const svg = chartRef.current.querySelector('svg.recharts-surface') as SVGElement;
        
        if (svg) {
          // SVG 인쇄 최적화
          svg.style.visibility = 'visible';
          svg.style.opacity = '1';
          
          // 모든 path 요소 강제 렌더링
          const paths = svg.querySelectorAll('path');
          paths.forEach((path) => {
            path.style.strokeOpacity = '1';
            path.style.visibility = 'visible';
          });
        }
      }
    };
    
    const handleAfterPrint = () => {
      // 인쇄 후 원래 상태 유지 (변경 없음)
    };
    
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);
  const memoizedChartData = useMemo(() => {
    console.log('[MyoCareChart] 차트 데이터:', {
      dataLength: chartData.length,
      yAxisType,
      selectedEye,
      data: chartData.map(d => ({
        age: d.age,
        od: d.od,
        os: d.os,
        date: d.date
      }))
    });
    return chartData;
  }, [chartData, yAxisType, selectedEye]);

  // 데이터가 없거나 모든 값이 null인 경우 체크
  const hasValidData = useMemo(() => {
    const hasData = memoizedChartData.length > 0;
    const hasValidValues = memoizedChartData.some(d => 
      (selectedEye === 'both' || selectedEye === 'od') && d.od !== null ||
      (selectedEye === 'both' || selectedEye === 'os') && d.os !== null
    );
    
    console.log('[MyoCareChart] 데이터 검증:', {
      hasData,
      hasValidValues,
      selectedEye,
      dataCount: memoizedChartData.length
    });
    
    return hasData && hasValidValues;
  }, [memoizedChartData, selectedEye]);

  if (!hasValidData) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center">
        <div className="text-gray-500 text-center">
          <p>표시할 데이터가 없습니다</p>
          <p className="text-sm mt-2">검사 기록을 추가해주세요</p>
        </div>
      </div>
    );
  }

  // 서버 사이드 렌더링 시 빈 컨테이너 반환
  if (!isClient) {
    return <div className="w-full h-[400px]" />;
  }
  
  return (
    <div ref={chartRef} className="w-full h-[400px] print:h-[350px]" style={{ position: 'relative' }}>
      {/* 인쇄용 캔버스 차트 */}
      <PrintChartCanvas 
        chartData={memoizedChartData}
        selectedEye={selectedEye}
        yAxisType={yAxisType}
        formatValue={formatValue}
        yAxisDomain={yAxisDomain}
      />
      
      {/* 화면용 SVG 차트 */}
      <ResponsiveContainer 
        width="100%" 
        height="100%" 
        minWidth={300} 
        minHeight={300}
        initialDimension={{ width: 800, height: 400 }}
      >
        <LineChart
          data={memoizedChartData}
          margin={margin}
          width={800}
          height={400}
          style={{ background: 'transparent' }}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#e0e7ff"
            strokeOpacity={1}
            style={{ visibility: 'visible' }}
          />
          <XAxis 
            dataKey="age" 
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value}세`}
            style={{ visibility: 'visible' }}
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
            style={{ visibility: 'visible' }}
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
              <ReferenceLine 
                y={MYOCARE_CHART_CONSTANTS.SE_HIGH_RISK_LINE} 
                stroke="#ef4444" 
                strokeDasharray="5 5"
                strokeOpacity={1}
                style={{ visibility: 'visible' }}
              />
              <ReferenceLine 
                y={MYOCARE_CHART_CONSTANTS.SE_MEDIUM_RISK_LINE} 
                stroke="#eab308" 
                strokeDasharray="5 5"
                strokeOpacity={1}
                style={{ visibility: 'visible' }}
              />
            </>
          )}
          
          {/* 안축장 기준선 표시 */}
          {yAxisType === 'axial' && (
            <>
              <ReferenceLine 
                y={MYOCARE_CHART_CONSTANTS.AL_HIGH_RISK_LINE} 
                stroke="#ef4444" 
                strokeDasharray="5 5"
                strokeOpacity={1}
                style={{ visibility: 'visible' }}
              />
              <ReferenceLine 
                y={MYOCARE_CHART_CONSTANTS.AL_MEDIUM_RISK_LINE} 
                stroke="#eab308" 
                strokeDasharray="5 5"
                strokeOpacity={1}
                style={{ visibility: 'visible' }}
              />
            </>
          )}
          
          {(selectedEye === 'both' || selectedEye === 'od') && (
            <Line
              name="우안 (OD)"
              type="monotone"
              dataKey="od"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={<CustomDot dataKey="od" />}
              connectNulls={false}
              isAnimationActive={false}
            />
          )}
          {(selectedEye === 'both' || selectedEye === 'os') && (
            <Line
              name="좌안 (OS)"
              type="monotone"
              dataKey="os"
              stroke="#f97316"
              strokeWidth={2}
              dot={<CustomDot dataKey="os" />}
              connectNulls={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}