'use client';

import { useMemo, useState, useEffect } from 'react';
import { MyoCareChartCanvas } from './myocare-chart-canvas';
import type { ChartDataPoint } from '@/types/myocare-chart';

interface MyoCareChartProps {
  chartData: ChartDataPoint[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  yAxisLabel: string;
  formatValue: (value: number) => string;
  yAxisDomain?: [number, number];
  margin?: { top: number; right: number; left: number; bottom: number };
  treatmentAreas?: Array<{ x1: number; x2: number; treatment?: string; }>;
}

export function MyoCareChart({ 
  chartData, 
  selectedEye, 
  yAxisType, 
  yAxisLabel: _yAxisLabel, 
  formatValue,
  yAxisDomain,
  margin: _margin = { top: 20, right: 10, left: 15, bottom: 5 },
  treatmentAreas = []
}: MyoCareChartProps) {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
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
    <div className="w-full">
      <MyoCareChartCanvas 
        chartData={memoizedChartData}
        selectedEye={selectedEye}
        yAxisType={yAxisType}
        formatValue={formatValue}
        yAxisDomain={yAxisDomain}
        treatmentAreas={treatmentAreas.map(area => ({
          ...area,
          treatment: area.treatment || 'none'
        }))}
      />
    </div>
  );
}