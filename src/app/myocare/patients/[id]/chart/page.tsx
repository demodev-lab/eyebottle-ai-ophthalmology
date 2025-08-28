'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
import { updatePatient } from '@/lib/supabase/patient-service';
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
import { assessRiskByProgression } from '@/lib/myocare/risk-assessment';
import { ArrowLeft, Printer, FileText, Plus, Glasses, StickyNote, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { PrintFooter } from '@/components/print';
import { MYOCARE_CHART_CONSTANTS } from '@/constants';
import { standardizeTreatmentColor } from '@/lib/utils/color-utils';
// 인쇄 스타일은 globals.css에서 제공
// import { PRINT_CONSTANTS } from '@/constants';
import { TreatmentArea } from '@/types/chart-props';
import { ProgressionStatusCard } from '@/components/myocare/chart/progression-status-card';
import { ExamHistoryTable } from '@/components/myocare/chart/exam-history-table';
// 차트 컴포넌트 직접 import (최적화를 위해)
import { MyoCareChart } from '@/components/myocare/chart/myocare-chart';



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
  
  // 메모 상태
  const [isEditingMemo, setIsEditingMemo] = useState(false);
  const [memoText, setMemoText] = useState('');
  const [memoLoading, setMemoLoading] = useState(false);
  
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

  // 메모 초기화
  useEffect(() => {
    if (patient) {
      // guardian_phone 필드를 메모로 사용, null/undefined/빈 문자열 모두 빈 문자열로 처리
      const memoValue = patient.guardian_phone?.trim() || '';
      setMemoText(memoValue);
      console.log('[MyoCare Chart] 메모 초기화:', { patientId: patient.id, memoValue });
    }
  }, [patient]);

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

  // 메모 저장 핸들러
  const handleSaveMemo = useCallback(async () => {
    if (!patient) return;
    
    setMemoLoading(true);
    try {
      const trimmedMemo = memoText.trim() || null;
      await updatePatient(patient.id, { guardian_phone: trimmedMemo });
      
      // 저장 후 patient 데이터를 직접 업데이트하여 즉시 반영
      const _updatedPatient = { ...patient, guardian_phone: trimmedMemo };
      // patient 상태를 직접 업데이트 (만약 patient 상태 setter가 있다면)
      
      console.log('[MyoCare Chart] 메모 저장 성공:', { patientId: patient.id, memo: trimmedMemo });
      toast.success('메모가 저장되었습니다.');
      setIsEditingMemo(false);
      
      // 메모 텍스트를 저장된 값으로 업데이트
      setMemoText(trimmedMemo || '');
    } catch (error) {
      console.error('[MyoCare Chart] 메모 저장 실패:', error);
      toast.error('메모 저장에 실패했습니다.');
    } finally {
      setMemoLoading(false);
    }
  }, [patient, memoText]);

  // 인쇄 준비 함수 - 간단하게
  const prepareForPrint = () => {
    // 인쇄 시작 로그
    console.log('[MyoCare Chart] 인쇄 준비 중...');
    
    // 차트가 렌더링 되었는지 확인
    const charts = document.querySelectorAll('.recharts-surface');
    console.log(`[MyoCare Chart] 차트 개수: ${charts.length}`);
    
    return new Promise((resolve) => {
      // 차트 렌더링을 위한 짧은 대기
      setTimeout(resolve, 500);
    });
  };

  const handlePrint = async () => {
    console.log('[MyoCare Chart] 인쇄 시작');
    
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
    
    try {
      // 간단한 대기
      await prepareForPrint();
      
      // 인쇄 실행
      window.print();
      
    } catch (error) {
      console.error('[MyoCare Chart] 인쇄 중 오류:', error);
    }
  };

  // (unused) EMR 텍스트 미리보기 함수는 제거되었습니다.

  // 치료 구간 계산 - useMemo로 최적화
  const treatmentAreas = useMemo((): TreatmentArea[] => {
    const areas: TreatmentArea[] = [];
    if (visits.length < 1 || !patient) return areas;
    
    // visits를 오래된 순서로 정렬 (차트에서 왼쪽부터 오른쪽으로)
    const sortedVisits = [...visits].reverse();
    
    console.log('[MyoCare Chart] 치료 구간 계산 시작:', {
      visitsCount: sortedVisits.length,
      patient: patient.patient_name,
      treatments: sortedVisits.map((v, idx) => ({ 
        index: idx,
        date: v.exam_date, 
        age: calculateAge(patient.birth_date, v.exam_date).toFixed(1),
        method: v.myopia_treatments[0]?.treatment_method || 'none',
      }))
    });

    // 각 검사의 치료법이 다음 검사까지의 구간에 적용됨
    for (let i = 0; i < sortedVisits.length - 1; i++) {
      const currentVisit = sortedVisits[i];
      const nextVisit = sortedVisits[i + 1];
      const currentTreatment = currentVisit.myopia_treatments[0];
      
      // 현재 검사의 치료방법을 사용 (없으면 'none')
      const treatmentMethod = currentTreatment?.treatment_method || 'none';
      
      if (treatmentMethod && treatmentMethod !== 'none') {
        const startAge = calculateAge(patient.birth_date, currentVisit.exam_date);
        const endAge = calculateAge(patient.birth_date, nextVisit.exam_date);
        
        // 치료 색상 가져오기 - 타입 안전하게 처리
        let treatmentColor = treatmentColors[treatmentMethod];
        if (!treatmentColor) {
          // enum 값으로 재시도
          treatmentColor = treatmentColors[treatmentMethod as keyof typeof treatmentColors];
        }
        
        // 색상을 표준화된 RGBA로 변환 (투명도 0.3)
        const fillColor = treatmentColor 
          ? standardizeTreatmentColor(treatmentColor, 0.3) 
          : 'rgba(240, 240, 240, 0.3)';
        
        areas.push({
          x1: startAge,
          x2: endAge,
          fill: fillColor,
          opacity: 1,
          key: `area-${i}`,
          treatment: treatmentMethod,
          startIndex: i, // 균등 분포 모드용
          endIndex: i + 1, // 균등 분포 모드용
        });
        
        console.log(`[MyoCare Chart] 치료 구간 ${i}: ${treatmentMethod}`, {
          startAge: startAge.toFixed(1),
          endAge: endAge.toFixed(1),
          startIndex: i,
          endIndex: i + 1,
          color: fillColor
        });
      }
    }

    // 마지막 치료 구간 (마지막 검사부터 현재까지) - 현재 치료 중
    if (sortedVisits.length > 0) {
      const lastVisit = sortedVisits[sortedVisits.length - 1];
      const lastTreatment = lastVisit.myopia_treatments[0];
      const lastTreatmentMethod = lastTreatment?.treatment_method || 'none';
      
      if (lastTreatmentMethod && lastTreatmentMethod !== 'none') {
        const startAge = calculateAge(patient.birth_date, lastVisit.exam_date);
        const currentAge = calculateAge(patient.birth_date);
        
        // 치료 색상 가져오기
        let treatmentColor = treatmentColors[lastTreatmentMethod];
        if (!treatmentColor) {
          treatmentColor = treatmentColors[lastTreatmentMethod as keyof typeof treatmentColors];
        }
        
        // 현재 치료 중이므로 투명도를 조금 더 높게 (0.4)
        const fillColor = treatmentColor 
          ? standardizeTreatmentColor(treatmentColor, 0.4)
          : 'rgba(240, 240, 240, 0.4)';
        
        areas.push({
          x1: startAge,
          x2: currentAge,
          fill: fillColor,
          opacity: 1,
          key: `area-last`,
          treatment: lastTreatmentMethod,
          isCurrent: true,
          startIndex: sortedVisits.length - 1, // 균등 분포 모드용
          endIndex: sortedVisits.length, // 균등 분포 모드용
        });
        
        console.log(`[MyoCare Chart] 현재 치료 구간: ${lastTreatmentMethod}`, {
          startAge: startAge.toFixed(1),
          currentAge: currentAge.toFixed(1),
          startIndex: sortedVisits.length - 1,
          color: fillColor
        });
      }
    }

    console.log('[MyoCare Chart] 치료 구간 계산 완료:', {
      areasCount: areas.length,
      areas: areas.map(a => ({
        x1: a.x1.toFixed(1),
        x2: a.x2.toFixed(1),
        treatment: a.treatment,
        isCurrent: a.isCurrent,
        startIndex: a.startIndex,
        endIndex: a.endIndex,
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


  const prepareChartData = useCallback((type: 'se' | 'axial') => {
    if (!patient || !visits || visits.length === 0) {
      console.log('[MyoCare Chart] prepareChartData: 데이터 부족', { patient: !!patient, visitsLength: visits?.length });
      return [];
    }
    
    // visits를 오래된 순서로 정렬 (차트에서 왼쪽부터 오른쪽으로)
    const sortedVisits = [...visits].reverse();
    console.log('[MyoCare Chart] prepareChartData:', {
      type,
      originalVisitsLength: visits.length,
      sortedVisitsLength: sortedVisits.length,
      sortedDates: sortedVisits.map(v => v.exam_date)
    });
    
    const chartData = sortedVisits.map((visit, index) => {
      const age = calculateAge(patient!.birth_date, visit.exam_date);
      const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
      const treatment = visit.myopia_treatments[0];
      
      let odValue: number | null = null;
      let osValue: number | null = null;
      let odRisk = RiskLevel.NORMAL;
      let osRisk = RiskLevel.NORMAL;
      
      // 이전 검사가 있으면 진행 속도 계산 (sortedVisits 기준)
      let progression: any = {};
      if (index > 0) {
        progression = calculateProgressionBetweenVisits(sortedVisits[index - 1], visit);
        
        // 중앙화된 위험도 평가 로직 사용
        const progressionRisk = assessRiskByProgression(progression, thresholdSettings);
        
        if (type === 'se') {
          // SE 진행률 기반 개별 위험도 설정
          odRisk = progression.se_od !== undefined ? progressionRisk : RiskLevel.NORMAL;
          osRisk = progression.se_os !== undefined ? progressionRisk : RiskLevel.NORMAL;
        } else {
          // AL 진행률 기반 개별 위험도 설정
          odRisk = progression.al_od !== undefined ? progressionRisk : RiskLevel.NORMAL;
          osRisk = progression.al_os !== undefined ? progressionRisk : RiskLevel.NORMAL;
        }
      }
      
      switch(type) {
        case 'se':
          const odSphere = odData?.sphere;
          const odCylinder = odData?.cylinder;
          const osSphere = osData?.sphere;
          const osCylinder = osData?.cylinder;
          
          odValue = (odSphere !== undefined && odSphere !== null) ? calculateSE(odSphere, odCylinder || 0) ?? null : null;
          osValue = (osSphere !== undefined && osSphere !== null) ? calculateSE(osSphere, osCylinder || 0) ?? null : null;
          break;
        case 'axial':
          odValue = (odData?.axial_length !== undefined && odData?.axial_length !== null) ? odData.axial_length : null;
          osValue = (osData?.axial_length !== undefined && osData?.axial_length !== null) ? osData.axial_length : null;
          break;
      }
      
      const dataPoint = {
        date: visit.exam_date,
        age: age,
        od: odValue,
        os: osValue,
        odRisk,
        osRisk,
        treatment: treatment?.treatment_method || 'none', // 방문 치료방법이 없으면 'none' 사용
        new_prescription: treatment?.new_prescription || false,
        // 첫 번째 검사 여부와 진행률 정보 추가
        isFirstVisit: index === 0,
        se_progression_od: type === 'se' && index > 0 ? progression.se_od : undefined,
        se_progression_os: type === 'se' && index > 0 ? progression.se_os : undefined,
        al_progression_od: type === 'axial' && index > 0 ? progression.al_od : undefined,
        al_progression_os: type === 'axial' && index > 0 ? progression.al_os : undefined,
      };
      
      console.log('[MyoCare Chart] 데이터 포인트:', {
        index,
        age,
        type,
        od: odValue,
        os: osValue,
        odRaw: type === 'se' ? { sphere: odData?.sphere, cylinder: odData?.cylinder } : { axial_length: odData?.axial_length },
        osRaw: type === 'se' ? { sphere: osData?.sphere, cylinder: osData?.cylinder } : { axial_length: osData?.axial_length }
      });
      
      return dataPoint;
    });
    
    console.log('[MyoCare Chart] 최종 차트 데이터:', {
      type,
      dataCount: chartData.length,
      hasValidOd: chartData.some(d => d.od !== null),
      hasValidOs: chartData.some(d => d.os !== null),
    });
    
    return chartData;
  }, [visits, patient, thresholdSettings]);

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
    <div className="max-w-7xl mx-auto space-y-6 print:space-y-1 myocare-chart-page">
      {/* 헤더 - 인쇄 시 숨김 */}
      <div className="flex items-center justify-between print:hidden">
        {/* 왼쪽 섹션 */}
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
        
        {/* 중앙 섹션 - 메모 */}
        <div className="flex-1 max-w-md mx-6 print:hidden">
          <div className="relative">
            <div className="flex items-center gap-2 bg-slate-50/80 hover:bg-slate-100/80 transition-colors duration-200 rounded-lg px-3 py-2 border border-slate-200/60">
              <StickyNote className="h-4 w-4 text-slate-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                {isEditingMemo ? (
                  <span className="text-xs font-medium text-blue-600">메모 편집 중...</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">메모:</span>
                    <span className="text-sm text-slate-700 truncate">
                      {memoText ? memoText : '메모 없음'}
                    </span>
                  </div>
                )}
              </div>
              {!isEditingMemo && (
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="h-6 w-6 p-0 flex-shrink-0 hover:bg-slate-200"
                  onClick={() => setIsEditingMemo(true)}
                >
                  <Edit2 className="h-3 w-3" />
                </Button>
              )}
            </div>
            
            {/* 편집 모드 확장 영역 */}
            {isEditingMemo && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-slate-200 z-50 p-4">
                <div className="space-y-3">
                  <Textarea 
                    value={memoText} 
                    onChange={(e) => setMemoText(e.target.value)}
                    className="h-20 text-sm resize-none w-full focus:ring-1 focus:ring-blue-500"
                    placeholder="환자 관련 메모를 입력하세요..."
                    autoFocus
                  />
                  <div className="flex gap-2 justify-end">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 px-3 text-sm"
                      onClick={() => {
                        setIsEditingMemo(false);
                        setMemoText(patient.guardian_phone?.trim() || '');
                      }}
                    >
                      취소
                    </Button>
                    <Button 
                      size="sm" 
                      className="h-8 px-3 text-sm bg-blue-600 hover:bg-blue-700"
                      onClick={handleSaveMemo}
                      disabled={memoLoading}
                    >
                      {memoLoading ? '저장중...' : '저장'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* 오른쪽 섹션 */}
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-2">
        {/* 통합된 환자 정보 카드 - 가독성 강화 */}
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow print:shadow-none print:border-slate-300">
          <CardHeader className="py-0 px-3 print:py-1 print:px-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold print:text-sm">환자 정보</CardTitle>
              <span className="text-xs text-slate-600 font-medium">{latestVisit?.exam_date || '검사 기록 없음'}</span>
            </div>
          </CardHeader>
          <CardContent className="px-3 pb-0 pt-0 print:px-2 print:pb-2">
            <div className="space-y-3">
              {/* 환자 기본 정보와 차트번호 - 한 줄 배치 */}
              <div className="flex items-start justify-between px-1 bg-gradient-to-r from-slate-50 to-slate-50/50 rounded py-2">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-4xl print:!text-4xl">{patient.patient_name}</p>
                  <p className="text-sm text-slate-600">{patient.birth_date} ({age}세)</p>
                </div>
                
                <div className="text-right">
                  <p className="text-[10px] text-slate-500">차트번호</p>
                  <p className="font-semibold text-sm">{patient.chart_number || '-'}</p>
                </div>
              </div>
              

              
              {/* 최근 검사 결과 */}
              <div className="grid grid-cols-3 gap-0.5 mt-0.5 print:gap-0.5">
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
                  <div className="text-center">
                    {latestTreatment?.treatment_method ? (
                      latestTreatment.treatment_method.includes('atropine') ? (
                        <div className="flex flex-col items-center">
                          <p className="font-semibold text-xs text-emerald-600">아트로핀</p>
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-lg font-bold">
                            {latestTreatment.treatment_method.replace('atropine_', '').replace(/_/g, '.')}%
                          </span>
                        </div>
                      ) : (
                        <p className="font-bold text-xl text-emerald-700">
                          {TREATMENT_METHOD_LABELS[latestTreatment.treatment_method as keyof typeof TREATMENT_METHOD_LABELS].split(' ')[0]}
                        </p>
                      )
                    ) : (
                      <p className="font-bold text-xl text-emerald-700">없음</p>
                    )}
                  </div>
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
      <div className="grid grid-cols-2 gap-6 print:grid-cols-2 print:gap-0">
        {/* SE 그래프 */}
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow print:bg-transparent print:shadow-none print:border-slate-300 print:h-fit print:max-h-[280px] print:overflow-hidden">
          <CardHeader className="print:py-1 print:px-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl print:text-sm">등가구면 굴절력(S.E.) 진행 그래프</CardTitle>
              <Select value={selectedEye} onValueChange={(value) => setSelectedEye(value as 'both' | 'od' | 'os')}>
                <SelectTrigger className="w-32 print:hidden">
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
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs print:mt-0 print:space-x-0.5 print:text-[8px]">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="print:p-0 print:pb-0">
            <div className="h-[350px] print:h-[140px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute print:hidden" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 20,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('se')}
              </div>
              
              {seChartData.length > 0 ? (
                <MyoCareChart
                  chartData={seChartData}
                  selectedEye={selectedEye}
                  yAxisType="se"
                  yAxisLabel="굴절력 (D)"
                  formatValue={(value: number) => `${value}D`}
                  yAxisDomain={MYOCARE_CHART_CONSTANTS.SE_Y_DOMAIN}
                  margin={MYOCARE_CHART_CONSTANTS.DEFAULT_CHART_MARGIN}
                  treatmentAreas={treatmentAreas}
                  thresholdSettings={thresholdSettings}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  데이터가 없습니다
                </div>
              )}
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3 print:hidden">
              <div className="flex items-center justify-center space-x-6 text-sm print:space-x-2 print:text-[8px]">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed print:w-2 print:h-0.5 border-red-500"></div>
                  <span className="text-slate-600 print:hidden">고도근시 기준 (-6D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed print:w-2 print:h-0.5 border-yellow-500"></div>
                  <span className="text-slate-600 print:hidden">중등도근시 기준 (-3D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Glasses className="w-4 h-4 text-blue-600 print:w-2 print:h-2" />
                  <span className="text-slate-600 print:hidden">안경처방</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3 print:pt-0.5 print:hidden">
                  <p className="text-xs text-slate-600 text-center mb-2 print:text-[8px] print:mb-0.5">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2 print:gap-1">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded print:w-2 print:h-2" 
                          style={{ backgroundColor: treatmentColors[method as string] || treatmentColors[method!] }}
                        />
                        <span className="text-xs text-slate-600 print:text-[8px]">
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
        <Card className="bg-white/95 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow print:bg-transparent print:shadow-none print:border-slate-300 print:h-fit print:max-h-[280px] print:overflow-hidden">
          <CardHeader className="print:py-1 print:px-2">
            <CardTitle className="text-xl print:text-sm">안축장 (Axial Length) 진행 그래프</CardTitle>
            {/* 진행 속도 위험도 가이드 */}
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs print:mt-0 print:space-x-0.5 print:text-[8px]">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full print:w-2 print:h-2 bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="print:p-0 print:pb-0">
            <div className="h-[350px] print:h-[140px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute print:hidden" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 20,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('axial')}
              </div>
              
              {axialChartData.length > 0 ? (
                <MyoCareChart
                  chartData={axialChartData}
                  selectedEye={selectedEye}
                  yAxisType="axial"
                  yAxisLabel="안축장 (mm)"
                  formatValue={(value: number) => `${value}mm`}
                  yAxisDomain={MYOCARE_CHART_CONSTANTS.AL_Y_DOMAIN}
                  margin={MYOCARE_CHART_CONSTANTS.DEFAULT_CHART_MARGIN}
                  treatmentAreas={treatmentAreas}
                  thresholdSettings={thresholdSettings}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  데이터가 없습니다
                </div>
              )}
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3 print:hidden">
              <div className="flex items-center justify-center space-x-6 text-sm print:space-x-2 print:text-[8px]">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed print:w-2 print:h-0.5 border-red-500"></div>
                  <span className="text-slate-600 print:hidden">고도근시 기준 (26mm)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed print:w-2 print:h-0.5 border-yellow-500"></div>
                  <span className="text-slate-600 print:hidden">중등도근시 기준 (24.5mm)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Glasses className="w-4 h-4 text-blue-600 print:w-2 print:h-2" />
                  <span className="text-slate-600 print:hidden">안경처방</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3 print:pt-0.5 print:hidden">
                  <p className="text-xs text-slate-600 text-center mb-2 print:text-[8px] print:mb-0.5">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2 print:gap-1">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded print:w-2 print:h-2" 
                          style={{ backgroundColor: treatmentColors[method as string] || treatmentColors[method!] }}
                        />
                        <span className="text-xs text-slate-600 print:text-[8px]">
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
      <div className="">
        <ExamHistoryTable
          visits={visits}
          thresholdSettings={thresholdSettings}
          onSave={handleSave}
          onDelete={handleDelete}
          onVisitsUpdate={refreshVisits}
        />
      </div>

      {/* 인쇄용 Footer - 인쇄시에만 표시 */}
      <PrintFooter />
    </div>
  );
}