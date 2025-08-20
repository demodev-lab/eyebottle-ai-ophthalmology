'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
// 새로운 커스텀 훅 import
import { 
  usePatientData, 
  useMyopiaRecords, 
  useThresholdSettings, 
  useEMRTemplate 
} from '@/hooks/myocare';
// 새로운 유틸리티 함수 import
import { generateEMRText, copyEMRToClipboard } from '@/lib/myocare/emr-generator';
import { TREATMENT_METHOD_LABELS, RiskLevel, TreatmentMethod } from '@/types/database';
import type { Tables } from '@/types/supabase';
import { useAuth } from '@clerk/nextjs';
import { 
  calculateAge, 
  calculateProgressionRateSupabase, 
  calculateSE
} from '@/lib/calculations';
import {
  assessRiskBySE,
  assessRiskByAxialLength
} from '@/lib/myocare/risk-assessment';
import { ArrowLeft, Printer, FileText, Plus, Glasses } from 'lucide-react';
import { toast } from 'sonner';
// PDF 관련 import는 동적으로 로드하여 번들 크기 최적화
import { PrintFooter } from '@/components/print';
import { MYOCARE_CHART_CONSTANTS } from '@/constants';
// 인쇄 스타일은 globals.css에서 제공
import { PRINT_CONSTANTS } from '@/constants';
import { TreatmentArea } from '@/types/chart-props';
import { ProgressionStatusCard } from '@/components/myocare/chart/progression-status-card';
import { ExamHistoryTable } from '@/components/myocare/chart/exam-history-table';
// Recharts는 동적 import로 로드하여 번들 크기 최적화
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// 컴포넌트들을 동적으로 로드
const MyoCareChart = dynamic(() => 
  import('@/components/myocare/chart/myocare-chart').then(mod => ({ default: mod.MyoCareChart })), 
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">차트 로딩 중...</p>
        </div>
      </div>
    )
  }
);



// CustomDot 컴포넌트는 MyoCareChart 컴포넌트로 이동됨


type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

