'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Eye, Heart, Activity } from 'lucide-react'
import type { Tables } from '@/types/supabase'

type ExamWithDetails = Tables<'exam_common'> & {
  patients: {
    patient_name: string
    birth_date: string
  }
  diabetic_retinopathy_exam: Tables<'diabetic_retinopathy_exam'> | null
  hypertension_retinopathy_exam: Tables<'hypertension_retinopathy_exam'> | null
  comprehensive_eye_exam: Tables<'comprehensive_eye_exam'> | null
}
import { StickyAppHeader } from '@/components/common/app-header'
import { ExamTabNavigation } from '@/components/exam-results/common/exam-tab-navigation'
import { PrintPreviewWrapper } from '@/components/exam-results/common/print-preview-wrapper'
import { DiabeticExamForm } from '@/components/exam-results/diabetic/diabetic-exam-form'
import { HypertensionExamForm } from '@/components/exam-results/hypertension/hypertension-exam-form'
import { ComprehensiveExamForm } from '@/components/exam-results/comprehensive/comprehensive-exam-form'
import { RecentExamsListSupabase } from '@/components/exam-results/recent-exams/recent-exams-list-supabase'
import { 
  getDiabeticRetinopathyInfo,
  getDiabeticRetinopathyPlan,
  getHypertensionRetinopathyInfo,
  getHypertensionRetinopathyPlan,
  getHypertensionFundusFindings,
  getComprehensiveRiskInfo
} from '@/lib/exam-results-utils'
import { saveExamResult, getExamResultById } from '@/lib/supabase-storage'
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider'
import { useAuth } from '@clerk/nextjs'
// import type { Tables } from '@/types/supabase'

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
    comprehensiveFinding: string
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
    sono: string
  }
}

