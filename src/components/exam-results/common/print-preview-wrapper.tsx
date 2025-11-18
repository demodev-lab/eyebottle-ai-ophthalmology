'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { FileText, Printer } from 'lucide-react'
import type {
  DiabeticData,
  HypertensionData,
  ComprehensiveData,
} from '@/types/exam-results'

// PDF 다운로드 버튼을 클라이언트에서만 로드
const PDFDownloadButton = dynamic(
  () => import('./pdf-download-button').then((mod) => mod.PDFDownloadButton),
  { ssr: false, loading: () => <span className="text-sm text-gray-500">PDF 준비 중...</span> }
)

type ExamData = DiabeticData | HypertensionData | ComprehensiveData

interface PrintPreviewWrapperProps {
  children: React.ReactNode
  onPrint: () => void
  previewId: string
  scale?: number
  // PDF 다운로드 기능용 props
  examData?: ExamData
  examType?: 'diabetes' | 'hypertension' | 'comprehensive'
}

export function PrintPreviewWrapper({
  children,
  onPrint,
  previewId,
  scale = 0.8,
  examData,
  examType
}: PrintPreviewWrapperProps) {
  return (
    <div className="sticky top-8">
      <div className="bg-white rounded-lg shadow-lg p-4 mb-4 print:hidden">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          실시간 미리보기
        </h3>
        <div className="text-sm text-gray-600 mb-4">
          입력하는 내용이 실시간으로 반영됩니다
        </div>
        <div className="space-y-2">
          <button
            onClick={onPrint}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            인쇄하기
          </button>

          {/* PDF 다운로드 버튼 */}
          {examData && examType && (
            <PDFDownloadButton
              data={examData}
              type={examType}
              className="w-full"
            />
          )}
        </div>
        <div className="text-xs text-gray-500 mt-2 text-center">
          ※ 브라우저 인쇄 또는 PDF 다운로드를 이용하세요
        </div>
      </div>
      
      {/* 미리보기 내용 - 인쇄 시에도 사용 */}
      <div 
        id={previewId}
        className="preview-wrapper border border-gray-300 rounded-lg bg-white overflow-hidden print:border-0 print:rounded-none print:overflow-visible print-content print:block print:p-0 print:m-0 print:bg-transparent"
        style={{
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          pageBreakBefore: 'avoid'
        }}
      >
        {/* 화면에서는 scale 적용, 인쇄 시에는 제거 */}
        <div 
          className="screen-only-scale print:transform-none"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: `${100 / scale}%`,
            height: 'auto'
          }}
          data-scale={scale}
        >
          {children}
        </div>
      </div>
      
      {/* 인쇄용 스타일 */}
      <style jsx>{`
        @media print {
          .screen-only-scale {
            transform: none !important;
            width: 100% !important;
            height: auto !important;
          }
        }
      `}</style>

      {/* 동기화: 프린트 DOM에 CSS 변수로 스케일 전달 (추후 자동 조정용) */}
      <script dangerouslySetInnerHTML={{
        __html: `
          try {
            const root = document.getElementById('print-page-root');
            const preview = document.getElementById('${previewId}')?.querySelector('.screen-only-scale');
            const s = preview?.getAttribute('data-scale');
            if (root && s) {
              root.style.setProperty('--print-scale', s);
            }
          } catch {}
        `
      }} />
    </div>
  )
}