export default function PatientChartPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const { isSignedIn, isLoaded } = useAuth();
  
  // 새로운 커스텀 훅 사용
  const { patient, loading: patientLoading, error: patientError } = usePatientData(patientId);
  const { visits, loading: visitsLoading, refreshVisits, handleSave, handleDelete } = useMyopiaRecords(patientId);
  const { thresholdSettings, treatmentColors, loading: settingsLoading } = useThresholdSettings();
  const { emrSettings, copyButtonText, setCopyButtonText } = useEMRTemplate();
  
  // UI 상태
  const [selectedEye, setSelectedEye] = useState<'both' | 'od' | 'os'>('both');
  
  // 전체 로딩 상태 계산
  const loading = patientLoading || visitsLoading || settingsLoading;

  // 에러 처리
  useEffect(() => {
    if (patientError) {
      console.error('[MyoCare Chart] 환자 데이터 로드 실패:', patientError);
      toast.error('환자 정보를 불러오는데 실패했습니다.');
      // 3초 후 환자 목록으로 이동
      setTimeout(() => {
        router.push('/myocare/patients');
      }, 3000);
    }
  }, [patientError, router]);


  // EMR 복사 핸들러
  const handleCopyEMR = useCallback(async () => {
    if (!patient || !visits || visits.length === 0 || !emrSettings) {
      toast.error('EMR 텍스트를 생성할 수 없습니다.');
      return;
    }
    
    const emrText = generateEMRText({
      patient,
      visits,
      emrSettings,
      thresholdSettings
    });
    
    const success = await copyEMRToClipboard(emrText);
    if (success) {
      setCopyButtonText('복사 완료!');
      toast.success('EMR이 클립보드에 복사되었습니다.');
      setTimeout(() => setCopyButtonText('EMR 복사'), 2000);
    } else {
      toast.error('EMR 복사에 실패했습니다.');
    }
  }, [patient, visits, emrSettings, thresholdSettings, setCopyButtonText]);

  // SVG 렌더링 완료 감지 함수
  const waitForSVGRender = (): Promise<void> => {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = MYOCARE_CHART_CONSTANTS.SVG_RENDER_MAX_ATTEMPTS; // 최대 3초 대기
      
      const checkSVG = () => {
        attempts++;
        
        // Recharts SVG 요소들 확인
        const svgElements = document.querySelectorAll('.recharts-wrapper svg');
        const hasValidSVGs = svgElements.length >= 2; // SE 그래프 + AL 그래프
        
        if (hasValidSVGs) {
          // 각 SVG에 실제 경로 요소가 있는지 확인
          const allHavePaths = Array.from(svgElements).every(svg => {
            const paths = svg.querySelectorAll('path, line, circle');
            return paths.length > 0;
          });
          
          if (allHavePaths) {
            console.log('[MyoCare Chart] SVG 렌더링 완료 확인');
            resolve();
            return;
          }
        }
        
        if (attempts >= maxAttempts) {
          console.warn('[MyoCare Chart] SVG 렌더링 대기 시간 초과, 강제 진행');
          resolve();
          return;
        }
        
        setTimeout(checkSVG, MYOCARE_CHART_CONSTANTS.SVG_RENDER_CHECK_INTERVAL);
      };
      
      checkSVG();
    });
  };

  const handlePrint = async () => {
    console.log('[MyoCare Chart] 인쇄 준비 시작');
    
    // 인쇄용 날짜 설정
    const printDate = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    // Footer에 날짜 설정
    const printDateElement = document.getElementById('print-date');
    if (printDateElement) {
      printDateElement.textContent = `인쇄일: ${printDate}`;
    }
    
    const mainElement = document.querySelector('.max-w-7xl');
    if (mainElement) {
      mainElement.setAttribute('data-print-date', printDate);
      // 인쇄 전용 클래스 추가
      mainElement.classList.add('printing');
    }
    
    try {
      // SVG 렌더링 완료까지 대기
      await waitForSVGRender();
      
      // 추가 안전 여유 시간
      await new Promise(resolve => setTimeout(resolve, MYOCARE_CHART_CONSTANTS.SVG_RENDER_SAFETY_DELAY));
      
      console.log('[MyoCare Chart] 인쇄 시작');
      window.print();
      
    } catch (error) {
      console.error('[MyoCare Chart] 인쇄 중 오류:', error);
    } finally {
      // 인쇄 후 클래스 제거
      setTimeout(() => {
        if (mainElement) {
          mainElement.classList.remove('printing');
        }
      }, PRINT_CONSTANTS.DELAY_AFTER_PRINT);
    }
  };

  // (unused) EMR 텍스트 미리보기 함수는 제거되었습니다.

  // PDF 생성 함수 - 동적 import로 번들 크기 최적화
  const handlePDF = async () => {
    try {
      console.log('[MyoCare Chart] PDF 생성 시작');
      
      if (!patient) {
        toast.error('환자 정보를 불러올 수 없습니다.');
        alert('환자 정보를 불러올 수 없습니다.');
        return;
      }
      
      // PDF 라이브러리와 컴포넌트를 동적으로 로드
      const [{ pdf }, { MyoCarePDF }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/components/myocare/common/myocare-pdf')
      ]);
      
      // 현재 치료 방법 찾기
      const currentTreatment = visits[0]?.myopia_treatments?.[0]?.treatment_method;
      
      // 최신 검사 데이터 추출
      const latestVisit = visits[0];
      const latestOdData = latestVisit?.myopia_exams?.find(e => e.eye_type === 'od');
      const latestOsData = latestVisit?.myopia_exams?.find(e => e.eye_type === 'os');
      
      // 차트 요약 데이터 생성
      const chartSummary = {
        latestSE: {
          od: latestOdData ? calculateSE(latestOdData.sphere ?? 0, latestOdData.cylinder ?? 0) : null,
          os: latestOsData ? calculateSE(latestOsData.sphere ?? 0, latestOsData.cylinder ?? 0) : null,
        },
        latestAL: {
          od: latestOdData?.axial_length || null,
          os: latestOsData?.axial_length || null,
        },
        totalVisits: visits.length,
        dateRange: visits.length > 0 ? {
          first: visits[visits.length - 1]?.exam_date,
          latest: visits[0]?.exam_date
        } : null,
        riskAssessment: {
          seOdRisk: latestOdData ? assessRiskBySE(calculateSE(latestOdData.sphere ?? 0, latestOdData.cylinder ?? 0)) : RiskLevel.NORMAL,
          seOsRisk: latestOsData ? assessRiskBySE(calculateSE(latestOsData.sphere ?? 0, latestOsData.cylinder ?? 0)) : RiskLevel.NORMAL,
          alOdRisk: latestOdData?.axial_length ? assessRiskByAxialLength(latestOdData.axial_length) : RiskLevel.NORMAL,
          alOsRisk: latestOsData?.axial_length ? assessRiskByAxialLength(latestOsData.axial_length) : RiskLevel.NORMAL,
        }
      };
      
      // PDF 문서 생성
      const doc = (
        <MyoCarePDF 
          patient={{...patient, patient_number: patient?.chart_number || ''} as any}
          visits={visits}
          progression={progression || undefined}
          treatmentMethod={currentTreatment}
          chartSummary={chartSummary}
        />
      );
      
      // PDF blob 생성
      const blob = await pdf(doc).toBlob();
      
      // 다운로드 링크 생성
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `근시진행관리_${patient.patient_name}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      console.log('[MyoCare Chart] PDF 다운로드 완료');
      toast.success('PDF 파일이 다운로드되었습니다.');
    } catch (error) {
      console.error('[MyoCare Chart] PDF 생성 중 오류:', error);
      toast.error('PDF 생성 중 오류가 발생했습니다.');
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };


  // hex 색상을 rgba로 변환하는 헬퍼 함수
  const hexToRgba = (hex: string, opacity: number): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? 
      `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${opacity})` : 
      hex;
  };

  // 치료 구간 계산 - useMemo로 최적화
  const treatmentAreas = useMemo((): TreatmentArea[] => {
    const areas: TreatmentArea[] = [];
    if (visits.length < 1 || !patient) return areas;
    
    console.log('[MyoCare Chart] 치료 구간 계산 시작:', {
      visitsCount: visits.length,
      patient: patient.patient_name,
      patientTreatment: (patient as any).treatment_method || 'none',
      treatments: visits.map(v => ({ 
        date: v.exam_date, 
        method: v.myopia_treatments[0]?.treatment_method,
        hasMethod: !!v.myopia_treatments[0]?.treatment_method 
      }))
    });

    for (let i = 0; i < visits.length - 1; i++) {
      const currentVisit = visits[i];
      const nextVisit = visits[i + 1];
      const currentTreatment = currentVisit.myopia_treatments[0];
      
      // 치료방법이 없으면 환자의 기본 치료방법 사용
      const treatmentMethod = currentTreatment?.treatment_method || (patient as any).treatment_method || 'none';
      
      if (treatmentMethod) {
        const startAge = calculateAge(patient.birth_date, currentVisit.exam_date);
        const endAge = calculateAge(patient.birth_date, nextVisit.exam_date);
        
        // 임계값 설정에서 치료 색상 가져오기 (Supabase에는 treatmentColors가 없으므로 기본값 사용)
        const treatmentColor = treatmentColors[treatmentMethod as string] || treatmentColors[treatmentMethod as TreatmentMethod];
        const fillColor = treatmentColor ? hexToRgba(treatmentColor, MYOCARE_CHART_CONSTANTS.TREATMENT_AREA_OPACITY) : 'rgba(240, 240, 240, 0.15)';
        
        areas.push({
          x1: startAge,
          x2: endAge,
          fill: fillColor,
          opacity: 1,
          key: `area-${i}`,
          treatment: treatmentMethod,
        });
      }
    }

    // 마지막 치료 구간 (마지막 검사부터 현재까지) - 현재 치료 중
    const lastVisit = visits[visits.length - 1];
    const lastTreatment = lastVisit.myopia_treatments[0];
    const lastTreatmentMethod = lastTreatment?.treatment_method || (patient as any).treatment_method || 'none';
    
    if (lastTreatmentMethod) {
      const startAge = calculateAge(patient.birth_date, lastVisit.exam_date);
      const currentAge = calculateAge(patient.birth_date);
      
      const treatmentColor = treatmentColors[lastTreatmentMethod as string] || treatmentColors[lastTreatmentMethod as TreatmentMethod];
      const fillColor = treatmentColor 
        ? hexToRgba(treatmentColor, MYOCARE_CHART_CONSTANTS.CURRENT_TREATMENT_OPACITY) // 현재 치료 중이므로 약간 더 진하게
        : 'rgba(240, 240, 240, 0.25)'; // 기본 색상
      
      areas.push({
        x1: startAge,
        x2: currentAge,
        fill: fillColor,
        opacity: 1,
        key: `area-last`,
        treatment: lastTreatmentMethod,
        isCurrent: true, // 현재 치료 중 표시
      });
    }

    console.log('[MyoCare Chart] 치료 구간 계산 완료:', {
      areasCount: areas.length,
      areas: areas.map(a => ({
        x1: a.x1.toFixed(1),
        x2: a.x2.toFixed(1),
        treatment: a.treatment,
        isCurrent: a.isCurrent,
        fill: a.fill
      }))
    });
    
    return areas;
  }, [visits, patient, treatmentColors]);


  // 두 검사 간의 진행 속도 계산 (차트용 간단 버전)
  const calculateProgressionBetweenVisits = (prevVisit: MyopiaRecordWithData, currentVisit: MyopiaRecordWithData) => {
    const prevDate = new Date(prevVisit.exam_date);
    const currentDate = new Date(currentVisit.exam_date);
    const yearsDiff = (currentDate.getTime() - prevDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
    
    if (yearsDiff === 0) return { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
    
    const prevOdData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const currentOdData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const prevOsData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    const currentOsData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    
    const prevOdSE = calculateSE(prevOdData?.sphere ?? 0, prevOdData?.cylinder ?? 0);
    const currentOdSE = calculateSE(currentOdData?.sphere ?? 0, currentOdData?.cylinder ?? 0);
    const prevOsSE = calculateSE(prevOsData?.sphere ?? 0, prevOsData?.cylinder ?? 0);
    const currentOsSE = calculateSE(currentOsData?.sphere ?? 0, currentOsData?.cylinder ?? 0);
    
    const se_od = (prevOdSE !== undefined && currentOdSE !== undefined) 
      ? (currentOdSE - prevOdSE) / yearsDiff : undefined;
    const se_os = (prevOsSE !== undefined && currentOsSE !== undefined)
      ? (currentOsSE - prevOsSE) / yearsDiff : undefined;
    const al_od = (prevOdData?.axial_length !== undefined && prevOdData?.axial_length !== null && 
                   currentOdData?.axial_length !== undefined && currentOdData?.axial_length !== null)
      ? (currentOdData.axial_length - prevOdData.axial_length) / yearsDiff : undefined;
    const al_os = (prevOsData?.axial_length !== undefined && prevOsData?.axial_length !== null && 
                   currentOsData?.axial_length !== undefined && currentOsData?.axial_length !== null)
      ? (currentOsData.axial_length - prevOsData.axial_length) / yearsDiff : undefined;
    
    return { se_od, se_os, al_od, al_os };
  };

  // 진행 속도에 따른 위험도 판단 - useCallback으로 최적화
  const getProgressionRiskLevel = useCallback((seProgression?: number, alProgression?: number) => {
    if (!thresholdSettings) return RiskLevel.NORMAL;
    
    let riskLevel = RiskLevel.NORMAL;
    
    if (seProgression !== undefined && thresholdSettings) {
      const absSeProgression = Math.abs(seProgression);
      if (thresholdSettings.se_red_threshold !== null && absSeProgression >= thresholdSettings.se_red_threshold) {
        riskLevel = RiskLevel.RED;
      } else if (thresholdSettings.se_yellow_threshold !== null && absSeProgression >= thresholdSettings.se_yellow_threshold) {
        riskLevel = RiskLevel.YELLOW;
      }
    }
    
    if (alProgression !== undefined && thresholdSettings) {
      const absAlProgression = Math.abs(alProgression);
      if (thresholdSettings.al_red_threshold !== null && absAlProgression >= thresholdSettings.al_red_threshold && riskLevel !== RiskLevel.RED) {
        riskLevel = RiskLevel.RED;
      } else if (thresholdSettings.al_yellow_threshold !== null && absAlProgression >= thresholdSettings.al_yellow_threshold && riskLevel === RiskLevel.NORMAL) {
        riskLevel = RiskLevel.YELLOW;
      }
    }
    
    return riskLevel;
  }, [thresholdSettings]);

  const prepareChartData = useCallback((type: 'se' | 'axial') => {
    if (!patient) return [];
    // visits를 오래된 순서로 정렬 (차트에서 왼쪽부터 오른쪽으로)
    const sortedVisits = [...visits].reverse();
    return sortedVisits.map((visit, index) => {
      const age = calculateAge(patient!.birth_date, visit.exam_date);
      const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
      const treatment = visit.myopia_treatments[0];
      
      let odValue: number | null = null;
      let osValue: number | null = null;
      let odRisk = RiskLevel.NORMAL;
      let osRisk = RiskLevel.NORMAL;
      
      // 이전 검사가 있으면 진행 속도 계산 (sortedVisits 기준)
      if (index > 0) {
        const progression = calculateProgressionBetweenVisits(sortedVisits[index - 1], visit);
        
        if (type === 'se') {
          odRisk = getProgressionRiskLevel(progression.se_od, undefined);
          osRisk = getProgressionRiskLevel(progression.se_os, undefined);
        } else {
          odRisk = getProgressionRiskLevel(undefined, progression.al_od);
          osRisk = getProgressionRiskLevel(undefined, progression.al_os);
        }
      }
      
      switch(type) {
        case 'se':
          odValue = calculateSE(odData?.sphere ?? 0, odData?.cylinder ?? 0) ?? null;
          osValue = calculateSE(osData?.sphere ?? 0, osData?.cylinder ?? 0) ?? null;
          break;
        case 'axial':
          odValue = odData?.axial_length ?? null;
          osValue = osData?.axial_length ?? null;
          break;
      }
      
      return {
        date: visit.exam_date,
        age: age,
        od: odValue,
        os: osValue,
        odRisk,
        osRisk,
        treatment: treatment?.treatment_method || 'none', // 방문 치료방법이 없으면 'none' 사용
        new_prescription: treatment?.new_prescription || false,
      };
    });
  }, [visits, patient, getProgressionRiskLevel]);

  // CSS 오버레이 방식으로 치료 배경 렌더링
  const renderTreatmentOverlay = (type: 'se' | 'axial') => {
    // treatmentAreas는 이미 계산된 값
    if (treatmentAreas.length === 0) return null;
    
    const chartData = prepareChartData(type);
    if (chartData.length === 0) return null;
    
    const minAge = Math.min(...chartData.map(d => d.age));
    const maxAge = Math.max(...chartData.map(d => d.age));
    const ageRange = maxAge - minAge;
    
    return treatmentAreas.map((area, index) => {
      const x1Percent = ((area.x1 - minAge) / ageRange) * 100;
      const x2Percent = ((area.x2 - minAge) / ageRange) * 100;
      const widthPercent = x2Percent - x1Percent;
      
      return (
        <div
          key={`overlay-${index}`}
          className="absolute h-full"
          style={{
            left: `${x1Percent}%`,
            width: `${widthPercent}%`,
            backgroundColor: area.fill,
            opacity: area.opacity,
            pointerEvents: 'none',
            zIndex: 1
          }}
        />
      );
    });
  };


  // 모든 Hook은 조건부 early return 전에 호출되어야 함 (React Hook 규칙)
  // 차트 데이터 최적화 - useMemo 사용
  const seChartData = useMemo(() => prepareChartData('se'), [prepareChartData]);
  const axialChartData = useMemo(() => prepareChartData('axial'), [prepareChartData]);
  
  // treatmentAreas는 위에서 이미 useMemo로 계산됨
  
  // 차트 데이터 범위 확인 (디버깅용) - Hook을 먼저 호출
  const ageRange = useMemo(() => {
    if (seChartData.length > 0) {
      return {
        min: Math.min(...seChartData.map(d => d.age)),
        max: Math.max(...seChartData.map(d => d.age))
      };
    }
    return null;
  }, [seChartData]);

  // 조건부 렌더링 (모든 Hook 호출 후에 실행)
  if (!isLoaded || loading || !patient) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }
  
  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로그인이 필요합니다.</div>
      </div>
    );
  }
  
  // 최근 2개 검사만으로 진행률 계산 (visits는 최신순으로 정렬되어 있음)
  const recentVisits = visits.slice(0, 2).reverse(); // 오래된 순서로 변경하여 계산
  console.log('[MyoCare Chart] 진행률 계산용 최근 방문:', {
    recentVisitsCount: recentVisits.length,
    recentVisits: recentVisits.map(v => ({
      date: v.exam_date,
      eye_data: v.myopia_eye_data
    }))
  });
  
  const progression = recentVisits.length >= 2 && thresholdSettings ? calculateProgressionRateSupabase(recentVisits, thresholdSettings) : null;
  console.log('[MyoCare Chart] 진행률 계산 결과:', progression);
  
  // patient가 null일 수 있으므로 안전하게 처리
  const age = patient ? calculateAge(patient.birth_date) : 0;

  // 최근 검사 정보 (visits[0]이 가장 최근)
  const latestVisit = visits.length > 0 ? visits[0] : null;
  const latestOdData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD') : null;
  const latestOsData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS') : null;
  const latestTreatment = latestVisit ? latestVisit.myopia_treatments[0] : null;
  const odSE = latestOdData ? calculateSE(latestOdData.sphere ?? 0, latestOdData.cylinder ?? 0) : undefined;
  const osSE = latestOsData ? calculateSE(latestOsData.sphere ?? 0, latestOsData.cylinder ?? 0) : undefined;
  
  console.log('[MyoCare Chart] 렌더링 시점의 치료 구간:', treatmentAreas);
  console.log('[MyoCare Chart] 차트 나이 범위:', ageRange);

  return (
    <div className="max-w-7xl mx-auto space-y-6" data-page="myocare-chart">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => router.push('/myocare/patients')}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">MyoCare Chart</h1>
            <p className="text-sm sm:text-lg text-slate-600 mt-1">{patient?.patient_name || '환자'} 환자의 근시 진행 상태</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative group">
            <Button
              onClick={handlePrint}
              variant="outline"
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
            >
              <Printer className="h-4 sm:h-5 w-4 sm:w-5 text-slate-500" />
              <span className="hidden sm:inline">인쇄</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              차트 인쇄
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={handlePDF}
              variant="outline"
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-blue-200 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 text-blue-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
            >
              <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-blue-600" />
              <span className="hidden sm:inline">PDF 저장</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              PDF로 저장
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={handleCopyEMR}
              variant="outline"
              className={`flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden ${
                copyButtonText === '복사됨!' 
                  ? 'border-green-400 bg-green-50 text-green-700 hover:bg-green-100' 
                  : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:border-emerald-300'
              }`}
            >
              {copyButtonText === '복사됨!' ? (
                <svg className="h-4 sm:h-5 w-4 sm:w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-emerald-600" />
              )}
              <span className="hidden sm:inline">{copyButtonText}</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              EMR 시스템에 복사
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={() => router.push(`/myocare/patients/${patientId}/visits/new`)}
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] print:hidden"
            >
              <Plus className="h-4 sm:h-5 w-4 sm:w-5" />
              <span className="hidden sm:inline">새 검사결과 입력</span>
              <span className="sm:hidden">추가</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              새로운 검사 데이터 추가
            </div>
          </div>
        </div>
      </div>

      {/* 환자 정보 및 진행 상태 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 통합된 환자 정보 카드 - 가독성 강화 */}
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="py-0 px-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">환자 정보</CardTitle>
              <span className="text-xs text-slate-600 font-medium">{latestVisit?.exam_date || '검사 기록 없음'}</span>
            </div>
          </CardHeader>
          <CardContent className="px-3 pb-0 pt-0">
            <div className="">
              {/* 환자 기본 정보 - 한 줄로 배치 */}
              <div className="flex items-center justify-between px-1 bg-gradient-to-r from-slate-50 to-slate-50/50 rounded">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-4xl">{patient.patient_name}</p>
                  <p className="text-sm text-slate-600">{patient.birth_date} ({age}세)</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500">차트번호</p>
                  <p className="font-semibold text-sm">{patient.chart_number || '-'}</p>
                </div>
              </div>
              
              {/* 최근 검사 결과 */}
              <div className="grid grid-cols-3 gap-0.5 mt-0.5">
                {/* SE 데이터 */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded px-0.5">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <p className="text-xs font-medium text-slate-700">SE</p>
                  </div>
                  <div className="grid grid-cols-2 gap-0.5 text-center">
                    <div>
                      <p className="text-[10px] text-slate-500">OD</p>
                      <p className="font-bold text-xl text-blue-600">
                        {odSE !== undefined ? `${odSE.toFixed(1)}` : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">OS</p>
                      <p className="font-bold text-xl text-blue-600">
                        {osSE !== undefined ? `${osSE.toFixed(1)}` : '-'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* AL 데이터 */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50/50 rounded px-0.5">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                    <p className="text-xs font-medium text-slate-700">AL</p>
                  </div>
                  <div className="grid grid-cols-2 gap-0.5 text-center">
                    <div>
                      <p className="text-[10px] text-slate-500">OD</p>
                      <p className="font-bold text-xl text-purple-600">
                        {latestOdData?.axial_length !== undefined && latestOdData.axial_length !== null ? latestOdData.axial_length.toFixed(1) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">OS</p>
                      <p className="font-bold text-xl text-purple-600">
                        {latestOsData?.axial_length !== undefined && latestOsData.axial_length !== null ? latestOsData.axial_length.toFixed(1) : '-'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* 치료 방법 */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50/50 rounded px-0.5">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                    <p className="text-xs font-medium text-slate-700">치료</p>
                  </div>
                  <p className="font-bold text-xl text-emerald-700 text-center">
                    {latestTreatment?.treatment_method 
                      ? TREATMENT_METHOD_LABELS[latestTreatment.treatment_method as keyof typeof TREATMENT_METHOD_LABELS].split(' ')[0]
                      : '없음'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <ProgressionStatusCard 
          progression={progression}
          thresholdSettings={thresholdSettings}
          visitsCount={visits.length}
        />
      </div>

      {/* 그래프 섹션 */}
      <div className="grid grid-cols-2 gap-6 print:grid-cols-1">
        {/* SE 그래프 */}
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow print:break-inside-avoid">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">등가구면 굴절력(S.E.) 진행 그래프</CardTitle>
              <Select value={selectedEye} onValueChange={(value) => setSelectedEye(value as 'both' | 'od' | 'os')}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">양안</SelectItem>
                  <SelectItem value="od">우안 (OD)</SelectItem>
                  <SelectItem value="os">좌안 (OS)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* 진행 속도 위험도 가이드 */}
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] print:h-[400px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 60,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('se')}
              </div>
              
              <Suspense fallback={
                <div className="w-full h-[400px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">차트 로딩 중...</p>
                  </div>
                </div>
              }>
                <MyoCareChart
                  chartData={seChartData}
                  selectedEye={selectedEye}
                  yAxisType="se"
                  yAxisLabel="굴절력 (D)"
                  formatValue={(value: number) => `${value}D`}
                  yAxisDomain={MYOCARE_CHART_CONSTANTS.SE_Y_DOMAIN}
                  margin={MYOCARE_CHART_CONSTANTS.DEFAULT_CHART_MARGIN}
                />
              </Suspense>
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed border-red-500"></div>
                  <span className="text-slate-600">고도근시 기준 (-6D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed border-yellow-500"></div>
                  <span className="text-slate-600">중등도근시 기준 (-3D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Glasses className="w-4 h-4 text-blue-600" />
                  <span className="text-slate-600">안경처방</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-600 text-center mb-2">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded" 
                          style={{ backgroundColor: treatmentColors[method as string] || treatmentColors[method!] }}
                        />
                        <span className="text-xs text-slate-600">
                          {TREATMENT_METHOD_LABELS[method as TreatmentMethod]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 안축장 그래프 */}
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow print:break-inside-avoid">
          <CardHeader>
            <CardTitle className="text-xl">안축장 (Axial Length) 진행 그래프</CardTitle>
            {/* 진행 속도 위험도 가이드 */}
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] print:h-[400px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 60,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('axial')}
              </div>
              
              <Suspense fallback={
                <div className="w-full h-[400px] flex items-center justify-center border border-gray-200 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">차트 로딩 중...</p>
                  </div>
                </div>
              }>
                <MyoCareChart
                  chartData={axialChartData}
                  selectedEye={selectedEye}
                  yAxisType="axial"
                  yAxisLabel="안축장 (mm)"
                  formatValue={(value: number) => `${value}mm`}
                  yAxisDomain={MYOCARE_CHART_CONSTANTS.AL_Y_DOMAIN}
                  margin={MYOCARE_CHART_CONSTANTS.DEFAULT_CHART_MARGIN}
                />
              </Suspense>
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed border-red-500"></div>
                  <span className="text-slate-600">고도근시 기준 (26mm)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed border-yellow-500"></div>
                  <span className="text-slate-600">중등도근시 기준 (24.5mm)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Glasses className="w-4 h-4 text-blue-600" />
                  <span className="text-slate-600">안경처방</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-600 text-center mb-2">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded" 
                          style={{ backgroundColor: treatmentColors[method as string] || treatmentColors[method!] }}
                        />
                        <span className="text-xs text-slate-600">
                          {TREATMENT_METHOD_LABELS[method as TreatmentMethod]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 검사 이력 */}
      <ExamHistoryTable
        visits={visits}
        thresholdSettings={thresholdSettings}
        onSave={handleSave}
        onDelete={handleDelete}
        onVisitsUpdate={refreshVisits}
      />

      {/* 인쇄용 Footer - 인쇄시에만 표시 */}
      <PrintFooter />
    </div>
  );
}