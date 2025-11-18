/**
 * PDF 다운로드 버튼 컴포넌트
 * Next.js 15 호환을 위한 클라이언트 컴포넌트
 */

'use client'

import React from 'react'
import { pdf } from '@react-pdf/renderer'
import { Download } from 'lucide-react'
import {
  DiabeticReportPDF,
  HypertensionReportPDF,
  ComprehensiveReportPDF,
} from '@/components/pdf/exam-pdf'
import type {
  DiabeticData,
  HypertensionData,
  ComprehensiveData,
} from '@/types/exam-results'

type ExamData = DiabeticData | HypertensionData | ComprehensiveData

interface PDFDownloadButtonProps {
  data: ExamData
  type: 'diabetes' | 'hypertension' | 'comprehensive'
  className?: string
}

export const PDFDownloadButton: React.FC<PDFDownloadButtonProps> = ({
  data,
  type,
  className = '',
}) => {
  const [isGenerating, setIsGenerating] = React.useState(false)

  const handleDownload = async () => {
    try {
      setIsGenerating(true)

      let pdfComponent: React.ReactElement
      let filename: string

      switch (type) {
        case 'diabetes':
          pdfComponent = <DiabeticReportPDF data={data as DiabeticData} />
          filename = `당뇨망막병증_검진결과_${(data as DiabeticData).name}_${(data as DiabeticData).examDate}.pdf`
          break
        case 'hypertension':
          pdfComponent = <HypertensionReportPDF data={data as HypertensionData} />
          filename = `고혈압망막병증_검진결과_${(data as HypertensionData).name}_${(data as HypertensionData).examDate}.pdf`
          break
        case 'comprehensive':
          pdfComponent = <ComprehensiveReportPDF data={data as ComprehensiveData} />
          filename = `눈종합검진_결과_${(data as ComprehensiveData).name}_${(data as ComprehensiveData).examDate}.pdf`
          break
        default:
          throw new Error('Invalid exam type')
      }

      // PDF 생성
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const blob = await pdf(pdfComponent as any).toBlob()

      // 다운로드
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('PDF 생성 오류:', error)
      alert('PDF 생성 중 오류가 발생했습니다.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={isGenerating}
      className={`flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <Download className="w-4 h-4 mr-2" />
      {isGenerating ? 'PDF 생성 중...' : 'PDF 다운로드'}
    </button>
  )
}
