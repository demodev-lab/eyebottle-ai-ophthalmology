'use client'

import React from 'react'
import { Eye, Activity, User, AlertCircle, Stethoscope } from 'lucide-react'
import { PrintFooter } from '@/components/print/common/PrintFooter'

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
    const riskLevel = data.summary.riskLevel
    if (riskLevel === '고위험') return 'severe'
    if (riskLevel === '주의') return 'mild'
    return 'normal'
  }
  
  const severity = getSeverityLevel()

  return (
    <div id="comprehensive-preview" className="bg-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* 제목 */}
        <div className="text-center py-6">
          <h1 className="text-3xl font-bold text-slate-800">눈종합검사 결과 안내서</h1>
          <p className="text-slate-600 mt-2">검사일: {data.examDate || '미입력'}</p>
        </div>

        {/* 경영진 요약 */}
        <section className={`
          ${severity === 'normal' ? 'bg-green-50 border-green-300' : ''}
          ${severity === 'mild' ? 'bg-yellow-50 border-yellow-300' : ''}
          ${severity === 'moderate' ? 'bg-orange-50 border-orange-300' : ''}
          ${severity === 'severe' ? 'bg-red-50 border-red-300' : ''}
          border-2 rounded-lg p-6 shadow-md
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
              <span>위험도: <strong>{data.summary.riskLevel || '정상'}</strong></span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span>주요 이상: <strong>{data.summary.mainFindings || '특이사항 없음'}</strong></span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span>
                {data.summary.riskLevel === '고위험' 
                  ? <><strong>검진 결과에 따른</strong> 즉각적인 치료 계획 수립 필요</>
                  : data.summary.riskLevel === '주의'
                  ? <><strong>{data.summary.followUp || '3-6개월'}</strong> 내 재검사로 경과 확인 필요</>
                  : <><strong>{data.summary.followUp || '1년'}</strong> 후 정기 검진으로 건강 상태 확인</>
                }
              </span>
            </li>
          </ul>
        </section>

        {/* 환자 정보 */}
        <section className="bg-gray-50 rounded-lg p-6 mt-6 shadow-md">
          <div className="flex items-center mb-4">
            <User className="text-gray-600 mr-2" />
            <h2 className="text-xl font-bold">환자 정보</h2>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            <div className="flex justify-between items-center border-b border-gray-200 pb-1">
              <span className="text-gray-600">환자</span>
              <span className="font-semibold text-right">{data.name || '미입력'}</span>
            </div>
            <div className="flex justify-between items-center border-b border-gray-200 pb-1">
              <span className="text-gray-600">생년월일</span>
              <span className="font-semibold text-right">{data.birthDate || '미입력'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">검사일</span>
              <span className="font-semibold text-right">{data.examDate || '미입력'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">판독의</span>
              <span className="font-semibold text-right">{data.doctorName || '미입력'}</span>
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

        {/* 정밀 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md">
          <div className="flex items-center mb-4">
            <Stethoscope className="text-indigo-600 mr-2" />
            <h2 className="text-xl font-bold">정밀 검사</h2>
          </div>
          <table className="w-full">
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-semibold bg-gray-50">각막지형도</td>
                <td className="p-3">{data.detailedExam.topography || '미입력'}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-semibold">OCT</td>
                <td className="p-3">{data.detailedExam.oct || '미입력'}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-semibold bg-gray-50">시야검사</td>
                <td className="p-3">{data.detailedExam.visualField || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">안구초음파</td>
                <td className="p-3">{data.detailedExam.sono || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 권고 사항 */}
        <section className="bg-blue-50 rounded-lg p-6 mt-6 shadow-md border-2 border-blue-200">
          <h2 className="text-xl font-bold mb-4 text-blue-800">권고 사항</h2>
          <ol className="space-y-3">
            {data.summary.riskLevel === '고위험' ? (
              <>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">1.</span>
                  <span>오늘 검진 결과를 바탕으로 <strong>추가 정밀 검사 일정 확인</strong></span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">2.</span>
                  <span>처방된 치료 계획 <strong>즉시 시행</strong></span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">3.</span>
                  <span>다음 내원 일정 확인 및 준수</span>
                </li>
              </>
            ) : data.summary.riskLevel === '주의' ? (
              <>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">1.</span>
                  <span>오늘 발견된 소견에 대해 <strong>{data.summary.followUp || '3-6개월'}</strong> 내 경과 관찰 예약</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">2.</span>
                  <span>증상 변화 시 조기 내원</span>
                </li>
                {data.basicExam.lens !== '투명' && (
                  <li className="flex items-start">
                    <span className="text-blue-600 font-bold mr-3">3.</span>
                    <span>처방된 약물이 있다면 규칙적 사용</span>
                  </li>
                )}
              </>
            ) : (
              <>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">1.</span>
                  <span>현재의 건강한 눈 상태 유지를 위한 생활 습관 지속</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">2.</span>
                  <span><strong>{data.summary.followUp || '1년'}</strong> 후 정기 검진 예약</span>
                </li>
              </>
            )}
          </ol>
          {data.summary.comprehensiveFinding && (
            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="text-gray-700">{data.summary.comprehensiveFinding}</p>
            </div>
          )}
        </section>

        {/* 인쇄용 Footer - 인쇄시에만 표시 */}
        <PrintFooter />
      </div>
    </div>
  )
}