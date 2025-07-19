'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { 
  getDiabeticRetinopathyInfo, 
  getDiabeticRetinopathyPlan 
} from '@/lib/exam-results-utils'

interface DiabeticData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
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

function DiabeticPrintContent() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<DiabeticData | null>(null)

  useEffect(() => {
    // URL 파라미터에서 데이터 가져오기
    const encodedData = searchParams.get('data')
    if (encodedData) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(encodedData))
        setData(decodedData)
      } catch (error) {
        console.error('Failed to parse data:', error)
      }
    }
  }, [searchParams])

  useEffect(() => {
    // 데이터가 로드되면 자동으로 인쇄
    if (data) {
      setTimeout(() => {
        window.print()
        // 인쇄 후 창 닫기
        setTimeout(() => {
          window.close()
        }, 1000)
      }, 500)
    }
  }, [data])

  if (!data) {
    return <div className="p-8 text-center">데이터를 로드하는 중...</div>
  }

  return (
    <div className="bg-white p-8 space-y-6">
      <div className="max-w-[18cm] mx-auto bg-white">
        {/* Header with gradient background */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200 p-6 rounded-t-xl mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-gray-800 mb-1">당뇨망막병증 검진 결과</h1>
              <p className="text-xl text-gray-600">검사일: {data.examDate}</p>
            </div>
          </div>
        </header>

        {/* Executive Summary with visual enhancement */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-r-lg p-6 shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">당뇨망막병증 검진 결과</h2>
                <ul className="space-y-2 text-xl">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-600 rounded-full mr-2 mt-2"></span>
                    <span><span className="font-semibold text-gray-700">{getDiabeticRetinopathyInfo(data.fundus.od.stage, data.fundus.os.stage).message}</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mr-2 mt-2"></span>
                    <span>혈당·혈압·지질을 꾸준히 관리하시면 진행을 늦출 수 있습니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-orange-600 rounded-full mr-2 mt-2"></span>
                    <span><strong className="text-orange-700">{getDiabeticRetinopathyInfo(data.fundus.od.stage, data.fundus.os.stage).followUp} 후</strong> 안저 검사를 통해 변화 여부를 다시 확인하세요</span>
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
                <span className="text-xl font-bold text-gray-800">{data.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">생년월일</span>
                <span className="text-xl font-bold text-gray-800">{data.birthDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">검사일</span>
                <span className="text-xl font-bold text-gray-800">{data.examDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xl text-gray-600 font-medium">담당의</span>
                <span className="text-xl font-bold text-gray-800">{data.doctorName}</span>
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
                <svg className="w-6 h-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    <td className="py-2 text-xl text-center">{data.vision.od.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{data.vision.od.corrected}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center">{data.vision.os.naked}</td>
                    <td className="py-2 text-xl text-center font-bold text-blue-600">{data.vision.os.corrected}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            {/* IOP Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    <td className="py-2 text-xl text-center font-bold text-green-600">{data.iop.od} mmHg</td>
                    <td className="py-2 text-xl text-center text-gray-500" rowSpan={2}>10-21 mmHg</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-xl font-medium text-gray-700">좌안</td>
                    <td className="py-2 text-xl text-center font-bold text-green-600">{data.iop.os} mmHg</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Fundus Exam with Stage Visualization */}
        <section className="mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
            <div className="flex items-center mb-4">
              <svg className="w-6 h-6 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 className="text-2xl font-bold text-gray-800">안저 검사 결과</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-xl font-medium text-gray-700 mr-3">우안</span>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xl font-semibold">
                    {data.fundus.od.stage}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="text-xl font-medium text-gray-700 mr-3">좌안</span>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xl font-semibold">
                    {data.fundus.os.stage}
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
              <svg className="w-6 h-6 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    <span>{getDiabeticRetinopathyInfo(data.fundus.od.stage, data.fundus.os.stage).followUp} 후 안저 검사 예약</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-orange-600 mr-2">3.</span>
                    <span>시력 저하·비문증·광시증 시 즉시 내원</span>
                  </li>
                </ol>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-700 mb-2">종합 소견</h4>
                <p className="text-xl text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{__html: getDiabeticRetinopathyPlan(data.fundus.od.stage, data.fundus.os.stage).replace(/\*\*(.*?)\*\*/g, '<strong class="text-orange-700">$1</strong>')}}></p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer with unified logo */}
        <footer className="mt-auto pt-6 border-t-2 border-gray-200">
          <div className="flex justify-between items-end">
            <div className="flex items-center space-x-3">
              <img src="/assets/logos/lee_eye_symbol.png" alt="이안과의원" width={48} height={48} className="object-contain" />
              <div>
                <div className="font-bold text-xl text-gray-800">이안과의원</div>
                <div className="text-lg text-gray-600">부산광역시 연제구 반송로 30, 석산빌딩 5~8층</div>
                <div className="text-lg text-gray-600">Tel. 051-866-7592~4</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg text-gray-500 mb-1">발행일: {data.examDate}</div>
              <div className="text-xl font-semibold text-gray-700">{data.doctorName}</div>
              <div className="mt-2 pt-1 border-t border-gray-400 w-24 ml-auto"></div>
            </div>
          </div>
        </footer>
      </div>
      
      {/* 인쇄용 인라인 스타일 */}
      <style jsx>{`
        @media print {
          /* 페이지 설정 - 브라우저 헤더/푸터 제거 */
          @page {
            size: A4;
            margin: 0;  /* 브라우저 자동 헤더/푸터 제거 */
          }
          
          /* 기본 폰트 크기 */
          body {
            margin: 1.5cm;  /* 브라우저 헤더/푸터 제거 후 콘텐츠 여백 */
            padding: 0;
            font-size: 11pt;
          }
          
          /* 인쇄 시 텍스트 크기 조정 */
          .text-5xl { font-size: 24pt !important; }
          .text-3xl { font-size: 18pt !important; }
          .text-2xl { font-size: 14pt !important; }
          .text-xl { font-size: 12pt !important; }
          .text-lg { font-size: 11pt !important; }
          
          /* 헤더 인쇄 최적화 */
          header {
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
            background: #eff6ff !important;
            border-radius: 0 !important;
          }
          
          /* 인쇄 시 간격 축소 */
          .mb-8 { margin-bottom: 1rem !important; }
          .mb-4 { margin-bottom: 0.5rem !important; }
          .mb-3 { margin-bottom: 0.375rem !important; }
          .mb-2 { margin-bottom: 0.25rem !important; }
          .mb-1 { margin-bottom: 0.125rem !important; }
          .p-6 { padding: 0.75rem !important; }
          .p-5 { padding: 0.625rem !important; }
          .p-4 { padding: 0.5rem !important; }
          .space-y-2 > * + * { margin-top: 0.25rem !important; }
          
          /* 아이콘 크기 고정 */
          svg {
            width: 24px !important;
            height: 24px !important;
            max-width: 24px !important;
            max-height: 24px !important;
          }
          
          /* Footer 항상 표시 */
          footer {
            display: block !important;
            page-break-inside: avoid;
            margin-top: auto;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
          }
          
          /* 버튼 숨김 */
          button {
            display: none !important;
          }
          
          /* 최대 너비 유지 */
          .max-w-\\[18cm\\] {
            max-width: 18cm !important;
            margin: 0 auto;
          }
        }
      `}</style>
    </div>
  )
}

export default function DiabeticPrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">데이터를 로드하는 중...</div>}>
      <DiabeticPrintContent />
    </Suspense>
  )
}