export default function ExamResultsPage() {
  const { supabase, isLoading: authLoading } = useSupabaseAuth()
  const { isSignedIn } = useAuth()
  const [selectedType, setSelectedType] = useState<ExamType>(null)
  const [_loading, setLoading] = useState(false)
  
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
        stage: hypertensionInfo.message.split(' — ')[0],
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

  // 새로운 인쇄 함수 - Supabase에 저장 후 인쇄
  const handlePrint = async (type: ExamType) => {
    if (!type || !isSignedIn || !supabase) return;
    
    let data;
    let patientId = '';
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
    
    // TODO: 환자 선택 기능이 추가되면 실제 patient_id를 사용
    // 현재는 임시로 생성
    patientId = 'temp-patient-' + Date.now();
    
    // 인쇄 시 Supabase에 저장
    try {
      setLoading(true);
      console.group('[ExamResultsPage] Saving exam result for print');
      
      const examData = {
        patient_id: patientId,
        exam_date: data.examDate,
        exam_type: type as 'diabetes' | 'hypertension' | 'comprehensive',
        common_data: {
          od_visual_acuity: data.vision.od.naked,
          od_corrected_visual: data.vision.od.corrected,
          os_visual_acuity: data.vision.os.naked,
          os_corrected_visual: data.vision.os.corrected,
          od_iop: parseFloat(data.iop.od) || undefined,
          os_iop: parseFloat(data.iop.os) || undefined,
          comment: '',
          recommendation: ''
        },
        specific_data: {}
      };

      // 검사 타입별 특화 데이터 추가
      switch (type) {
        case 'diabetic':
          examData.specific_data = {
            od_stage: (data as DiabeticData).fundus.od.stage,
            os_stage: (data as DiabeticData).fundus.os.stage,
            summary_stage: (data as DiabeticData).summary.stage,
            follow_up: (data as DiabeticData).summary.followUp
          };
          break;
        case 'hypertension':
          examData.specific_data = {
            od_stage: (data as HypertensionData).fundus.od.stage,
            os_stage: (data as HypertensionData).fundus.os.stage,
            summary_stage: (data as HypertensionData).summary.stage,
            blood_pressure_target: (data as HypertensionData).summary.bloodPressureTarget,
            follow_up: (data as HypertensionData).summary.followUp
          };
          break;
        case 'comprehensive':
          const compData = data as ComprehensiveData;
          examData.specific_data = {
            risk_level: compData.summary.riskLevel,
            main_findings: compData.summary.mainFindings,
            follow_up: compData.summary.followUp,
            comprehensive_finding: compData.summary.comprehensiveFinding,
            basic_refraction: compData.basicExam.refraction,
            basic_external_eye: compData.basicExam.externalEye,
            basic_lens: compData.basicExam.lens,
            basic_fundus: compData.basicExam.fundus,
            detailed_topography: compData.detailedExam.topography,
            detailed_oct: compData.detailedExam.oct,
            detailed_visual_field: compData.detailedExam.visualField,
            detailed_sono: compData.detailedExam.sono
          };
          break;
      }

      const result = await saveExamResult(examData);
      
      // 저장 완료 후 커스텀 이벤트 발생
      window.dispatchEvent(new Event('examSaved'));
      console.log('Exam result saved successfully:', result);
      console.groupEnd();
    } catch (error) {
      console.error('Failed to save exam result:', error);
      console.groupEnd();
      // 저장 실패해도 인쇄는 진행
    } finally {
      setLoading(false);
    }
    
    // 데이터를 URL 파라미터로 전달
    const encodedData = encodeURIComponent(JSON.stringify(data));
    window.open(`/exam-results/print/${type}?data=${encodedData}`, '_blank');
  };

  // 최근 검진 선택 시 폼 채우기
  const handleSelectRecentExam = useCallback(async (exam: Tables<'exam_common'> & { patients: { patient_name: string; birth_date: string } }) => {
    console.group('[ExamResultsPage] Loading exam data');
    console.log('Selected exam:', exam);
    const examId = exam.id;
    
    try {
      setLoading(true);
      const examData = await getExamResultById(examId);
      
      // ExamWithDetails 타입으로 안전하게 캐스팅
      const exam = examData as ExamWithDetails;
      console.log('Loaded exam data:', exam);
      
      // 검진 타입 설정
      setSelectedType(exam.exam_type as ExamType);
      
      // 환자 정보와 공통 데이터 설정
      const commonInfo: PatientInfo = {
        name: exam.patients.patient_name,
        birthDate: exam.patients.birth_date,
        examDate: exam.exam_date,
        doctorName: '이동은' // TODO: created_by에서 의사 정보 가져오기
      };
      
      const visionData = {
        od: {
          naked: exam.od_visual_acuity || '',
          corrected: exam.od_corrected_visual || ''
        },
        os: {
          naked: exam.os_visual_acuity || '',
          corrected: exam.os_corrected_visual || ''
        }
      };
      
      const iopData = {
        od: exam.od_iop?.toString() || '',
        os: exam.os_iop?.toString() || ''
      };
      
      // 검사 타입별 데이터 설정
      switch (exam.exam_type) {
        case 'diabetes':
          if (exam.diabetic_retinopathy_exam) {
            const diabeticExam = exam.diabetic_retinopathy_exam;
            // 기본값 설정 - 실제 데이터베이스에는 stage 정보만 있음
            const stageInfo = getDiabeticRetinopathyInfo(
              diabeticExam.od_stage || '정상',
              diabeticExam.os_stage || '정상'
            );
            
            setDiabeticData({
              ...commonInfo,
              vision: visionData,
              iop: iopData,
              summary: {
                stage: stageInfo.message || '경증 비증식 당뇨망막병증',
                followUp: stageInfo.followUp || '6개월'
              },
              fundus: {
                od: { stage: diabeticExam.od_stage || '', additional: '—' },
                os: { stage: diabeticExam.os_stage || '', additional: '—' }
              }
            });
          }
          break;
          
        case 'hypertension':
          if (exam.hypertension_retinopathy_exam) {
            const hypertensionExam = exam.hypertension_retinopathy_exam;
            // 기본값 설정 - 실제 데이터베이스에는 stage 정보만 있음
            const stageInfo = getHypertensionRetinopathyInfo(
              hypertensionExam.od_stage || '정상',
              hypertensionExam.os_stage || '정상'
            );
            
            setHypertensionData({
              ...commonInfo,
              vision: visionData,
              iop: iopData,
              summary: {
                stage: stageInfo.message || '1기 고혈압망막병증',
                bloodPressureTarget: stageInfo.bloodPressureTarget || '130/80',
                followUp: stageInfo.followUp || '6개월'
              },
              fundus: {
                od: { stage: hypertensionExam.od_stage || '', additional: '—' },
                os: { stage: hypertensionExam.os_stage || '', additional: '—' }
              }
            });
          }
          break;
          
        case 'comprehensive':
          if (exam.comprehensive_eye_exam) {
            const comprehensiveExam = exam.comprehensive_eye_exam;
            // additional_tests JSON 필드에서 데이터 추출
            const additionalTests = comprehensiveExam.additional_tests as Record<string, any> || {};
            
            setComprehensiveData({
              ...commonInfo,
              vision: visionData,
              iop: iopData,
              summary: {
                riskLevel: comprehensiveExam.risk_level || '정상',
                mainFindings: additionalTests.main_findings || '특이 소견 없음',
                followUp: additionalTests.follow_up || '12개월',
                comprehensiveFinding: additionalTests.comprehensive_finding || ''
              },
              basicExam: {
                refraction: additionalTests.basic_refraction || '정상',
                externalEye: additionalTests.basic_external_eye || '정상',
                lens: additionalTests.basic_lens || '투명',
                fundus: additionalTests.basic_fundus || '정상'
              },
              detailedExam: {
                topography: additionalTests.detailed_topography || '정상',
                oct: additionalTests.detailed_oct || '정상',
                visualField: additionalTests.detailed_visual_field || '정상',
                sono: additionalTests.detailed_sono || '정상'
              }
            });
          }
          break;
      }
      
      console.log('Form data updated successfully');
    } catch (error) {
      console.error('Failed to load exam data:', error);
      alert('검진 결과를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">로그인이 필요합니다.</div>
      </div>
    );
  }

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
      
      {/* 최근 작성 내역 - Supabase 버전 */}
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
            previewId="diabetic-preview"
          >
            {renderDiabeticPreview()}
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
            previewId="hypertension-preview"
          >
            {renderHypertensionPreview()}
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
            previewId="comprehensive-preview"
            scale={0.8}
          >
            {renderComprehensivePreview()}
          </PrintPreviewWrapper>
        </div>
      </div>
    </div>
  )

  const renderDiabeticPreview = () => (
    <div id="diabetic-preview" className="bg-white p-8 space-y-6">
      <div className="max-w-[18cm] mx-auto bg-white">
        {/* Header with gradient background */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200 p-6 pb-8 rounded-t-xl mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-gray-800 mb-1">당뇨망막병증 검진 결과</h1>
              <p className="text-xl text-gray-600">검사일: {diabeticData.examDate}</p>
            </div>
            <div className="text-right">
              {/* 불필요한 텍스트 제거 */}
            </div>
          </div>
        </header>

        {/* Executive Summary with visual enhancement */}
        <section className="mt-4 mb-8">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-r-lg p-6 shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">검진 결과 요약</h2>
                <ul className="space-y-2 text-xl">
                  <li className="flex items-start">
                    <span className="bullet-point text-green-600 mr-2 mt-0.5 pl-4"></span>
                    <span><span className="font-semibold text-gray-700">{getDiabeticRetinopathyInfo(diabeticData.fundus.od.stage, diabeticData.fundus.os.stage).message}</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-blue-600 mr-2 mt-0.5 pl-4"></span>
                    <span>혈당·혈압·지질을 꾸준히 관리하시면 진행을 늦출 수 있습니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-orange-600 mr-2 mt-0.5 pl-4"></span>
                    <span><strong className="text-orange-700">{getDiabeticRetinopathyInfo(diabeticData.fundus.od.stage, diabeticData.fundus.os.stage).followUp} 후</strong> 안저 검사를 통해 변화 여부를 다시 확인하세요</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Patient Info Card */}
        <section className="mb-1">
          <div className="bg-gray-50 rounded-lg p-2 border border-gray-200">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">환자명</span>
                <span className="text-xl font-bold text-gray-800">{diabeticData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">생년월일</span>
                <span className="text-xl font-bold text-gray-800">{diabeticData.birthDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">검사일</span>
                <span className="text-xl font-bold text-gray-800">{diabeticData.examDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">담당의</span>
                <span className="text-xl font-bold text-gray-800">{diabeticData.doctorName}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & IOP with Icons */}
        <section className="mb-1">
          <div className="grid grid-cols-2 gap-2">
            {/* Vision Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
              <div className="flex items-center mb-1">
                <svg className="w-6 h-6 text-blue-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">시력 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">나안</th>
                    <th className="pb-2 text-center text-xl text-gray-600">교정</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center">{diabeticData.vision.od.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{diabeticData.vision.od.corrected}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center">{diabeticData.vision.os.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{diabeticData.vision.os.corrected}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            {/* IOP Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">안압 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">측정값</th>
                    <th className="pb-2 text-center text-xl text-gray-600">정상범위</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{diabeticData.iop.od} mmHg</td>
                    <td className="py-2 text-xl text-center text-gray-500" rowSpan={2}>10-21 mmHg</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{diabeticData.iop.os} mmHg</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Fundus Exam with Stage Visualization */}
        <section className="mb-2">
          <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
            <div className="flex items-center mb-1">
              <svg className="w-6 h-6 text-purple-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 className="text-2xl font-bold text-gray-800">안저 검사 결과</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-xl font-medium text-gray-700 mr-3">우안</span>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xl font-semibold">
                    {diabeticData.fundus.od.stage}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-xl font-medium text-gray-700 mr-3">좌안</span>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xl font-semibold">
                    {diabeticData.fundus.os.stage}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recommendations & Plan Combined */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 border border-orange-200">
            <h3 className="text-3xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-6 h-6 text-orange-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              권고사항 및 향후 계획
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xl font-semibold text-gray-700 mb-2">필수 관리사항</h4>
                <ol className="space-y-2 text-xl">
                  <li className="flex items-start">
                    <span className="font-bold text-orange-600 mr-2">1.</span>
                    <span>혈당·혈압·지질을 목표 범위로 관리</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-orange-600 mr-2">2.</span>
                    <span>{getDiabeticRetinopathyInfo(diabeticData.fundus.od.stage, diabeticData.fundus.os.stage).followUp} 후 안저 검사 예약</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-orange-600 mr-2">3.</span>
                    <span>시력 저하·비문증·광시증 시 즉시 내원</span>
                  </li>
                </ol>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-700 mb-2">종합 소견</h4>
                <p className="text-xl text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{__html: getDiabeticRetinopathyPlan(diabeticData.fundus.od.stage, diabeticData.fundus.os.stage).replace(/\*\*(.*?)\*\*/g, '<strong class="text-orange-700">$1</strong>')}}></p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer with unified logo */}
        <footer className="mt-auto pt-6 border-t-2 border-gray-200">
          <div className="flex justify-between items-end">
            <div className="flex items-center space-x-3">
              <Image src="/assets/logos/lee_eye_symbol.png" alt="이안과의원" width={48} height={48} className="object-contain" />
              <div>
                <div className="font-bold text-xl text-gray-800">이안과의원</div>
                <div className="text-lg text-gray-600">부산광역시 연제구 반송로 30, 석산빌딩 5~8층</div>
                <div className="text-lg text-gray-600">Tel. 051-866-7592~4</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg text-gray-500 mb-1">발행일: {diabeticData.examDate}</div>
              <div className="text-xl font-semibold text-gray-700">{diabeticData.doctorName}</div>
              <div className="mt-2 pt-1 border-t border-gray-400 w-24 ml-auto"></div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )

  const renderHypertensionPreview = () => (
    <div id="hypertension-preview" className="bg-white p-8 space-y-6">
      <div className="max-w-[18cm] mx-auto bg-white">
        {/* Header with gradient background */}
        <header className="bg-gradient-to-r from-purple-50 to-pink-50 border-b-2 border-purple-200 p-6 pb-8 rounded-t-xl mb-8 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-gray-800 mb-1">고혈압망막병증 검진 결과</h1>
              <p className="text-xl text-gray-600">검사일: {hypertensionData.examDate}</p>
            </div>
            <div className="text-right">
              {/* 불필요한 텍스트 제거 */}
            </div>
          </div>
        </header>

        {/* Executive Summary with visual enhancement */}
        <section className="mt-4 mb-8">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-r-lg p-6 shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">검진 결과 요약</h2>
                <ul className="space-y-2 text-xl">
                  <li className="flex items-start">
                    <span className="bullet-point text-green-600 mr-2 mt-0.5 pl-4"></span>
                    <span><span className="font-semibold text-gray-700">{getHypertensionRetinopathyInfo(hypertensionData.fundus.od.stage, hypertensionData.fundus.os.stage).message}</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-blue-600 mr-2 mt-0.5 pl-4"></span>
                    <span>혈압을 <strong className="text-blue-700">{hypertensionData.summary.bloodPressureTarget} mmHg</strong> 미만으로 유지하시면 진행을 늦출 수 있습니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-orange-600 mr-2 mt-0.5 pl-4"></span>
                    <span><strong className="text-orange-700">{hypertensionData.summary.followUp} 후</strong> 안저 검사로 변화 여부를 다시 확인하세요</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Patient Info Card */}
        <section className="mb-8">
          <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">환자명</span>
                <span className="text-xl font-bold text-gray-800">{hypertensionData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">생년월일</span>
                <span className="text-xl font-bold text-gray-800">{hypertensionData.birthDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">검사일</span>
                <span className="text-xl font-bold text-gray-800">{hypertensionData.examDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">담당의</span>
                <span className="text-xl font-bold text-gray-800">{hypertensionData.doctorName}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Fundus Result with Stage Visualization */}
        <section className="mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
            <div className="flex items-center mb-4">
              <svg className="w-6 h-6 text-purple-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 className="text-2xl font-bold text-gray-800">안저 검사 결과</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-lg font-medium text-gray-700 mr-3">우안</span>
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xl font-semibold">
                    {hypertensionData.fundus.od.stage}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-lg font-medium text-gray-700 mr-3">좌안</span>
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xl font-semibold">
                    {hypertensionData.fundus.os.stage}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-purple-50 rounded-lg">
              <p className="text-xl text-gray-700">
                <span className="font-medium">소견:</span> {getHypertensionFundusFindings(hypertensionData.fundus.od.stage, hypertensionData.fundus.os.stage)}
              </p>
            </div>
          </div>
        </section>

        {/* Vision & IOP with Icons */}
        <section className="mb-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Vision Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-blue-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">시력 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">나안</th>
                    <th className="pb-2 text-center text-xl text-gray-600">교정</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center">{hypertensionData.vision.od.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{hypertensionData.vision.od.corrected}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center">{hypertensionData.vision.os.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{hypertensionData.vision.os.corrected}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            {/* IOP Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">안압 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">측정값</th>
                    <th className="pb-2 text-center text-xl text-gray-600">정상범위</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{hypertensionData.iop.od} mmHg</td>
                    <td className="py-2 text-xl text-center text-gray-500" rowSpan={2}>10-21 mmHg</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{hypertensionData.iop.os} mmHg</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Recommendations */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">3. 권고 사항</h2>
          <ol className="list-decimal pl-6 space-y-1 text-xl">
            <li>혈압을 꾸준히 관리해 <strong>{hypertensionData.summary.bloodPressureTarget}&nbsp;mmHg</strong> 미만을 유지하세요.</li>
            <li>{hypertensionData.summary.followUp} 후 안저 검사를 예약해 변화 여부를 확인하세요.</li>
            <li>시력 변화·점이나 번쩍임이 느껴지면 바로 내원하세요.</li>
          </ol>
        </section>

        {/* Integrated Plan */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">4. 통합 해석 &amp; 향후 계획</h2>
          <p className="pl-4 text-xl" dangerouslySetInnerHTML={{__html: getHypertensionRetinopathyPlan(hypertensionData.fundus.od.stage, hypertensionData.fundus.os.stage)}}></p>
        </section>

        {/* Footer */}
        <footer className="mt-auto pt-6 border-t-2 border-gray-200">
          <div className="flex justify-between items-end">
            <div className="flex items-center space-x-3">
              <Image src="/assets/logos/lee_eye_symbol.png" alt="이안과의원" width={48} height={48} className="object-contain" />
              <div>
                <div className="font-bold text-xl text-gray-800">이안과의원</div>
                <div className="text-lg text-gray-600">부산광역시 연제구 반송로 30, 석산빌딩 5~8층</div>
                <div className="text-lg text-gray-600">Tel. 051-866-7592~4</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-base text-gray-500 mb-1">발행일: {hypertensionData.examDate}</div>
              <div className="text-lg font-semibold text-gray-700">{hypertensionData.doctorName}</div>
              <div className="mt-2 pt-1 border-t border-gray-400 w-24 ml-auto"></div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )

  const renderComprehensivePreview = () => (
    <div id="comprehensive-preview" className="bg-white p-8 space-y-6">
      <div className="max-w-[18cm] mx-auto bg-white">
        <header className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b-2 border-teal-200 p-6 pb-8 rounded-t-xl mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-gray-800 mb-1">눈 종합검사 결과</h1>
              <p className="text-xl text-gray-600">검사일: {comprehensiveData.examDate}</p>
            </div>
            <div className="text-right">
              {/* 불필요한 텍스트 제거 */}
            </div>
          </div>
        </header>

        {/* Executive Summary with visual enhancement */}
        <section className="mt-4 mb-8">
          <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border-l-4 border-teal-500 rounded-r-lg p-6 shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">검진 결과 요약</h2>
                <ul className="space-y-2 text-xl">
                  <li className="flex items-start">
                    <span className="bullet-point text-teal-600 mr-2 mt-0.5 pl-4"></span>
                    <span><span className="font-semibold text-gray-700">{comprehensiveData.summary.riskLevel} - {getComprehensiveRiskInfo(comprehensiveData.summary.riskLevel).summary.split(' — ')[1]}</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-blue-600 mr-2 mt-0.5 pl-4"></span>
                    <span>주요 이상: {comprehensiveData.summary.mainFindings}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bullet-point text-orange-600 mr-2 mt-0.5 pl-4"></span>
                    <span>종합 소견: <strong className="text-orange-700">{comprehensiveData.summary.comprehensiveFinding}</strong></span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Patient Info Card */}
        <section className="mb-8">
          <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">환자명</span>
                <span className="text-xl font-bold text-gray-800">{comprehensiveData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">생년월일</span>
                <span className="text-xl font-bold text-gray-800">{comprehensiveData.birthDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">검사일</span>
                <span className="text-xl font-bold text-gray-800">{comprehensiveData.examDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">담당의</span>
                <span className="text-xl font-bold text-gray-800">{comprehensiveData.doctorName}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & IOP with Icons */}
        <section className="mb-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Vision Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-blue-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">시력 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">나안</th>
                    <th className="pb-2 text-center text-xl text-gray-600">교정</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center">{comprehensiveData.vision.od.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{comprehensiveData.vision.od.corrected}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center">{comprehensiveData.vision.os.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{comprehensiveData.vision.os.corrected}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            {/* IOP Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">안압 검사</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 text-left text-xl text-gray-600">구분</th>
                    <th className="pb-2 text-center text-xl text-gray-600">측정값</th>
                    <th className="pb-2 text-center text-xl text-gray-600">정상범위</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-xl font-medium text-gray-700">우안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{comprehensiveData.iop.od} mmHg</td>
                    <td className="py-2 text-xl text-center text-gray-500" rowSpan={2}>10-21 mmHg</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{comprehensiveData.iop.os} mmHg</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Basic & Detailed Exams with Cards */}
        <section className="mb-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Basic Exam Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-indigo-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">기본 검사</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">굴절검사</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.basicExam.refraction}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">외안부</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.basicExam.externalEye}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">수정체</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.basicExam.lens}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">안저</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.basicExam.fundus}</span>
                </div>
              </div>
            </div>

            {/* Detailed Exam Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-purple-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">정밀 검사</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">각막지형도</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.detailedExam.topography}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">망막단층촬영</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.detailedExam.oct}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">시야검사</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.detailedExam.visualField}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">초음파</span>
                  <span className="text-xl text-gray-600">{comprehensiveData.detailedExam.sono}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recommendations & Plan Combined */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-lg p-6 border border-cyan-200">
            <h3 className="text-3xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-6 h-6 text-cyan-600 mr-2 exam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              권고사항 및 향후 계획
            </h3>
            <div className="bg-white/50 rounded-lg p-5">
              <h4 className="text-lg font-semibold text-gray-700 mb-3">위험도 평가: <span className="text-cyan-700">{comprehensiveData.summary.riskLevel}</span></h4>
              <ol className="space-y-2 text-lg">
                {comprehensiveData.summary.riskLevel === '정상' && (
                  <>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">1.</span>
                      <span>정기적인 눈 건강 검진을 유지하세요</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">2.</span>
                      <span>{comprehensiveData.summary.followUp} 후 간단한 시력·안압·안저 검사 권장</span>
                    </li>
                  </>
                )}
                {comprehensiveData.summary.riskLevel === '경미한' && (
                  <>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">1.</span>
                      <span>경미한 이상에 대한 주기적인 모니터링이 필요합니다</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">2.</span>
                      <span>{comprehensiveData.summary.followUp} 후 정밀 검사 권장</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">3.</span>
                      <span>증상 변화 시 즉시 내원하세요</span>
                    </li>
                  </>
                )}
                {comprehensiveData.summary.riskLevel === '중등도' && (
                  <>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">1.</span>
                      <span>적극적인 치료 계획 수립이 필요합니다</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">2.</span>
                      <span>{comprehensiveData.summary.followUp} 후 반드시 재검하세요</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">3.</span>
                      <span>전문의와 상의하여 치료 방향을 결정하세요</span>
                    </li>
                  </>
                )}
                {comprehensiveData.summary.riskLevel === '심각한' && (
                  <>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">1.</span>
                      <span>즉각적인 치료가 필요한 상태입니다</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">2.</span>
                      <span>{comprehensiveData.summary.followUp}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold text-cyan-600 mr-2">3.</span>
                      <span>가능한 빠른 시일 내에 정밀 검사 및 치료를 시작하세요</span>
                    </li>
                  </>
                )}
              </ol>
            </div>
          </div>
        </section>

        {/* Footer with unified logo */}
        <footer className="mt-auto pt-6 border-t-2 border-gray-200">
          <div className="flex justify-between items-end">
            <div className="flex items-center space-x-3">
              <Image src="/assets/logos/lee_eye_symbol.png" alt="이안과의원" width={48} height={48} className="object-contain" />
              <div>
                <div className="font-bold text-xl text-gray-800">이안과의원</div>
                <div className="text-lg text-gray-600">부산광역시 연제구 반송로 30, 석산빌딩 5~8층</div>
                <div className="text-lg text-gray-600">Tel. 051-866-7592~4</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl text-gray-500 mb-1">발행일: {comprehensiveData.examDate}</div>
              <div className="text-2xl font-semibold text-gray-700">{comprehensiveData.doctorName}</div>
              <div className="mt-2 pt-1 border-t border-gray-400 w-24 ml-auto"></div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )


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
  )
}