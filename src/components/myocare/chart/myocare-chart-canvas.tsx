'use client';

import { useEffect, useRef } from 'react';

// 치료법 색상 상수
const TREATMENT_COLORS: Record<string, string> = {
  'none': 'rgba(250, 245, 240, 0.5)',
  'atropine_0.042': 'rgba(232, 245, 233, 0.5)',
  'atropine_0.05': 'rgba(227, 242, 253, 0.5)',
  'atropine_0.063': 'rgba(243, 229, 245, 0.5)',
  'atropine_0.125': 'rgba(252, 228, 236, 0.5)',
  'dream_lens': 'rgba(255, 243, 224, 0.5)',
  'myosight': 'rgba(224, 242, 241, 0.5)',
  'dims_glasses': 'rgba(255, 249, 196, 0.5)',
  'combined': 'rgba(241, 248, 233, 0.5)',
};

// 치료법 라벨
const TREATMENT_LABELS: Record<string, string> = {
  'none': '치료없음',
  'atropine_0.042': '아트로핀 0.042%',
  'atropine_0.05': '아트로핀 0.05%',
  'atropine_0.063': '아트로핀 0.063%',
  'atropine_0.125': '아트로핀 0.125%',
  'dream_lens': '드림렌즈',
  'myosight': '마이사이트',
  'dims_glasses': 'DIMS안경',
  'combined': '병행치료',
};

interface MyoCareChartCanvasProps {
  chartData: any[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  formatValue: (value: number) => string;
  yAxisDomain?: [number, number];
  treatmentAreas?: Array<{ x1: number; x2: number; treatment: string; }>;
}

export function MyoCareChartCanvas({ 
  chartData, 
  selectedEye, 
  yAxisType,
  formatValue,
  yAxisDomain,
  treatmentAreas = []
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
        // SE는 Y축이 반전되어 있음 (위가 양수 +2, 아래가 음수 -20)
        // maxValue(+2)가 위(margin.top), minValue(-20)가 아래(margin.top + plotHeight)
        return margin.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
      }
      // AL은 일반적인 Y축 (아래가 작은 값 20, 위가 큰 값 30)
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
    
    // 치료 영역 배경 그리기 (그리드 뒤, 데이터 앞)
    if (treatmentAreas && treatmentAreas.length > 0) {
      treatmentAreas.forEach(area => {
        if (area.treatment && area.treatment !== 'none') {
          const x1 = xScale(area.x1);
          const x2 = xScale(area.x2);
          const color = TREATMENT_COLORS[area.treatment] || 'rgba(200, 200, 200, 0.3)';
          
          ctx.fillStyle = color;
          ctx.fillRect(x1, margin.top, x2 - x1, plotHeight);
        }
      });
    }
    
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
      // SE의 경우: 위에서 아래로 +2, -2, -6, -10, -14, -18 (또는 범위에 맞게)
      // AL의 경우: 아래에서 위로 20, 22, 24, 26, 28, 30
      let value;
      if (yAxisType === 'se') {
        // SE는 위(maxValue)에서 아래(minValue)로 감소
        value = maxValue - ((maxValue - minValue) / 5) * i;
      } else {
        // AL은 아래(minValue)에서 위(maxValue)로 증가  
        value = minValue + ((maxValue - minValue) / 5) * i;
      }
      
      const y = yScale(value);
      // 직접 포맷팅 - 정수로 표시하거나 소수점 1자리까지만 표시
      const labelText = yAxisType === 'se' 
        ? `${value.toFixed(0)}D`  // SE: 정수로 표시 (예: -6D, -10D)
        : `${value.toFixed(1)}mm`; // AL: 소수점 1자리 (예: 24.5mm)
      ctx.fillText(labelText, margin.left - 10, y + 4);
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
    
    // 치료법 범례 그리기 (하단에 표시)
    if (treatmentAreas && treatmentAreas.length > 0) {
      // 고유한 치료법 추출
      const uniqueTreatments = Array.from(new Set(treatmentAreas.map(area => area.treatment)));
      
      if (uniqueTreatments.length > 0) {
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        
        // 하단 여백 공간에 치료법 범례 표시
        const treatmentLegendY = height - 15;
        let treatmentLegendX = margin.left;
        
        // "치료법:" 라벨
        ctx.fillStyle = '#6b7280';
        ctx.fillText('치료법:', treatmentLegendX, treatmentLegendY);
        treatmentLegendX += 45;
        
        uniqueTreatments.forEach((treatment, index) => {
          if (treatment && treatment !== 'none') {
            // 색상 박스
            ctx.fillStyle = TREATMENT_COLORS[treatment] || 'rgba(200, 200, 200, 0.5)';
            ctx.fillRect(treatmentLegendX, treatmentLegendY - 10, 15, 10);
            
            // 테두리
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(treatmentLegendX, treatmentLegendY - 10, 15, 10);
            
            // 라벨
            ctx.fillStyle = '#374151';
            ctx.fillText(TREATMENT_LABELS[treatment] || treatment, treatmentLegendX + 20, treatmentLegendY);
            
            // 다음 항목 위치 계산
            const labelWidth = ctx.measureText(TREATMENT_LABELS[treatment] || treatment).width;
            treatmentLegendX += 25 + labelWidth + 15;
            
            // 줄바꿈 처리 (화면 너비 초과 시)
            if (treatmentLegendX > width - margin.right - 100 && index < uniqueTreatments.length - 1) {
              treatmentLegendX = margin.left + 45;
              // 여기서는 단일 줄로만 표시
            }
          }
        });
      }
    }
    }, 100); // 100ms 지연
    
    return () => clearTimeout(timer);
  }, [chartData, selectedEye, yAxisType, yAxisDomain?.[0], yAxisDomain?.[1], treatmentAreas?.length]);
  
  return (
    <canvas 
      ref={canvasRef}
      className="w-full h-[400px] print:h-[250px]"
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