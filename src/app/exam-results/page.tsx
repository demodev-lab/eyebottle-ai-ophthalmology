'use client'

import React, { useState, useEffect } from 'react'
import { Eye, Heart, Activity } from 'lucide-react'
import { useUser } from '@clerk/nextjs'
import { useSupabaseClient } from '@/utils/supabase/client-with-clerk'
import { StickyAppHeader } from '@/components/common/app-header'
import { ExamTabNavigation } from '@/components/exam-results/common/exam-tab-navigation'
import { PrintPreviewWrapper } from '@/components/exam-results/common/print-preview-wrapper'
import { DiabeticExamForm } from '@/components/exam-results/diabetic/diabetic-exam-form'
import { HypertensionExamForm } from '@/components/exam-results/hypertension/hypertension-exam-form'
import { ComprehensiveExamForm } from '@/components/exam-results/comprehensive/comprehensive-exam-form'
import { RecentExamsListSupabase } from '@/components/exam-results/recent-exams/recent-exams-list-supabase'
import { DiabeticPreview } from '@/components/exam-results/diabetic/diabetic-preview'
import { HypertensionPreview } from '@/components/exam-results/hypertension/hypertension-preview'
import { ComprehensivePreview } from '@/components/exam-results/comprehensive/comprehensive-preview'
import { executePrint } from '@/components/print/common/print-utils'
import { 
  getComprehensiveRiskInfo,
  getHypertensionRetinopathyInfo
} from '@/lib/exam-results-utils'
import { saveExamResult, saveExamResultToSupabase } from '@/lib/exam-results-storage'
import type { Tables } from '@/types/supabase'
// PDF 관련 import는 동적으로 로드하여 번들 크기 최적화
// 인쇄 스타일을 동적으로 로드하여 성능 최적화
import { usePrintStyles } from '@/hooks/use-print-styles'

type ExamWithPatient = Tables<'exam_common'> & {
  patients: {
    patient_name: string
    birth_date: string
  }
  diabetic_retinopathy_exam?: Tables<'diabetic_retinopathy_exam'>[]
  hypertension_retinopathy_exam?: Tables<'hypertension_retinopathy_exam'>[]
  comprehensive_eye_exam?: Tables<'comprehensive_eye_exam'>[]
}

// 검진 타입 정의
type ExamType = 'diabetic' | 'hypertension' | 'comprehensive' | null

// 공통 환자 정보 타입
interface PatientInfo {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
}

