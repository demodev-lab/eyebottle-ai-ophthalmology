'use client'

import { DiabeticData } from '@/types/exam-results'
import { Eye, Activity, User, FileText, AlertCircle } from 'lucide-react'
import { PrintFooter } from '@/components/print/common/PrintFooter'

interface DiabeticPreviewProps {
  data: DiabeticData
}

export function DiabeticPreview({ data }: DiabeticPreviewProps) {
  // 검진 단계에 따른 색상 결정
  const getSeverityLevel = () => {
    const stages = [data.fundus.od.stage, data.fundus.os.stage]
    if (stages.some(s => s?.includes('증식성'))) return 'severe'
    if (stages.some(s => s?.includes('중증'))) return 'moderate'
    if (stages.some(s => s?.includes('경증') || s?.includes('중등도'))) return 'mild'
    return 'normal'
  }
  
  const severity = getSeverityLevel()

  return (
    <div id="diabetic-preview" className="bg-white p-8 print:p-4">
      <div className="max-w-4xl mx-auto print:max-w-none">
        {/* 제목 */}
        <div className="text-center py-6 print:py-3">
          <div className="print:border-b print:border-gray-400 print:pb-2">
            <h1 className="text-3xl font-bold text-slate-800 print:text-xl print:mb-1">당뇨망막병증 검진 결과 안내</h1>
            <p className="text-slate-600 mt-2 print:text-xs print:text-gray-600 print:mt-0">검사일: {data.examDate || '미입력'}</p>
          </div>
        </div>

        {/* 경영진 요약 */}
        <section className={`
          ${severity === 'normal' ? 'bg-green-50 border-green-300 print:bg-white print:border-green-400' : ''}
          ${severity === 'mild' ? 'bg-yellow-50 border-yellow-300 print:bg-white print:border-yellow-400' : ''}
          ${severity === 'moderate' ? 'bg-orange-50 border-orange-300 print:bg-white print:border-orange-400' : ''}
          ${severity === 'severe' ? 'bg-red-50 border-red-300 print:bg-white print:border-red-400' : ''}
          border-2 rounded-lg p-6 shadow-md print:border print:rounded-none print:p-3 print:mt-4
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
              <span>혈당·혈압·지질을 꾸준히 관리하시면 진행을 늦출 수 있습니다.</span>
            </li>
            <li className="flex items-start">
              <span className="text-gray-600 mr-2">•</span>
              <span><strong>{data.summary.followUp || '6개월'}</strong> 후 안저 검사를 통해 변화 여부를 다시 확인하세요.</span>
            </li>
          </ul>
        </section>

        {/* 환자 정보 */}
        <section className="bg-gray-50 rounded-lg p-6 mt-6 shadow-md print:bg-white print:border print:border-gray-300 print:p-3 print:mt-4">
          <div className="flex items-center mb-4 print:mb-2">
            <User className="text-gray-600 mr-2 print:hidden" />
            <h2 className="text-xl font-bold print:text-sm print:text-gray-700">환자 정보</h2>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 print:gap-y-2">
            <div className="flex items-center print:py-1">
              <span className="text-gray-600 print:text-gray-500 print:text-sm">환자명</span>
              <span className="flex-1 mx-2 border-b border-dotted border-gray-400 print:border-gray-300"></span>
              <span className="font-semibold text-right print:font-bold print:text-sm">{data.name || '미입력'}</span>
            </div>
            <div className="flex items-center print:py-1">
              <span className="text-gray-600 print:text-gray-500 print:text-sm">생년월일</span>
              <span className="flex-1 mx-2 border-b border-dotted border-gray-400 print:border-gray-300"></span>
              <span className="font-semibold text-right print:font-bold print:text-sm">{data.birthDate || '미입력'}</span>
            </div>
            <div className="flex items-center print:py-1">
              <span className="text-gray-600 print:text-gray-500 print:text-sm">검사일</span>
              <span className="flex-1 mx-2 border-b border-dotted border-gray-400 print:border-gray-300"></span>
              <span className="font-semibold text-right print:font-bold print:text-sm">{data.examDate || '미입력'}</span>
            </div>
            <div className="flex items-center print:py-1">
              <span className="text-gray-600 print:text-gray-500 print:text-sm">판독의</span>
              <span className="flex-1 mx-2 border-b border-dotted border-gray-400 print:border-gray-300"></span>
              <span className="font-semibold text-right print:font-bold print:text-sm">{data.doctorName || '미입력'}</span>
            </div>
          </div>
        </section>

        {/* 시력 & 안압 */}
        <div className="grid grid-cols-2 gap-6 mt-6 print:gap-3 print:mt-4">
          <section className="bg-white rounded-lg p-6 shadow-md print:p-2 print:border print:border-gray-300">
            <div className="flex items-center mb-4 print:mb-1">
              <Eye className="text-blue-600 mr-2 print:hidden" />
              <h2 className="text-xl font-bold print:text-xs">시력</h2>
            </div>
            <table className="w-full print:text-xs">
              <thead className="bg-gray-100 print:bg-gray-50">
                <tr>
                  <th className="p-2 text-center print:p-1 print:text-xs">눈</th>
                  <th className="p-2 text-center print:p-1 print:text-xs">나안</th>
                  <th className="p-2 text-center print:p-1 print:text-xs">교정</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b print:border-gray-200">
                  <td className="p-2 print:p-1 print:text-xs text-center">우안</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.vision.od.naked || '-'}</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.vision.od.corrected || '-'}</td>
                </tr>
                <tr>
                  <td className="p-2 print:p-1 print:text-xs text-center">좌안</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.vision.os.naked || '-'}</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.vision.os.corrected || '-'}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-md print:p-2 print:border print:border-gray-300">
            <div className="flex items-center mb-4 print:mb-1">
              <Activity className="text-green-600 mr-2 print:hidden" />
              <h2 className="text-xl font-bold print:text-xs">안압</h2>
            </div>
            <table className="w-full print:text-xs">
              <thead className="bg-gray-100 print:bg-gray-50">
                <tr>
                  <th className="p-2 text-center print:p-1 print:text-xs">눈</th>
                  <th className="p-2 text-center print:p-1 print:text-xs">안압 (mmHg)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b print:border-gray-200">
                  <td className="p-2 print:p-1 print:text-xs text-center">우안</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.iop.od || '-'}</td>
                </tr>
                <tr>
                  <td className="p-2 print:p-1 print:text-xs text-center">좌안</td>
                  <td className="p-2 text-center print:p-1 print:text-xs print:text-center">{data.iop.os || '-'}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        {/* 안저 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md print:border print:border-gray-300 print:p-3 print:mt-4">
          <div className="flex items-center mb-4 print:mb-1">
            <FileText className="text-purple-600 mr-2 print:hidden" />
            <h2 className="text-xl font-bold print:text-sm print:bg-gray-50 print:p-1">안저 검사</h2>
          </div>
          <table className="w-full print:text-xs">
            <thead className="bg-gray-100 print:bg-gray-50">
              <tr>
                <th className="p-3 text-center print:p-1 print:text-xs">부위</th>
                <th className="p-3 text-center print:p-1 print:text-xs">단계</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b print:border-gray-200">
                <td className="p-3 font-semibold print:p-1 print:text-xs text-center">우안</td>
                <td className="p-3 text-center print:p-1 print:text-xs print:font-bold print:text-center">{data.fundus.od.stage || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold print:p-1 print:text-xs text-center">좌안</td>
                <td className="p-3 text-center print:p-1 print:text-xs print:font-bold print:text-center">{data.fundus.os.stage || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 권고 사항 */}
        <section className="bg-orange-50 rounded-lg p-6 mt-6 shadow-md border-2 border-orange-200 print:bg-white print:border print:border-orange-400 print:p-3 print:mt-4">
          <h2 className="text-xl font-bold mb-4 text-orange-800 print:text-sm print:mb-1 print:text-orange-700">권고 사항</h2>
          <ol className="space-y-3 print:space-y-1 print:text-xs">
            <li className="flex items-start print:py-0.5">
              <span className="text-orange-600 font-bold mr-3 print:mr-2 print:text-xs">1.</span>
              <span className="print:text-xs">혈당·혈압·지질을 목표 범위로 관리하세요.</span>
            </li>
            <li className="flex items-start print:py-0.5">
              <span className="text-orange-600 font-bold mr-3 print:mr-2 print:text-xs">2.</span>
              <span className="print:text-xs"><strong>{data.summary.followUp || '6개월'}</strong> 후 안저 검사를 예약해 진행 여부를 확인하세요.</span>
            </li>
            <li className="flex items-start print:py-0.5">
              <span className="text-orange-600 font-bold mr-3 print:mr-2 print:text-xs">3.</span>
              <span className="print:text-xs">시력 저하·비문증·광시증이 나타나면 즉시 내원하세요.</span>
            </li>
          </ol>
          {data.summary.comment && (
            <div className="mt-4 pt-4 border-t border-orange-200 print:mt-2 print:pt-1">
              <p className="text-gray-700 print:text-xs">{data.summary.comment}</p>
            </div>
          )}
        </section>

        {/* 인쇄용 Footer - 인쇄시에만 표시 */}
        <PrintFooter />
      </div>
    </div>
  )
}