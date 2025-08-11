'use client'

import { HypertensionData } from '@/types/exam-results'
import { Eye, Activity, User, FileText, AlertCircle } from 'lucide-react'
import { PrintFooter } from '@/components/print/common/PrintFooter'

interface HypertensionPreviewProps {
  data: HypertensionData
}

export function HypertensionPreview({ data }: HypertensionPreviewProps) {
  // 검진 단계에 따른 색상 결정
  const getSeverityLevel = () => {
    const stages = [data.fundus.od.stage, data.fundus.os.stage]
    if (stages.some(s => s?.includes('3기') || s?.includes('4기'))) return 'severe'
    if (stages.some(s => s?.includes('2기'))) return 'moderate'
    if (stages.some(s => s?.includes('1기'))) return 'mild'
    return 'normal'
  }
  
  const severity = getSeverityLevel()

  return (
    <div id="hypertension-preview" className="bg-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* 제목 */}
        <div className="text-center py-6">
          <h1 className="text-3xl font-bold text-slate-800">고혈압망막병증 검진 결과 안내</h1>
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
              <span>현재 단계: <strong>{data.fundus.od.stage || '미입력'} / {data.fundus.os.stage || '미입력'}</strong></span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span>혈압을 {data.summary.bloodPressureTarget || '130/80'} mmHg 미만으로 유지하시면 진행을 늦출 수 있습니다.</span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span><strong>{data.summary.followUp || '6개월'}</strong> 후 안저 검사로 변화 여부를 다시 확인하세요.</span>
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

        {/* 안저 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md">
          <div className="flex items-center mb-4">
            <FileText className="text-purple-600 mr-2" />
            <h2 className="text-xl font-bold">안저 검사</h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">부위</th>
                <th className="p-3 text-center">단계</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-semibold">우안</td>
                <td className="p-3 text-center">{data.fundus.od.stage || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">좌안</td>
                <td className="p-3 text-center">{data.fundus.os.stage || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 권고 사항 */}
        <section className="bg-yellow-50 rounded-lg p-6 mt-6 shadow-md border-2 border-yellow-200">
          <h2 className="text-xl font-bold mb-4 text-yellow-800">권고 사항</h2>
          <ol className="space-y-3">
            <li className="flex items-start">
              <span className="text-yellow-600 font-bold mr-3">1.</span>
              <span>혈압을 꾸준히 관리해 {data.summary.bloodPressureTarget || '130/80'} mmHg 미만을 유지하세요.</span>
            </li>
            <li className="flex items-start">
              <span className="text-yellow-600 font-bold mr-3">2.</span>
              <span><strong>{data.summary.followUp || '6개월'}</strong> 후 안저 검사를 예약해 변화 여부를 확인하세요.</span>
            </li>
            <li className="flex items-start">
              <span className="text-yellow-600 font-bold mr-3">3.</span>
              <span>시력 변화·점이나 번쩍임이 느껴지면 바로 내원하세요.</span>
            </li>
          </ol>
          {data.summary.comment && (
            <div className="mt-4 pt-4 border-t border-yellow-200">
              <p className="text-gray-700">{data.summary.comment}</p>
            </div>
          )}
        </section>

        {/* 인쇄용 Footer - 인쇄시에만 표시 */}
        <PrintFooter />
      </div>
    </div>
  )
}