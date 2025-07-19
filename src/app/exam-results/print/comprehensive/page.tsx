'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

interface ComprehensiveData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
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

function ComprehensivePrintContent() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<ComprehensiveData | null>(null)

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

  const riskColors: Record<string, string> = {
    '정상': 'text-green-600',
    '경미한': 'text-yellow-600',
    '중등도': 'text-orange-600',
    '심각한': 'text-red-600'
  }

  const riskBgColors: Record<string, string> = {
    '정상': 'bg-green-50 border-green-300',
    '경미한': 'bg-yellow-50 border-yellow-300',
    '중등도': 'bg-orange-50 border-orange-300',
    '심각한': 'bg-red-50 border-red-300'
  }

  return (
    <div className="bg-white p-8 space-y-6">
      <div className="max-w-[18cm] mx-auto bg-white">
        {/* Header with gradient background */}
        <header className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b-2 border-indigo-200 p-6 rounded-t-xl mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-gray-800 mb-1">눈종합검진 결과</h1>
              <p className="text-xl text-gray-600">검사일: {data.examDate}</p>
            </div>
          </div>
        </header>

        {/* Overall Risk Assessment */}
        <section className="mb-8">
          <div className={`border-2 rounded-lg p-6 ${riskBgColors[data.summary.riskLevel]}`}>
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  data.summary.riskLevel === '정상' ? 'bg-green-500' :
                  data.summary.riskLevel === '경미한' ? 'bg-yellow-500' :
                  data.summary.riskLevel === '중등도' ? 'bg-orange-500' :
                  'bg-red-500'
                }`}>
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">눈종합검진 결과: 
                  <span className={`ml-2 ${riskColors[data.summary.riskLevel]}`}>
                    {data.summary.riskLevel}
                  </span>
                </h2>
                <p className="text-xl text-gray-700">
                  {data.summary.comprehensiveFinding}
                </p>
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

        {/* Vision & IOP */}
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

        {/* Basic & Detailed Exam Results */}
        <section className="mb-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Basic Exam Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">기본 검사</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">굴절검사</span>
                  <span className="text-xl text-gray-600">{data.basicExam.refraction}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">외안부</span>
                  <span className="text-xl text-gray-600">{data.basicExam.externalEye}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">수정체</span>
                  <span className="text-xl text-gray-600">{data.basicExam.lens}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">안저</span>
                  <span className="text-xl text-gray-600">{data.basicExam.fundus}</span>
                </div>
              </div>
            </div>
            
            {/* Detailed Exam Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-indigo-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-800">정밀 검사</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">각막지형도</span>
                  <span className="text-xl text-gray-600">{data.detailedExam.topography}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">망막단층촬영</span>
                  <span className="text-xl text-gray-600">{data.detailedExam.oct}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">시야검사</span>
                  <span className="text-xl text-gray-600">{data.detailedExam.visualField}</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xl font-medium text-gray-700">초음파</span>
                  <span className="text-xl text-gray-600">{data.detailedExam.sono}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comprehensive Plan */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
            <h3 className="text-3xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-6 h-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              종합 권고사항
            </h3>
            <ol className="space-y-2 text-xl">
              {data.summary.riskLevel === '정상' && (
                <>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">1.</span>
                    <span>정기적인 눈 건강 검진을 유지하세요</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">2.</span>
                    <span>{data.summary.followUp} 후 간단한 시력·안압·안저 검사 권장</span>
                  </li>
                </>
              )}
              {data.summary.riskLevel === '경미한' && (
                <>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">1.</span>
                    <span>경미한 이상에 대한 주기적인 모니터링이 필요합니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">2.</span>
                    <span>{data.summary.followUp} 후 정밀 검사 권장</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">3.</span>
                    <span>증상 변화 시 즉시 내원하세요</span>
                  </li>
                </>
              )}
              {data.summary.riskLevel === '중등도' && (
                <>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">1.</span>
                    <span>적극적인 치료 계획 수립이 필요합니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">2.</span>
                    <span>{data.summary.followUp} 후 반드시 재검하세요</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">3.</span>
                    <span>전문의와 상의하여 치료 방향을 결정하세요</span>
                  </li>
                </>
              )}
              {data.summary.riskLevel === '심각한' && (
                <>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">1.</span>
                    <span>즉각적인 치료가 필요한 상태입니다</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">2.</span>
                    <span>{data.summary.followUp}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">3.</span>
                    <span>가능한 빠른 시일 내에 정밀 검사 및 치료를 시작하세요</span>
                  </li>
                </>
              )}
            </ol>
          </div>
        </section>

        {/* Footer */}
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
            background: #e0f2fe !important;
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
          .space-y-3 > * + * { margin-top: 0.375rem !important; }
          .space-y-4 > * + * { margin-top: 0.5rem !important; }
          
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

export default function ComprehensivePrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">데이터를 로드하는 중...</div>}>
      <ComprehensivePrintContent />
    </Suspense>
  )
}