'use client'

import React from 'react'
import { Eye, Activity, User, AlertCircle, Stethoscope } from 'lucide-react'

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

interface ComprehensivePreviewProps {
  data: ComprehensiveData
}

export function ComprehensivePreview({ data }: ComprehensivePreviewProps) {
  // 위험도에 따른 색상 결정
  const getSeverityLevel = () => {
    const findings = data.summary.mainFindings?.toLowerCase() || ''
    if (findings.includes('심각') || findings.includes('위험')) return 'severe'
    if (findings.includes('중등도') || findings.includes('경계')) return 'moderate'
    if (findings.includes('경미') || findings.includes('약간')) return 'mild'
    return 'normal'
  }
  
  const severity = getSeverityLevel()

  return (
    <div id="comprehensive-preview" className="bg-white min-h-screen p-8 print:p-0">
      <div className="max-w-4xl mx-auto print:max-w-none">
        {/* 헤더 */}
        <header className="bg-gradient-to-r from-green-600 to-green-800 text-white rounded-t-lg p-8 shadow-lg print:bg-green-700 print:rounded-none">
          <h1 className="text-3xl font-bold mb-2">눈종합검사 결과 안내서</h1>
          <p className="text-green-100">검사일: {data.examDate || '미입력'}</p>
        </header>

        {/* 경영진 요약 */}
        <section className={`
          ${severity === 'normal' ? 'bg-green-50 border-green-300' : ''}
          ${severity === 'mild' ? 'bg-yellow-50 border-yellow-300' : ''}
          ${severity === 'moderate' ? 'bg-orange-50 border-orange-300' : ''}
          ${severity === 'severe' ? 'bg-red-50 border-red-300' : ''}
          border-2 rounded-lg p-6 -mt-4 mx-4 shadow-md relative z-10
        `}>
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <AlertCircle className={`mr-2 ${
              severity === 'normal' ? 'text-green-600' : 
              severity === 'mild' ? 'text-yellow-600' : 
              severity === 'moderate' ? 'text-orange-600' : 
              'text-red-600'
            }`} />
            요약
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span>{data.summary.riskLevel || '정상'} — 전반적 상태 양호</span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span>주요 이상: <strong>{data.summary.mainFindings || '특이사항 없음'}</strong></span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span><strong>{data.summary.followUp || '1년'}</strong> 후 간단한 시력·안압·안저 검사 권장</span>
            </li>
          </ul>
        </section>

        {/* 환자 정보 */}
        <section className="bg-gray-50 rounded-lg p-6 mt-6 shadow-md">
          <div className="flex items-center mb-4">
            <User className="text-gray-600 mr-2" />
            <h2 className="text-xl font-bold">환자 정보</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600">환자</p>
              <p className="font-semibold">{data.name || '미입력'}</p>
            </div>
            <div>
              <p className="text-gray-600">생년월일</p>
              <p className="font-semibold">{data.birthDate || '미입력'}</p>
            </div>
            <div>
              <p className="text-gray-600">검사기관</p>
              <p className="font-semibold">이안과의원</p>
            </div>
            <div>
              <p className="text-gray-600">판독의</p>
              <p className="font-semibold">{data.doctorName || '이안과의원'}</p>
            </div>
          </div>
        </section>

        {/* 시력 & 안압 */}
        <div className="grid grid-cols-2 gap-6 mt-6">
          <section className="bg-white rounded-lg p-6 shadow-md">
            <div className="flex items-center mb-4">
              <Eye className="text-blue-600 mr-2" />
              <h2 className="text-xl font-bold">시력</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">눈</th>
                  <th className="p-2 text-center">나안</th>
                  <th className="p-2 text-center">교정</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2">우안</td>
                  <td className="p-2 text-center">{data.vision.od.naked || '-'}</td>
                  <td className="p-2 text-center">{data.vision.od.corrected || '-'}</td>
                </tr>
                <tr>
                  <td className="p-2">좌안</td>
                  <td className="p-2 text-center">{data.vision.os.naked || '-'}</td>
                  <td className="p-2 text-center">{data.vision.os.corrected || '-'}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-md">
            <div className="flex items-center mb-4">
              <Activity className="text-green-600 mr-2" />
              <h2 className="text-xl font-bold">안압</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">눈</th>
                  <th className="p-2 text-center">안압 (mmHg)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2">우안</td>
                  <td className="p-2 text-center">{data.iop.od || '-'}</td>
                </tr>
                <tr>
                  <td className="p-2">좌안</td>
                  <td className="p-2 text-center">{data.iop.os || '-'}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        {/* 기본 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md">
          <div className="flex items-center mb-4">
            <Stethoscope className="text-purple-600 mr-2" />
            <h2 className="text-xl font-bold">기본 검사</h2>
          </div>
          <table className="w-full">
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-semibold bg-gray-50">굴절</td>
                <td className="p-3">{data.basicExam.refraction || '미입력'}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-semibold">외안부</td>
                <td className="p-3">{data.basicExam.externalEye || '미입력'}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-semibold bg-gray-50">수정체</td>
                <td className="p-3">{data.basicExam.lens || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">안저</td>
                <td className="p-3">{data.basicExam.fundus || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 권고 사항 */}
        <section className="bg-blue-50 rounded-lg p-6 mt-6 shadow-md border-2 border-blue-200">
          <h2 className="text-xl font-bold mb-4 text-blue-800">권고 사항</h2>
          <ol className="space-y-3">
            <li className="flex items-start">
              <span className="text-blue-600 font-bold mr-3">1.</span>
              <span>인공눈물 하루 4회 — 건성안 증상 지속 시 유지</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 font-bold mr-3">2.</span>
              <span><strong>{data.summary.followUp || '1년'}</strong> 후 간단한 시력·안압·안저 검사 권장</span>
            </li>
          </ol>
          {data.summary.comprehensiveFinding && (
            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="text-gray-700">{data.summary.comprehensiveFinding}</p>
            </div>
          )}
        </section>

        {/* 푸터 */}
        <footer className="mt-8 border-t pt-6 flex justify-between items-center text-gray-600">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">
              이
            </div>
            <div>
              <p className="font-bold text-gray-800">이안과의원</p>
              <p className="text-sm">부산광역시 연제구 반송로 30, 석산빌딩 5~8층</p>
              <p className="text-sm">Tel. 051-866-7592~4</p>
            </div>
          </div>
          <div className="text-sm text-right">
            <p>발행일: {data.examDate || new Date().toLocaleDateString('ko-KR')}</p>
          </div>
        </footer>
      </div>
    </div>
  )
}