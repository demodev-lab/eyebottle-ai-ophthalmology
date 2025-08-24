'use client';

import { useEffect, useRef } from 'react';

interface MyoCareChartCanvasProps {
  chartData: any[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  formatValue: (value: number) => string;
  yAxisDomain?: [number, number];
}

export function MyoCareChartCanvas({ 
  chartData, 
  selectedEye, 
  yAxisType,
  formatValue,
  yAxisDomain
}: MyoCareChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (!canvasRef.current || chartData.length === 0) return;
    
    console.log('[Canvas] 차트 데이터:', chartData);
    console.log('[Canvas] yAxisType:', yAxisType);
    console.log('[Canvas] yAxisDomain:', yAxisDomain);
    
    // 타이밍 문제 해결을 위한 지연
    const timer = setTimeout(() => {
      if (!canvasRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // 캔버스 크기 설정 - 고해상도 디스플레이 대응
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      // CSS 크기 (최소값 보장)
      const width = Math.max(rect.width, 800) || 800;
      const height = Math.max(rect.height, 400) || 400;
      
      // 실제 캔버스 크기 (고해상도 대응)
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      
      // 스케일 조정
      ctx.scale(dpr, dpr);
      
      console.log('[Canvas] 크기:', { width, height, dpr, rect });
    
    // 배경
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    
    // 여백 설정
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    
    // 데이터 범위 계산
    const ages = chartData.map(d => d.age);
    const minAge = Math.min(...ages);
    const maxAge = Math.max(...ages);
    
    // 나이가 모두 같은 경우 인덱스 기반으로 처리
    const isSameAge = minAge === maxAge;
    const xValues = isSameAge 
      ? chartData.map((_, index) => index) 
      : ages;
    const minX = isSameAge ? 0 : minAge;
    const maxX = isSameAge ? chartData.length - 1 : maxAge;
    
    // yAxisDomain이 있으면 사용, 없으면 계산
    let minValue, maxValue;
    if (yAxisDomain) {
      [minValue, maxValue] = yAxisDomain;
    } else {
      minValue = Infinity;
      maxValue = -Infinity;
      
      chartData.forEach(d => {
        if ((selectedEye === 'both' || selectedEye === 'od') && d.od !== null) {
          minValue = Math.min(minValue, d.od);
          maxValue = Math.max(maxValue, d.od);
        }
        if ((selectedEye === 'both' || selectedEye === 'os') && d.os !== null) {
          minValue = Math.min(minValue, d.os);
          maxValue = Math.max(maxValue, d.os);
        }
      });
    }
    
    // 좌표 변환 함수
    const xScale = (value: number, index?: number) => {
      if (isSameAge && index !== undefined) {
        return margin.left + (index / (chartData.length - 1 || 1)) * plotWidth;
      }
      return margin.left + ((value - minX) / (maxX - minX || 1)) * plotWidth;
    };
    
    const yScale = (value: number) => {
      if (yAxisType === 'se') {
        // SE는 Y축이 반전되어 있음 (위가 0, 아래가 -20)
        return margin.top + ((value - maxValue) / (minValue - maxValue)) * plotHeight;
      }
      // 일반적인 Y축 (아래가 작은 값)
      return margin.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
    };
    
    // 그리드 그리기
    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([3, 3]);
    
    // 수평 그리드
    for (let i = 0; i <= 5; i++) {
      const y = margin.top + (plotHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + plotWidth, y);
      ctx.stroke();
    }
    
    // 수직 그리드
    for (let i = 0; i <= 5; i++) {
      const x = margin.left + (plotWidth / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + plotHeight);
      ctx.stroke();
    }
    
    ctx.setLineDash([]);
    
    // 축 그리기
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1;
    
    // X축
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top + plotHeight);
    ctx.lineTo(margin.left + plotWidth, margin.top + plotHeight);
    ctx.stroke();
    
    // Y축
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + plotHeight);
    ctx.stroke();
    
    // X축 레이블
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    
    if (isSameAge) {
      // 나이가 같은 경우 검사 번호로 표시
      chartData.forEach((d, i) => {
        const x = xScale(d.age, i);
        ctx.fillText(`검사${i + 1}`, x, margin.top + plotHeight + 20);
      });
    } else {
      for (let i = 0; i <= 5; i++) {
        const age = minAge + ((maxAge - minAge) / 5) * i;
        const x = xScale(age);
        ctx.fillText(`${Math.round(age)}세`, x, margin.top + plotHeight + 20);
      }
    }
    
    // Y축 레이블
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = yAxisType === 'se' 
        ? maxValue + ((minValue - maxValue) / 5) * i  // SE: 0, -4, -8, -12, -16, -20
        : minValue + ((maxValue - minValue) / 5) * i;  // AL: 최소값부터 최대값까지
      const y = yScale(value);
      ctx.fillText(formatValue(value), margin.left - 10, y + 4);
    }
    
    // 위험선 그리기 (SE)
    if (yAxisType === 'se') {
      ctx.setLineDash([5, 5]);
      
      // 고위험선 (-6.0)
      const highRiskY = yScale(-6.0);
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(margin.left, highRiskY);
      ctx.lineTo(margin.left + plotWidth, highRiskY);
      ctx.stroke();
      
      // 중위험선 (-3.0)
      const medRiskY = yScale(-3.0);
      ctx.strokeStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(margin.left, medRiskY);
      ctx.lineTo(margin.left + plotWidth, medRiskY);
      ctx.stroke();
    }
    
    // 위험선 그리기 (AL)
    if (yAxisType === 'axial') {
      ctx.setLineDash([5, 5]);
      
      // 고위험선 (26mm)
      const highRiskY = yScale(26);
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(margin.left, highRiskY);
      ctx.lineTo(margin.left + plotWidth, highRiskY);
      ctx.stroke();
      
      // 중위험선 (24.5mm)
      const medRiskY = yScale(24.5);
      ctx.strokeStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(margin.left, medRiskY);
      ctx.lineTo(margin.left + plotWidth, medRiskY);
      ctx.stroke();
    }
    
    ctx.setLineDash([]);
    
    // 베지어 곡선으로 부드러운 라인 그리기
    const drawSmoothLine = (dataKey: 'od' | 'os', color: string) => {
      const validPoints = chartData
        .map((d, index) => ({ age: d.age, value: d[dataKey], index }))
        .filter(p => p.value !== null)
        .map(p => ({ x: xScale(p.age, p.index), y: yScale(p.value) }));
      
      console.log(`[Canvas] ${dataKey} validPoints:`, validPoints);
      console.log(`[Canvas] ${dataKey} 원본 데이터:`, chartData.map(d => ({ age: d.age, value: d[dataKey] })));
      console.log(`[Canvas] Y축 범위:`, { minValue, maxValue });
      
      if (validPoints.length === 0) {
        console.log(`[Canvas] ${dataKey} 데이터 없음`);
        return;
      }
      
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      if (validPoints.length === 1) {
        // 점이 하나만 있을 때
        const point = validPoints[0];
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(point.x + 0.1, point.y);
      } else {
        // 부드러운 곡선 그리기 (Catmull-Rom spline 근사)
        ctx.moveTo(validPoints[0].x, validPoints[0].y);
        
        for (let i = 0; i < validPoints.length - 1; i++) {
          const current = validPoints[i];
          const next = validPoints[i + 1];
          
          // 단순한 베지어 곡선으로 부드럽게
          const cpX = current.x + (next.x - current.x) * 0.5;
          const cpY = current.y;
          
          ctx.quadraticCurveTo(cpX, cpY, next.x, next.y);
        }
      }
      
      ctx.stroke();
      
      // 점 그리기
      chartData.forEach((d, index) => {
        const value = d[dataKey];
        if (value !== null) {
          const x = xScale(d.age, index);
          const y = yScale(value);
          
          // 점 그리기
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
          
          // 흰색 테두리
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
    };
    
    // OD 라인
    if (selectedEye === 'both' || selectedEye === 'od') {
      drawSmoothLine('od', '#3b82f6');
    }
    
    // OS 라인
    if (selectedEye === 'both' || selectedEye === 'os') {
      drawSmoothLine('os', '#f97316');
    }
    
    // 범례 (화면 버전과 동일한 위치 - 상단 좌측)
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    
    let legendX = margin.left + 40;
    const legendY = 25;
    
    if (selectedEye === 'both' || selectedEye === 'od') {
      // 선 그리기
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 20, legendY);
      ctx.stroke();
      
      // 텍스트
      ctx.fillStyle = '#374151';
      ctx.fillText('우안 (OD)', legendX + 25, legendY + 4);
      legendX += 100;
    }
    
    if (selectedEye === 'both' || selectedEye === 'os') {
      // 선 그리기
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 20, legendY);
      ctx.stroke();
      
      // 텍스트
      ctx.fillStyle = '#374151';
      ctx.fillText('좌안 (OS)', legendX + 25, legendY + 4);
    }
    }, 100); // 100ms 지연
    
    return () => clearTimeout(timer);
  }, [chartData, selectedEye, yAxisType, formatValue]);
  
  return (
    <canvas 
      ref={canvasRef}
      className="w-full h-[400px] print:h-[350px]"
      style={{ 
        maxWidth: '100%',
        printColorAdjust: 'exact',
        WebkitPrintColorAdjust: 'exact',
        colorRendering: 'optimizeQuality',
        imageRendering: 'auto'
      }}
    />
  );
}