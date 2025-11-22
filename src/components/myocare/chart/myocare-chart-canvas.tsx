// MyoCare 차트 캔버스 - 근시 진행 데이터를 시각화하는 차트 렌더링 컴포넌트

'use client';

import { useEffect, useRef } from 'react';
import { TREATMENT_COLORS, MYOCARE_CHART_CONSTANTS } from '@/constants';
import { TREATMENT_METHOD_LABELS } from '@/types/database';
import { getProgressionColorHex } from '@/lib/myocare/risk-assessment';
import type { Tables } from '@/types/supabase';
import type { ChartDataPoint as BaseChartDataPoint } from '@/types/myocare-chart';

/** 위험도 레벨 타입 */
type RiskLevel = 'high' | 'medium' | 'low' | 'normal';

/** 위험도 정보 타입 */
interface RiskInfo {
  level: RiskLevel;
  score?: number;
  threshold?: number;
}

/** 차트 데이터 포인트 타입 (Canvas용 확장) */
interface ChartDataPoint extends Omit<BaseChartDataPoint, 'odRisk' | 'osRisk'> {
  odRisk?: RiskInfo | RiskLevel;
  osRisk?: RiskInfo | RiskLevel;
  al_progression_od?: number;
  al_progression_os?: number;
  se_progression_od?: number;
  se_progression_os?: number;
  isFirstVisit?: boolean;
}

/** 치료 영역 타입 */
interface TreatmentArea {
  x1: number;
  x2: number;
  treatment?: string;
  fill?: string;
  opacity?: number;
  key?: string;
  isCurrent?: boolean;
  startIndex?: number;
  endIndex?: number;
}

/** 방문 기록 타입 */
interface Visit {
  id: string;
  exam_date: string;
}

