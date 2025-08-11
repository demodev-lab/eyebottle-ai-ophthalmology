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
    <div id="comprehensive-preview" className="bg-white p-8 print:p-4">
      <div className="max-w-4xl mx-auto print:max-w-none">
        {/* 제목 */}
        <div className="text-center py-6 print:py-3">
          <div className="print:border-b print:border-gray-400 print:pb-2">
            <h1 className="text-3xl font-bold text-slate-800 print:text-xl print:mb-1">눈종합검사 결과 안내서</h1>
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
          <h2 className="text-xl font-bold mb-4 flex items-center print:text-sm print:mb-1">
            <AlertCircle className={`mr-2 print:hidden ${
              severity === 'normal' ? 'text-green-600' : 
              severity === 'mild' ? 'text-yellow-600' : 
              severity === 'moderate' ? 'text-orange-600' : 
              'text-red-600'
            }`} />
            <span className={`print:font-bold ${
              severity === 'normal' ? 'print:text-green-700' : 
              severity === 'mild' ? 'print:text-yellow-700' : 
              severity === 'moderate' ? 'print:text-orange-700' : 
              'print:text-red-700'
            }`}>요약</span>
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

        {/* 기본 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md print:border print:border-gray-300 print:p-3 print:mt-4">
          <div className="flex items-center mb-4 print:mb-1">
            <Stethoscope className="text-purple-600 mr-2 print:hidden" />
            <h2 className="text-xl font-bold print:text-sm print:bg-gray-50 print:p-0.5">기본 검사</h2>
          </div>
          <table className="w-full exam-table border border-gray-200">
            <tbody>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">굴절</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.basicExam.refraction || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">외안부</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.basicExam.externalEye || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">수정체</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.basicExam.lens || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">안저</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.basicExam.fundus || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 정밀 검사 */}
        <section className="bg-white rounded-lg p-6 mt-6 shadow-md print:border print:border-gray-300 print:p-3 print:mt-4">
          <div className="flex items-center mb-4 print:mb-1">
            <Stethoscope className="text-indigo-600 mr-2 print:hidden" />
            <h2 className="text-xl font-bold print:text-sm print:bg-gray-50 print:p-0.5">정밀 검사</h2>
          </div>
          <table className="w-full exam-table border border-gray-200">
            <tbody>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">각막지형도</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.detailedExam.topography || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">OCT</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.detailedExam.oct || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">시야검사</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.detailedExam.visualField || '미입력'}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium border-r border-gray-200 bg-gray-50 print:font-semibold print:p-1 print:text-xs print:bg-gray-50 print:w-1/5">안구초음파</td>
                <td className="p-3 text-center print:font-bold print:p-1 print:text-xs print:text-center print:w-4/5">{data.detailedExam.sono || '미입력'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 권고 사항 */}
        <section className="bg-blue-50 rounded-lg p-6 mt-6 shadow-md border-2 border-blue-200 print:bg-white print:border print:border-blue-400 print:p-3 print:mt-4">
          <h2 className="text-xl font-bold mb-4 text-blue-800 print:text-sm print:mb-0.5 print:text-blue-700">권고 사항</h2>
          <ol className="space-y-3 print:space-y-0.5 print:text-xs">
            {data.summary.riskLevel === '고위험' ? (
              <>
                <li className="flex items-start print:py-0.5">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">1.</span>
                  <span className="print:text-xs">오늘 검진 결과를 바탕으로 <strong>추가 정밀 검사 일정 확인</strong></span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">2.</span>
                  <span className="print:text-xs">처방된 치료 계획 <strong>즉시 시행</strong></span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">3.</span>
                  <span className="print:text-xs">다음 내원 일정 확인 및 준수</span>
                </li>
              </>
            ) : data.summary.riskLevel === '주의' ? (
              <>
                <li className="flex items-start print:py-0.5">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">1.</span>
                  <span className="print:text-xs">오늘 발견된 소견에 대해 <strong>{data.summary.followUp || '3-6개월'}</strong> 내 경과 관찰 예약</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">2.</span>
                  <span className="print:text-xs">증상 변화 시 조기 내원</span>
                </li>
                {data.basicExam.lens !== '투명' && (
                  <li className="flex items-start">
                    <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">3.</span>
                    <span className="print:text-xs">처방된 약물이 있다면 규칙적 사용</span>
                  </li>
                )}
              </>
            ) : (
              <>
                <li className="flex items-start print:py-0.5">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">1.</span>
                  <span className="print:text-xs">현재의 건강한 눈 상태 유지를 위한 생활 습관 지속</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3 print:mr-2 print:text-xs">2.</span>
                  <span className="print:text-xs"><strong>{data.summary.followUp || '1년'}</strong> 후 정기 검진 예약</span>
                </li>
              </>
            )}
          </ol>
          {data.summary.comprehensiveFinding && (
            <div className="mt-4 pt-4 border-t border-blue-200 print:mt-2 print:pt-1">
              <p className="text-gray-700 print:text-xs">{data.summary.comprehensiveFinding}</p>
            </div>
          )}
        </section>

        {/* 인쇄용 Footer - 인쇄시에만 표시 */}
        <PrintFooter />
      </div>
    </div>
  )
}