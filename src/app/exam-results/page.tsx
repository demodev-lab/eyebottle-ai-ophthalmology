'use client'

import React, { useState, useEffect } from 'react'
import { Eye, Heart, Activity } from 'lucide-react'
import { useUser } from '@clerk/nextjs'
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
import { 
  getComprehensiveRiskInfo,
  getHypertensionRetinopathyInfo
} from '@/lib/exam-results-utils'
import { saveExamResult, saveExamResultToSupabase } from '@/lib/exam-results-storage'
import { getUserProfile } from '@/lib/supabase-storage'
import type { Tables } from '@/types/supabase'
// PDF 관련 import는 동적으로 로드하여 번들 크기 최적화

type ExamWithPatient = Tables<'exam_common'> & {
  patients: {
    patient_name: string
    birth_date: string
  }
  diabetic_retinopathy_exam?: Tables<'diabetic_retinopathy_exam'>[]
  hypertension_retinopathy_exam?: Tables<'hypertension_retinopathy_exam'>[]
  comprehensive_eye_exam?: Tables<'comprehensive_eye_exam'>[]
}

// 검진 타입 정의 (DB와 일치)
type ExamType = 'diabetes' | 'hypertension' | 'comprehensive' | null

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
  
  // Clerk 사용자 정보
  const { user, isSignedIn } = useUser()
  
  const [selectedType, setSelectedType] = useState<ExamType>(null)
  const [doctorName, setDoctorName] = useState<string>('')
  
  // 오늘 날짜 자동 설정
  const today = new Date().toISOString().split('T')[0]
  
  // 병원 정보 불러오기
  useEffect(() => {
    const loadDoctorName = async () => {
      try {
        const profile = await getUserProfile()
        if (profile?.doctor_name) {
          setDoctorName(profile.doctor_name)
        }
      } catch (error) {
        console.error('Failed to load doctor name:', error)
      }
    }
    
    if (isSignedIn) {
      loadDoctorName()
    }
  }, [isSignedIn])
  
  
  // 각 검진별 초기 데이터
  const [diabeticData, setDiabeticData] = useState<DiabeticData>({
    name: '',
    birthDate: '',
    examDate: today,
    doctorName: '',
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
      od: { stage: '경증 비증식 당뇨망막병증', additional: '' },
      os: { stage: '경증 비증식 당뇨망막병증', additional: '' }
    }
  })

  const [hypertensionData, setHypertensionData] = useState<HypertensionData>({
    name: '',
    birthDate: '',
    examDate: today,
    doctorName: '',
    summary: {
      stage: '1기 고혈압망막병증',
      bloodPressureTarget: '130/80',
      followUp: '6개월'
    },
    fundus: {
      od: { stage: '1기 고혈압망막병증', additional: '' },
      os: { stage: '1기 고혈압망막병증', additional: '' }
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
    doctorName: '',
    summary: {
      riskLevel: '정상',
      mainFindings: '특이사항 없음',
      followUp: '1년',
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


  // doctorName이 변경되면 모든 검진 데이터에 반영
  useEffect(() => {
    if (doctorName) {
      setDiabeticData(prevData => ({ ...prevData, doctorName }))
      setHypertensionData(prevData => ({ ...prevData, doctorName }))
      setComprehensiveData(prevData => ({ ...prevData, doctorName }))
    }
  }, [doctorName])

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

  // PDF 다운로드 함수
  const handlePDF = async (type: ExamType) => {
    if (!type) return;
    
    // 검진 타입별 데이터 가져오기
    let data;
    let fileName;
    
    switch (type) {
      case 'diabetes':
        data = diabeticData;
        fileName = `당뇨망막병증_${diabeticData.name}_${diabeticData.examDate}.pdf`;
        break;
      case 'hypertension':
        data = hypertensionData;
        fileName = `고혈압망막병증_${hypertensionData.name}_${hypertensionData.examDate}.pdf`;
        break;
      case 'comprehensive':
        data = comprehensiveData;
        fileName = `눈종합검진_${comprehensiveData.name}_${comprehensiveData.examDate}.pdf`;
        break;
      default:
        return;
    }
    
    // 필수 정보 검증
    if (!data.name || !data.birthDate) {
      alert('환자 이름과 생년월일을 모두 입력해주세요.');
      return;
    }
    
    try {
      // PDF 라이브러리와 컴포넌트를 동적으로 로드
      const [{ pdf }, { DiabeticReportPDF, HypertensionReportPDF, ComprehensiveReportPDF }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/components/pdf/exam-pdf')
      ]);
      
      let doc;
      switch (type) {
        case 'diabetes':
          doc = <DiabeticReportPDF data={data} />;
          break;
        case 'hypertension':
          doc = <HypertensionReportPDF data={data} />;
          break;
        case 'comprehensive':
          doc = <ComprehensiveReportPDF data={data} />;
          break;
      }
      
      // PDF 생성 및 다운로드
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('[handlePDF] PDF 생성 실패:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };

  // 인쇄 함수 - MyoCare 방식 적용
  const handlePrint = async (type: ExamType) => {
    console.log('[handlePrint] 인쇄 프로세스 시작, type:', type);
    if (!type) {
      console.warn('[handlePrint] 검진 타입이 지정되지 않음');
      return;
    }
    
    // 검진 타입별 데이터 가져오기
    let data;
    switch (type) {
      case 'diabetes':
        data = diabeticData;
        console.log('[handlePrint] diabeticData selected:', diabeticData);
        break;
      case 'hypertension':
        data = hypertensionData;
        console.log('[handlePrint] hypertensionData selected:', hypertensionData);
        break;
      case 'comprehensive':
        data = comprehensiveData;
        console.log('[handlePrint] comprehensiveData selected:', comprehensiveData);
        break;
      default:
        console.warn('[handlePrint] 알 수 없는 검진 타입:', type);
        return;
    }
    
    // data가 제대로 할당되었는지 확인
    if (!data) {
      console.warn('[handlePrint] 데이터 할당 실패');
      return;
    }
    
    // 필수 정보 검증
    if (!data.name || !data.birthDate) {
      console.log('[handlePrint] 필수 정보 검증 실패 - 환자명 또는 생년월일 미입력');
      console.log('[handlePrint] 현재 입력 상태:', { 
        name: data.name || '(미입력)', 
        birthDate: data.birthDate || '(미입력)'
      });
      alert('환자 이름과 생년월일을 모두 입력해주세요.');
      return;
    }
    console.log('[handlePrint] 데이터 검증 완료:', { name: data.name, birthDate: data.birthDate, type });
    
    // 로그인한 경우 Supabase에 저장
    if (isSignedIn && user) {
      try {
        await saveExamResultToSupabase(
          type,
          data.name,
          data.examDate,
          data.doctorName,
          data,
          user
        );
        window.dispatchEvent(new Event('examSaved'));
      } catch (error) {
        console.error('[handlePrint] 저장 실패:', error);
        // 저장 실패해도 인쇄는 진행
      }
    } else {
      // 로그인하지 않은 경우 LocalStorage에 저장
      try {
        await saveExamResult(
          type,
          data.name,
          data.examDate,
          data.doctorName,
          data
        );
      } catch (error) {
        console.error('[handlePrint] LocalStorage 저장 실패:', error);
      }
    }
    
    // MyoCare 방식의 직접 인쇄
    console.log('[handlePrint] 인쇄 시작');
    
    try {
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
      
      // 인쇄할 preview 요소 찾기
      let previewId = '';
      switch (type) {
        case 'diabetes':
          previewId = 'diabetic-preview';
          break;
        case 'hypertension':
          previewId = 'hypertension-preview';
          break;
        case 'comprehensive':
          previewId = 'comprehensive-preview';
          break;
      }
      
      const previewElement = document.getElementById(previewId);
      if (previewElement) {
        // 인쇄 전용 클래스 추가
        previewElement.classList.add('printing');
        previewElement.setAttribute('data-print-date', printDate);
      }
      
      // 추가 안전 여유 시간
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 직접 인쇄
      window.print();
      
      // 인쇄 후 클래스 제거
      setTimeout(() => {
        if (previewElement) {
          previewElement.classList.remove('printing');
        }
      }, 500);
      
    } catch (error) {
      console.error('[handlePrint] 인쇄 중 오류:', error);
      alert('인쇄 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  // 최근 검진 선택 시 폼 채우기
  const handleSelectRecentExam = (exam: ExamWithPatient) => {
    try {
      // 검진 타입 설정
      setSelectedType(exam.exam_type as ExamType);
      
      // 기본 데이터 준비
      const baseData = {
        name: exam.patients?.patient_name || '',
        birthDate: exam.patients?.birth_date || '',
        examDate: exam.exam_date || today,
        doctorName: doctorName || '',
      };

      switch (exam.exam_type) {
        case 'diabetes':
          const diabeticDetail = exam.diabetic_retinopathy_exam?.[0];
          setDiabeticData({
            ...baseData,
            summary: {
              stage: diabeticDetail?.od_stage || diabeticDetail?.os_stage || '경증 비증식 당뇨망막병증',
              followUp: '6개월',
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
              od: { stage: diabeticDetail?.od_stage || '경증 비증식 당뇨망막병증', additional: '' },
              os: { stage: diabeticDetail?.os_stage || '경증 비증식 당뇨망막병증', additional: '' },
            },
          });
          break;
        case 'hypertension':
          const hypertensionDetail = exam.hypertension_retinopathy_exam?.[0];
          const stageValue = hypertensionDetail?.od_stage || hypertensionDetail?.os_stage || '1';
          setHypertensionData({
            ...baseData,
            summary: {
              stage: `${stageValue}기 고혈압망막병증`,
              bloodPressureTarget: '130/80',
              followUp: '6개월',
            },
            fundus: {
              od: { stage: hypertensionDetail?.od_stage ? `${hypertensionDetail.od_stage}기 고혈압망막병증` : '1기 고혈압망막병증', additional: '' },
              os: { stage: hypertensionDetail?.os_stage ? `${hypertensionDetail.os_stage}기 고혈압망막병증` : '1기 고혈압망막병증', additional: '' },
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
          break;
        case 'comprehensive':
          const comprehensiveDetail = exam.comprehensive_eye_exam?.[0];
          setComprehensiveData({
            ...baseData,
            summary: {
              riskLevel: comprehensiveDetail?.risk_level || '정상',
              mainFindings: '특이사항 없음',
              followUp: '1년',
              comprehensiveFinding: exam.comment || '정기적인 검진을 통해 건강한 눈 상태를 유지하시기 바랍니다.',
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
              refraction: '정상',
              externalEye: '정상',
              lens: '투명',
              fundus: '정상',
            },
            detailedExam: {
              topography: '정상',
              oct: '정상',
              visualField: '정상',
              sono: '정상',
            },
          });
          break;
        default:
          break;
      }
    } catch {
      alert('검진 데이터를 불러올 수 없습니다.');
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
          onClick={() => setSelectedType('diabetes')}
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
              시력, 안압, 안저 등 종합적인 눈 건강 검사 결과서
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
      <h2 className="text-2xl font-bold mb-6 text-center print:hidden">당뇨망막병증 검진 결과 입력</h2>
      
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
            onPrint={() => handlePrint('diabetes')} 
            onPDF={() => handlePDF('diabetes')}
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
      <h2 className="text-2xl font-bold mb-6 text-center print:hidden">고혈압망막병증 검진 결과 입력</h2>
      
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
      <h2 className="text-2xl font-bold mb-6 text-center print:hidden">눈종합검진 결과 입력</h2>
      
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 relative exam-results-page print:bg-white print:min-h-0">
      {/* 통합 헤더 */}
      <StickyAppHeader 
        pageTitle="검진결과 작성"
        showDemoVideo={true}
        demoVideoUrl="https://youtu.be/viqOYiEOBNI?si=DCX41YBhlBs2GKgB"
        demoVideoTitle="검진결과 데모영상"
        customNavigation={<ExamTabNavigation selectedType={selectedType} onTypeChange={setSelectedType} />}
      />

      {/* 메인 콘텐츠 */}
      <main className="container mx-auto px-6 lg:px-8 py-8 print:p-0 print:m-0">
        {!selectedType && renderTemplateSelector()}
        
        {selectedType === 'diabetes' && renderDiabeticForm()}
        {selectedType === 'hypertension' && renderHypertensionForm()}
        {selectedType === 'comprehensive' && renderComprehensiveForm()}
      </main>
    </div>
  )}