/** MyoCare 차트 캔버스 컴포넌트 Props */
interface MyoCareChartCanvasProps {
  chartData: (Omit<BaseChartDataPoint, 'odRisk' | 'osRisk'> & {
    odRisk?: RiskInfo | RiskLevel;
    osRisk?: RiskInfo | RiskLevel;
    al_progression_od?: number;
    al_progression_os?: number;
    se_progression_od?: number;
    se_progression_os?: number;
    isFirstVisit?: boolean;
  })[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  formatValue?: (value: number) => string;
  yAxisDomain?: [number, number];
  treatmentAreas?: TreatmentArea[];
  visits?: Visit[];
  includeTable?: boolean;
  thresholdSettings?: Tables<'myopia_threshold_settings'>;
}

/**
 * MyoCare 차트 캔버스 컴포넌트
 * @param chartData - 차트에 표시할 데이터 포인트 배열
 * @param selectedEye - 표시할 눈 선택 (both/od/os)
 * @param yAxisType - Y축 타입 (se/axial)
 * @param formatValue - 값 포맷팅 함수
 * @param yAxisDomain - Y축 도메인 범위
 * @param treatmentAreas - 치료 영역 배열
 * @param visits - 방문 기록 배열
 * @param includeTable - 테이블 포함 여부
 * @param thresholdSettings - 임계값 설정
 * @returns 캔버스 기반 차트 렌더링
 */
export function MyoCareChartCanvas({ 
  chartData, 
  selectedEye, 
  yAxisType,
  formatValue: _formatValue,
  yAxisDomain,
  treatmentAreas = [],
  thresholdSettings
}: MyoCareChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (!canvasRef.current || chartData.length === 0) return;
    
    // 차트 렌더링 시작
    
    // 타이밍 문제 해결을 위한 지연
    const timer = setTimeout(() => {
      if (!canvasRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // 캔버스 크기 설정 - 고해상도 디스플레이 대응
      const rect = canvas.getBoundingClientRect();
      // 인쇄 시 고해상도 품질 보장
      const dpr = window.devicePixelRatio || 1;
      
      // CSS 크기 (최소값 보장)
      const width = Math.max(rect.width, 800) || 800;
      const height = Math.max(rect.height, 400) || 400;
      
      // 실제 캔버스 크기 (고해상도 대응)
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      
      // 스케일 조정 - 인쇄 시에도 선명한 렌더링 보장
      ctx.scale(dpr, dpr);
      
      // 캔버스 크기 설정 완료
    
    // 1. Canvas 완전 초기화 - 이전 렌더링 완전히 제거
    ctx.clearRect(0, 0, width * dpr, height * dpr);
    
    // 2. 전체 렌더링 상태 격리 시작
    ctx.save();
    
    // 3. 배경 - 인쇄 시 명확한 흰색 배경
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    
    // 여백 설정
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    
    // 데이터 범위 계산 (나이 표시용)
    const ages = chartData.map(d => d.age);
    const _minAge = Math.min(...ages);
    const _maxAge = Math.max(...ages);
    
    // X축 범위 설정 (항상 균등 분포)
    const _minX = 0;
    const _maxX = Math.max(chartData.length - 1, 1);
    
    // yAxisDomain이 있으면 사용, 없으면 계산
    let minValue: number, maxValue: number;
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
    
    /**
     * X축 스케일 함수 - 인덱스를 X좌표로 변환
     * @param index - 데이터 포인트 인덱스
     * @returns X축 픽셀 좌표
     */
    const xScale = (index: number) => {
      const totalPoints = chartData.length;
      if (totalPoints === 1) {
        return margin.left + plotWidth / 2; // 한 점일 때 중앙에
      }
      // 균등하게 분포
      const spacing = plotWidth / (totalPoints - 1);
      return margin.left + (index * spacing);
    };
    
    /**
     * Y축 스케일 함수 - 값을 Y좌표로 변환
     * @param value - 데이터 값
     * @returns Y축 픽셀 좌표
     */
    const yScale = (value: number) => {
      if (yAxisType === 'se') {
        // SE는 Y축 반전: 고도 근시(음수)가 위, 정상(양수)이 아래
        // minValue(-20)가 위(margin.top), maxValue(+2)가 아래(margin.top + plotHeight)
        return margin.top + ((value - minValue) / (maxValue - minValue)) * plotHeight;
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
    
    // 근시 기준선 그리기 (그리드 다음, 데이터 전)
    let referenceLineCount = 0; // 디버깅용 카운터
    
    /**
     * 기준선 그리기 함수
     * @param value - 기준선 Y축 값
     * @param label - 기준선 라벨
     * @param color - 기준선 색상
     */
    const drawReferenceLine = (value: number, label: string, color: string) => {
      const y = yScale(value);
      
      // Y축 범위 내에 있을 때만 그리기
      if (y >= margin.top && y <= margin.top + plotHeight) {
        // 디버깅 로그
        referenceLineCount++;
        console.log(`[Reference Line ${referenceLineCount}] Drawing:`, {
          label,
          value,
          y,
          color,
          timestamp: Date.now()
        });
        
        ctx.save();
        
        // 기준선 영역만 정확히 클리어
        // 배경색으로 덮어쓰기 (더 안전한 방법)
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'white';
        ctx.fillRect(margin.left, y - 2, plotWidth, 4);
        
        // 그리드 복원 (기준선이 그리드를 지우는 것 방지)
        ctx.strokeStyle = '#e0e7ff';
        ctx.lineWidth = 0.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(margin.left, y);
        ctx.lineTo(margin.left + plotWidth, y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;  // 1.5 -> 2로 증가
        ctx.setLineDash([8, 4]); // 점선 패턴 조정
        ctx.globalAlpha = 0.8;  // 0.6 -> 0.8로 증가
        
        // 선 그리기
        ctx.beginPath();
        ctx.moveTo(margin.left, y);
        ctx.lineTo(margin.left + plotWidth, y);
        ctx.stroke();
        
        // 라벨 텍스트
        ctx.globalAlpha = 1.0;  // 텍스트는 완전 불투명
        ctx.fillStyle = color;
        ctx.font = 'bold 11px sans-serif';  // bold 추가
        ctx.textAlign = 'right';
        ctx.fillText(label, margin.left + plotWidth - 5, y - 5);
        
        ctx.restore();
      }
    };
    
    // 기준선 그리기
    if (yAxisType === 'se') {
      // SE 기준선 (음수값)
      drawReferenceLine(
        MYOCARE_CHART_CONSTANTS.MYOPIA_REFERENCE_LINES.SE_HIGH_MYOPIA, 
        '고도근시 (SE ≤ -6D)', 
        '#ff6b35' // 더 진한 주황색
      );
      drawReferenceLine(
        MYOCARE_CHART_CONSTANTS.MYOPIA_REFERENCE_LINES.SE_EXTREME_MYOPIA, 
        '초고도근시 (SE ≤ -10D)', 
        '#dc2626' // 더 진한 빨간색
      );
    } else {
      // AL 기준선 (양수값)
      drawReferenceLine(
        MYOCARE_CHART_CONSTANTS.MYOPIA_REFERENCE_LINES.AL_HIGH_MYOPIA, 
        '고도근시 (AL ≥ 25.5mm)', 
        '#ff6b35' // 더 진한 주황색
      );
      drawReferenceLine(
        MYOCARE_CHART_CONSTANTS.MYOPIA_REFERENCE_LINES.AL_EXTREME_MYOPIA, 
        '초고도근시 (AL ≥ 27.5mm)', 
        '#dc2626' // 더 진한 빨간색
      );
    }
    
    // 치료 영역 배경 그리기 (그리드 뒤, 데이터 앞)
    if (treatmentAreas && treatmentAreas.length > 0) {
      console.log('[Canvas] 치료 영역 그리기:', {
        areas: treatmentAreas.length,
        chartDataLength: chartData.length
      });
      
      console.log('[Treatment Areas Debug]', {
        totalAreas: treatmentAreas.length,
        chartDataLength: chartData.length,
        areas: treatmentAreas.map(a => ({
          treatment: a.treatment,
          x1: a.x1,
          x2: a.x2,
          startIndex: a.startIndex,
          endIndex: a.endIndex,
          isCurrent: a.isCurrent,
          fill: a.fill
        }))
      });
      
      treatmentAreas.forEach((area, areaIdx) => {
        if (area.treatment && area.treatment !== 'none') {
          let x1, x2;
          
          if (area.startIndex !== undefined && area.endIndex !== undefined) {
            // 균등 분포 모드에서 인덱스 기반 처리
            const startIndex = area.startIndex;
            const endIndex = area.endIndex;
            
            // 인덱스가 유효한지 확인
            if (startIndex < chartData.length) {
              x1 = xScale(startIndex);
              
              // 마지막 구간인 경우 (isCurrent) 현재까지 그리기
              if (area.isCurrent || endIndex >= chartData.length) {
                x2 = margin.left + plotWidth; // 차트 끝까지
              } else if (endIndex < chartData.length) {
                x2 = xScale(endIndex);
              } else {
                // endIndex가 범위를 벗어난 경우 차트 끝까지
                x2 = margin.left + plotWidth;
              }
            } else {
              // 유효하지 않은 인덱스
              console.log(`[Canvas] 무효한 인덱스 - area ${areaIdx}:`, {
                startIndex,
                endIndex,
                chartDataLength: chartData.length
              });
              return;
            }
          } else {
            // 균등 분포 모드이지만 인덱스 정보가 없는 경우 (하위 호환성)
            // 나이값으로 가장 가까운 인덱스 찾기
            let startIndex = 0;
            let endIndex = chartData.length - 1;
            
            for (let i = 0; i < chartData.length; i++) {
              if (chartData[i].age >= area.x1 - 0.1) {
                startIndex = i;
                break;
              }
            }
            
            for (let i = chartData.length - 1; i >= 0; i--) {
              if (chartData[i].age <= area.x2 + 0.1) {
                endIndex = i;
                break;
              }
            }
            
            if (startIndex <= endIndex) {
              x1 = xScale(startIndex);
              x2 = area.isCurrent ? margin.left + plotWidth : xScale(endIndex);
            } else {
              return;
            }
          }
          
          // 색상 처리 - 이미 fill 속성에 표준화된 RGBA가 있음
          const color = area.fill || 'rgba(240, 240, 240, 0.3)';
          
          console.log(`[Canvas] 치료 배경 ${areaIdx}:`, {
            treatment: area.treatment,
            color: color,
            x1: x1,
            x2: x2,
            startIndex: area.startIndex,
            endIndex: area.endIndex,
            isCurrent: area.isCurrent
          });
          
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
    // X축 레이블 (나이만 표시)
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    
    // 각 데이터 포인트의 나이 표시
    chartData.forEach((d, i) => {
      const x = xScale(i);
      ctx.fillText(`${d.age.toFixed(1)}세`, x, margin.top + plotHeight + 20);
    });
    
    // Y축 레이블
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      // SE의 경우: 위에서 아래로 -20, -14, -8, -2, +4, +10 (또는 범위에 맞게)
      // AL의 경우: 위에서 아래로 30, 28, 26, 24, 22, 20
      let value: number;
      if (yAxisType === 'se') {
        // SE는 위(minValue=-20)에서 아래(maxValue=+2)로 증가
        value = minValue + ((maxValue - minValue) / 5) * i;
      } else {
        // AL은 위(maxValue)에서 아래(minValue)로 감소
        value = maxValue - ((maxValue - minValue) / 5) * i;
      }
      
      const y = yScale(value);
      // Y축 레이블 수정: 실제 값 표시
      const labelText = yAxisType === 'se' 
        ? `${value.toFixed(1)}D`  // SE: 실제 값 표시 (예: -2.0D, -6.0D)
        : `${value.toFixed(1)}mm`; // AL: 소수점 1자리 (예: 24.5mm)
      ctx.fillText(labelText, margin.left - 10, y + 4);
    }
    
    // 위험선 제거 - 기준선(Reference Lines)만 사용
    
    ctx.setLineDash([]);
    
    // 진행 속도 계산 함수 (AL과 SE 모두 지원)
    const _calculateProgression = (dataPoints: typeof chartData, currentIndex: number, eye: 'od' | 'os') => {
      // 첫 번째 점은 비교 불가 - 정상으로 처리
      if (currentIndex < 1) return null;
      
      const current = dataPoints[currentIndex];
      const previous = dataPoints[currentIndex - 1];
      
      const currentValue = current[eye];
      const previousValue = previous[eye];
      
      if (currentValue === null || previousValue === null) return null;
      
      // 시간 차이 계산 (년 단위)
      const timeDiff = current.age - previous.age;
      if (timeDiff <= 0) return null;
      
      // 진행 속도 계산 (AL: mm/year, SE: D/year)
      const progression = (currentValue - previousValue) / timeDiff;
      
      // AL은 증가가 위험, SE는 감소(음수 진행)가 위험
      if (yAxisType === 'axial') {
        return progression; // AL 진행속도 그대로 반환
      } else {
        return Math.abs(progression); // SE는 절대값으로 반환
      }
    };
    

    // 다이아몬드 마커 그리기 함수
    const _drawDiamond = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size, y);
      ctx.closePath();
    };

    /**
     * 부드러운 라인 그리기 함수
     * @param dataKey - 그릴 눈 데이터 키 (od/os)
     * @param color - 라인 색상
     */
    const drawSmoothLine = (dataKey: 'od' | 'os', color: string) => {
      const validPoints = chartData
        .map((d, index) => ({ age: d.age, value: d[dataKey], index, risk: dataKey === 'od' ? d.odRisk : d.osRisk, prescription: d.new_prescription }))
        .filter(p => p.value !== null)
        .map(p => ({ 
          x: xScale(p.index), 
          y: yScale(p.value as number),
          risk: p.risk,
          prescription: p.prescription
        }));
      
      if (validPoints.length === 0) {
        return;
      }
      
      // 라인 그리기
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      if (validPoints.length === 1) {
        const point = validPoints[0];
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(point.x + 0.1, point.y);
      } else {
        ctx.moveTo(validPoints[0].x, validPoints[0].y);
        
        for (let i = 0; i < validPoints.length - 1; i++) {
          const current = validPoints[i];
          const next = validPoints[i + 1];
          
          const cpX = current.x + (next.x - current.x) * 0.5;
          const cpY = current.y;
          
          ctx.quadraticCurveTo(cpX, cpY, next.x, next.y);
        }
      }
      
      ctx.stroke();
      
      // 위험도별 색상과 처방 마커로 점 그리기
      chartData.forEach((d, index) => {
        const value = d[dataKey];
        if (value !== null) {
          const x = xScale(index);
          const y = yScale(value);
          
          // 전달받은 진행률 사용
          let progression;
          if (yAxisType === 'axial') {
            progression = dataKey === 'od' ? d.al_progression_od : d.al_progression_os;
          } else {
            progression = dataKey === 'od' ? d.se_progression_od : d.se_progression_os;
          }
          
          // 첫 번째 점은 isFirstVisit 플래그로 판별, 나머지는 중앙화된 로직 사용
          const pointColor = d.isFirstVisit 
            ? '#22c55e' 
            : getProgressionColorHex(
                progression,
                yAxisType === 'axial' ? 'AL' : 'SE',
                thresholdSettings
              );
          
          console.log(`[Canvas] 점 ${index} - ${dataKey}:`, {
            index,
            isFirstVisit: d.isFirstVisit,
            progression: progression?.toFixed(2),
            color: pointColor,
            value: value.toFixed(2)
          });
          
          ctx.fillStyle = pointColor;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          
          // 원형 마커 그리기 (기본)
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          
          // 안경처방 여부에 따라 안경 아이콘 추가
          if (d.new_prescription) {
            // 안경 아이콘 그리기 (점 위에)
            ctx.save();
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = '#4b5563'; // gray-600
            ctx.fillText('👓', x, y - 8); // 안경 이모지
            ctx.restore();
          }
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
    
    // 범례 그리기
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    
    let legendX = margin.left + 40;
    const legendY = 25;
    
    // 눈 구분 범례
    if (selectedEye === 'both' || selectedEye === 'od') {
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
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 20, legendY);
      ctx.stroke();
      
      ctx.fillStyle = '#374151';
      ctx.fillText('좌안 (OS)', legendX + 25, legendY + 4);
      legendX += 100;
    }
    
    // 안경처방 범례 (위험도 범례는 상단 ProgressionStatusCard에 표시되므로 제거)
    legendX += 20;
    ctx.fillStyle = '#4b5563'; // gray-600
    ctx.font = '14px sans-serif';
    ctx.fillText('👓', legendX, legendY + 2); // 안경 이모지
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText('안경처방', legendX + 18, legendY + 4);
    legendX += 80;
    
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
            const treatmentLabel = TREATMENT_METHOD_LABELS[treatment as keyof typeof TREATMENT_METHOD_LABELS] || treatment;
            ctx.fillText(treatmentLabel, treatmentLegendX + 20, treatmentLegendY);
            
            // 다음 항목 위치 계산
            const labelWidth = ctx.measureText(treatmentLabel).width;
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
    
    // 렌더링 상태 복원 (save와 짝 맞추기)
    ctx.restore();
    
    console.log('[Canvas Rendering Complete]', {
      referenceLineCount,
      chartDataLength: chartData.length,
      timestamp: Date.now()
    });
    
    }, 100); // 100ms 지연
    
    return () => clearTimeout(timer);
  }, [chartData, selectedEye, yAxisType, yAxisDomain, treatmentAreas, thresholdSettings]);
  
  return (
    <canvas 
      ref={canvasRef}
      className="w-full h-[400px] print:h-[180px]"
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