// 각 검진별 데이터 타입
interface DiabeticData extends PatientInfo {
  summary: {
    stage: string
    followUp: string
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
}

interface HypertensionData extends PatientInfo {
  summary: {
    stage: string
    bloodPressureTarget: string
    followUp: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
}

interface ComprehensiveData extends PatientInfo {
  summary: {
    riskLevel: string
    mainFindings: string
    followUp: string
    comprehensiveFinding: string  // 종합소견 추가
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
  basicExam: {
    refraction: string
    externalEye: string
    lens: string
    fundus: string
  }
  detailedExam: {
    topography: string
    oct: string
    visualField: string
    sono: string  // 안구초음파로 변경
  }
}

export default function ExamResultsPage() {
  // 인쇄 스타일을 동적으로 로드
  usePrintStyles();
  
  // Clerk 사용자 정보 및 인증된 Supabase 클라이언트
  const { user, isSignedIn } = useUser()
  const supabaseClient = useSupabaseClient()
  
  const [selectedType, setSelectedType] = useState<ExamType>(null)
  
  // 오늘 날짜 자동 설정
  const today = new Date().toISOString().split('T')[0]
  
  
  // 각 검진별 초기 데이터
  const [diabeticData, setDiabeticData] = useState<DiabeticData>({
    name: '',
    birthDate: '',
    examDate: today,
    doctorName: '이동은',
    summary: {
      stage: '경증 비증식 당뇨망막병증',
      followUp: '6개월'
    },
    vision: {
      od: { naked: '', corrected: '' },
      os: { naked: '', corrected: '' }
    },
    iop: {
      od: '',
      os: ''
    },
    fundus: {
      od: { stage: '경증 비증식 당뇨망막병증', additional: '—' },
      os: { stage: '경증 비증식 당뇨망막병증', additional: '—' }
    }
  })

  const [hypertensionData, setHypertensionData] = useState<HypertensionData>({
    name: '',
    birthDate: '',
    examDate: today,
    doctorName: '이동은',
    summary: {
      stage: '1기 고혈압망막병증',
      bloodPressureTarget: '130/80',
      followUp: '6개월'
    },
    fundus: {
      od: { stage: '1기 고혈압망막병증', additional: '—' },
      os: { stage: '1기 고혈압망막병증', additional: '—' }
    },
    vision: {
      od: { naked: '', corrected: '' },
      os: { naked: '', corrected: '' }
    },
    iop: {
      od: '',
      os: ''
    }
  })


  const [comprehensiveData, setComprehensiveData] = useState<ComprehensiveData>({
    name: '',
    birthDate: '',
    examDate: today,
    doctorName: '이동은',
    summary: {
      riskLevel: '정상',
      mainFindings: '특이 소견 없음',
      followUp: '12개월',
      comprehensiveFinding: '정기적인 검진을 통해 건강한 눈 상태를 유지하시기 바랍니다.'
    },
    vision: {
      od: { naked: '', corrected: '' },
      os: { naked: '', corrected: '' }
    },
    iop: {
      od: '',
      os: ''
    },
    basicExam: {
      refraction: '정상',
      externalEye: '정상',
      lens: '투명',
      fundus: '정상'
    },
    detailedExam: {
      topography: '정상',
      oct: '정상',
      visualField: '정상',
      sono: '정상'
    }
  })


  // 고혈압망막병증 양안 단계 변경 시 자동 요약 업데이트
  useEffect(() => {
    const hypertensionInfo = getHypertensionRetinopathyInfo(hypertensionData.fundus.od.stage, hypertensionData.fundus.os.stage)
    setHypertensionData(prevData => ({
      ...prevData,
      summary: {
        ...prevData.summary,
        stage: hypertensionInfo.message.split(' — ')[0], // "경미한 동맥 협착" 부분만 추출
        bloodPressureTarget: hypertensionInfo.bloodPressureTarget,
        followUp: hypertensionInfo.followUp
      }
    }))
  }, [hypertensionData.fundus.od.stage, hypertensionData.fundus.os.stage])

  // 눈종합검진 위험도 변경 시 자동 멘트 업데이트
  useEffect(() => {
    const riskInfo = getComprehensiveRiskInfo(comprehensiveData.summary.riskLevel)
    setComprehensiveData(prevData => ({
      ...prevData,
      summary: {
        ...prevData.summary,
        mainFindings: riskInfo.mainFindings,
        followUp: riskInfo.followUp,
        comprehensiveFinding: riskInfo.comprehensiveFinding
      }
    }))
  }, [comprehensiveData.summary.riskLevel])

  // PDF 다운로드 함수 - 동적 import로 번들 크기 최적화
  const handlePDF = async (type: ExamType) => {
    try {
      console.log('[Exam Results] PDF 생성 시작:', type);
      
      // PDF 라이브러리와 컴포넌트를 동적으로 로드
      const [{ pdf }, { DiabeticReportPDF, HypertensionReportPDF, ComprehensiveReportPDF }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/components/pdf/exam-pdf')
      ]);
      
      let doc;
      let fileName;
      
      switch (type) {
        case 'diabetic':
          doc = <DiabeticReportPDF data={diabeticData} />;
          fileName = `당뇨망막병증_${diabeticData.name}_${diabeticData.examDate}.pdf`;
          break;
        case 'hypertension':
          doc = <HypertensionReportPDF data={hypertensionData} />;
          fileName = `고혈압망막병증_${hypertensionData.name}_${hypertensionData.examDate}.pdf`;
          break;
        case 'comprehensive':
          doc = <ComprehensiveReportPDF data={comprehensiveData} />;
          fileName = `눈종합검진_${comprehensiveData.name}_${comprehensiveData.examDate}.pdf`;
          break;
        default:
          alert('검진 종류를 선택해주세요.');
          return;
      }
      
      // PDF blob 생성
      const blob = await pdf(doc).toBlob();
      
      // 다운로드 링크 생성
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      console.log('[Exam Results] PDF 다운로드 완료');
    } catch (error) {
      console.error('[Exam Results] PDF 생성 중 오류:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };

  // 새로운 인쇄 함수 - 별도 페이지에서 인쇄
  const handlePrint = async (type: ExamType) => {
    if (!type) return;
    
    let data;
    switch (type) {
      case 'diabetic':
        data = diabeticData;
        break;
      case 'hypertension':
        data = hypertensionData;
        break;
      case 'comprehensive':
        data = comprehensiveData;
        break;
      default:
        return;
    }
    
    // 인쇄 시 최근 내역에 저장
    // 1. 먼저 Supabase에 저장 시도 (로그인한 경우)
    if (isSignedIn && user) {
      try {
        console.log('[handlePrint] Attempting to save to Supabase...');
        await saveExamResultToSupabase(
          type,
          data.name,
          data.examDate,
          data.doctorName,
          data,
          user,
          supabaseClient
        );
        console.log('[handlePrint] Successfully saved to Supabase');
        
        // Supabase 저장 성공 시 이벤트 발생
        window.dispatchEvent(new Event('examSaved'));
      } catch (error) {
        console.error('[handlePrint] Supabase save failed, falling back to LocalStorage:', error);
        
        // Supabase 저장 실패 시 LocalStorage에 저장
        try {
          await saveExamResult(
            type,
            data.name,
            data.examDate,
            data.doctorName,
            data
          );
          console.log('[handlePrint] Saved to LocalStorage as fallback');
        } catch (localError) {
          console.error('[handlePrint] LocalStorage save also failed:', localError);
        }
      }
    } else {
      // 로그인하지 않은 경우 LocalStorage에만 저장
      console.log('[handlePrint] User not signed in, saving to LocalStorage only');
      try {
        await saveExamResult(
          type,
          data.name,
          data.examDate,
          data.doctorName,
          data
        );
        console.log('[handlePrint] Saved to LocalStorage');
      } catch (error) {
        console.error('[handlePrint] LocalStorage save failed:', error);
      }
    }
    
    // 미리보기 UI만 인쇄하도록 수정
    let previewSelector;
    switch (type) {
      case 'diabetic':
        previewSelector = '#diabetic-preview';
        break;
      case 'hypertension':
        previewSelector = '#hypertension-preview';
        break;
      case 'comprehensive':
        previewSelector = '#comprehensive-preview';
        break;
      default:
        return;
    }
    
    await executePrint({
      containerSelector: previewSelector,
      printDateElementId: 'print-date',
      waitForCharts: false,
      beforePrint: () => {
        console.log('[Exam Results] 미리보기 인쇄 준비 중...');
      },
      afterPrint: () => {
        console.log('[Exam Results] 미리보기 인쇄 완료');
      }
    });
  };

  // 최근 검진 선택 시 폼 채우기
  const handleSelectRecentExam = (exam: ExamWithPatient) => {
    console.log('최근 검진 선택:', exam);
    
    // 검진 타입 설정
    setSelectedType(exam.exam_type as ExamType);
    
    // 해당 검진 타입의 데이터 업데이트
    // Supabase 데이터를 기존 폼 데이터 구조로 변환
    const baseData = {
      name: exam.patients.patient_name,
      birthDate: exam.patients.birth_date,
      examDate: exam.exam_date,
      doctorName: '', // TODO: 의사 정보 추가 필요
    };

    switch (exam.exam_type) {
      case 'diabetes':
        if (exam.diabetic_retinopathy_exam?.[0]) {
          const diabeticExam = exam.diabetic_retinopathy_exam[0];
          setDiabeticData({
            ...baseData,
            summary: {
              stage: diabeticExam.od_stage || diabeticExam.os_stage || '',
              followUp: '',
            },
            vision: {
              od: { naked: exam.od_visual_acuity || '', corrected: exam.od_corrected_visual || '' },
              os: { naked: exam.os_visual_acuity || '', corrected: exam.os_corrected_visual || '' },
            },
            iop: {
              od: exam.od_iop?.toString() || '',
              os: exam.os_iop?.toString() || '',
            },
            fundus: {
              od: { stage: diabeticExam.od_stage || '', additional: '' },
              os: { stage: diabeticExam.os_stage || '', additional: '' },
            },
          });
        }
        break;
      case 'hypertension':
        if (exam.hypertension_retinopathy_exam?.[0]) {
          const hypertensionExam = exam.hypertension_retinopathy_exam[0];
          setHypertensionData({
            ...baseData,
            summary: {
              stage: hypertensionExam.od_stage || hypertensionExam.os_stage || '',
              bloodPressureTarget: '',
              followUp: '',
            },
            fundus: {
              od: { stage: hypertensionExam.od_stage || '', additional: '' },
              os: { stage: hypertensionExam.os_stage || '', additional: '' },
            },
            vision: {
              od: { naked: exam.od_visual_acuity || '', corrected: exam.od_corrected_visual || '' },
              os: { naked: exam.os_visual_acuity || '', corrected: exam.os_corrected_visual || '' },
            },
            iop: {
              od: exam.od_iop?.toString() || '',
              os: exam.os_iop?.toString() || '',
            },
          });
        }
        break;
      case 'comprehensive':
        if (exam.comprehensive_eye_exam?.[0]) {
          const comprehensiveExam = exam.comprehensive_eye_exam[0];
          setComprehensiveData({
            ...baseData,
            summary: {
              riskLevel: comprehensiveExam.risk_level || '',
              mainFindings: '',
              followUp: '',
              comprehensiveFinding: exam.comment || '',
            },
            vision: {
              od: { naked: exam.od_visual_acuity || '', corrected: exam.od_corrected_visual || '' },
              os: { naked: exam.os_visual_acuity || '', corrected: exam.os_corrected_visual || '' },
            },
            iop: {
              od: exam.od_iop?.toString() || '',
              os: exam.os_iop?.toString() || '',
            },
            basicExam: {
              refraction: '',
              externalEye: '',
              lens: '',
              fundus: '',
            },
            detailedExam: {
              topography: '',
              oct: '',
              visualField: '',
              sono: '',
            },
          });
        }
        break;
    }
  };

  const renderTemplateSelector = () => (
    <div className="max-w-6xl mx-auto print-hide">
      <h1 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
        검진 결과 작성
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 당뇨망막병증 */}
        <button
          onClick={() => setSelectedType('diabetic')}
          className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <Eye className="w-12 h-12 text-red-600 mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">당뇨망막병증 검진</h3>
            <p className="text-gray-600 text-sm">
              DM 환자의 망막병증 단계 평가 및 추적 검사 결과서
            </p>
          </div>
        </button>

        {/* 고혈압망막병증 */}
        <button
          onClick={() => setSelectedType('hypertension')}
          className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <Heart className="w-12 h-12 text-yellow-700 mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">고혈압망막병증 검진</h3>
            <p className="text-gray-600 text-sm">
              HTN 환자의 망막 혈관 변화 평가 결과서
            </p>
          </div>
        </button>

        {/* 눈종합검진 */}
        <button
          onClick={() => setSelectedType('comprehensive')}
          className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <Activity className="w-12 h-12 text-blue-600 mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2">눈종합검진</h3>
            <p className="text-gray-600 text-sm">
              시력, 안압, 안저 등 종합적인 눈 건강 검사 결과서 (2페이지)
            </p>
          </div>
        </button>
      </div>
      
      {/* 최근 작성 내역 */}
      <RecentExamsListSupabase onSelectExam={handleSelectRecentExam} />
    </div>
  )

  const renderDiabeticForm = () => (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">당뇨망막병증 검진 결과 입력</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* 좌측: 입력 폼 (2/5) */}
        <div className="lg:col-span-2 print:hidden">
          <DiabeticExamForm
            data={diabeticData}
            onDataChange={setDiabeticData}
          />
        </div>
        
        {/* 우측: 실시간 미리보기 (3/5) */}
        <div className="lg:col-span-3">
          <PrintPreviewWrapper 
            onPrint={() => handlePrint('diabetic')} 
            onPDF={() => handlePDF('diabetic')}
            previewId="diabetic-preview"
          >
            <DiabeticPreview data={diabeticData} />
          </PrintPreviewWrapper>
        </div>
      </div>
    </div>
  )

  const renderHypertensionForm = () => (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">고혈압망막병증 검진 결과 입력</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* 좌측: 입력 폼 (2/5) */}
        <div className="lg:col-span-2 print:hidden">
          <HypertensionExamForm
            data={hypertensionData}
            onDataChange={setHypertensionData}
          />
        </div>
        
        {/* 우측: 실시간 미리보기 (3/5) */}
        <div className="lg:col-span-3">
          <PrintPreviewWrapper 
            onPrint={() => handlePrint('hypertension')} 
            onPDF={() => handlePDF('hypertension')}
            previewId="hypertension-preview"
          >
            <HypertensionPreview data={hypertensionData} />
          </PrintPreviewWrapper>
        </div>
      </div>
    </div>
  )

  const renderComprehensiveForm = () => (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">눈종합검진 결과 입력</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* 좌측: 입력 폼 (2/5) */}
        <div className="lg:col-span-2 print:hidden">
          <ComprehensiveExamForm
            data={comprehensiveData}
            onDataChange={setComprehensiveData}
          />
        </div>
        
        {/* 우측: 실시간 미리보기 (3/5) */}
        <div className="lg:col-span-3">
          <PrintPreviewWrapper 
            onPrint={() => handlePrint('comprehensive')} 
            onPDF={() => handlePDF('comprehensive')}
            previewId="comprehensive-preview"
            scale={0.8}
          >
            <ComprehensivePreview data={comprehensiveData} />
          </PrintPreviewWrapper>
        </div>
      </div>
    </div>
  )

  // Preview 컴포넌트들은 별도 파일로 분리됨


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 relative exam-results-page">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="검진결과 작성"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/viqOYiEOBNI?si=DCX41YBhlBs2GKgB"
        demoVideoTitle="검진결과 데모영상"
        customNavigation={<ExamTabNavigation selectedType={selectedType} onTypeChange={setSelectedType} />}
      />

      {/* 메인 콘텐츠 */}
      <main className="container mx-auto px-6 lg:px-8 py-8">
        {!selectedType && renderTemplateSelector()}
        
        {selectedType === 'diabetic' && renderDiabeticForm()}
        {selectedType === 'hypertension' && renderHypertensionForm()}
        {selectedType === 'comprehensive' && renderComprehensiveForm()}
      </main>
    </div>
  )}
