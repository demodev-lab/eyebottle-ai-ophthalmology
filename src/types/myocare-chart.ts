/**
 * MyoCare 차트 관련 타입 정의
 * 이 파일은 MyoCare 차트 컴포넌트들에서 사용되는 공통 타입을 정의합니다.
 */

import { RiskLevel, TreatmentMethod } from './database';

/**
 * Recharts CustomDot 컴포넌트의 props 타입
 */
export interface CustomDotProps {
  cx: number;
  cy: number;
  payload: ChartDataPoint;
  dataKey: 'od' | 'os';
  // Recharts에서 전달되는 추가 props들
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  r?: number;
  value?: number;
  index?: number;
}

/**
 * 차트 데이터 포인트 타입
 * SE 차트와 AL 차트 모두에서 사용
 */
export interface ChartDataPoint {
  date: string;
  age: number;
  od: number | null;
  os: number | null;
  odRisk: RiskLevel;
  osRisk: RiskLevel;
  treatment: string;
  new_prescription: boolean;
}

/**
 * 검사 데이터 편집 시 사용되는 타입
 * exam-history-table과 chart/page에서 공유
 */
export interface MyopiaEditingData {
  visit_date?: string;
  od_sphere?: string;
  od_cylinder?: string;
  od_axial_length?: string;
  os_sphere?: string;
  os_cylinder?: string;
  os_axial_length?: string;
  treatment_method?: TreatmentMethod;
  new_prescription?: boolean;
}

/**
 * 치료 구간 시각화를 위한 타입
 */
export interface TreatmentArea {
  x1: number;  // 시작 나이
  x2: number;  // 종료 나이
  fill: string;  // 배경 색상
  opacity: number;  // 투명도
  key: string;  // React key
  treatment: string;  // 치료 방법
  isCurrent?: boolean;  // 현재 진행 중인 치료인지
}

/**
 * MyoCare 차트 컴포넌트의 props
 */
export interface MyoCareChartProps {
  chartData: ChartDataPoint[];
  selectedEye: 'both' | 'od' | 'os';
  yAxisType: 'se' | 'axial';
  yAxisLabel: string;
  formatValue: (value: number) => string;
  yAxisDomain?: [number, number];
  margin?: {
    top: number;
    right: number;
    left: number;
    bottom: number;
  };
}

/**
 * 진행률 계산 결과 타입
 */
export interface ProgressionCalculationResult {
  se_od?: number;
  se_os?: number;
  al_od?: number;
  al_os?: number;
  riskLevel: RiskLevel;
  reliability?: 'high' | 'medium' | 'low';
}

/**
 * EMR 설정 변수 타입
 */
export type EMRTemplateVariable = 
  | '[치료방법]'
  | '[등가구면 굴절력]'
  | '[안축장]'
  | '[SE 진행속도]'
  | '[AL 진행속도]'
  | '[안경처방]'
  | '[사용자 경과 문구]';

/**
 * 인쇄 관련 설정 타입
 */
export interface PrintSettings {
  printDate?: string;
  includeChart?: boolean;
  includeTable?: boolean;
  paperSize?: 'A4' | 'Letter';
}