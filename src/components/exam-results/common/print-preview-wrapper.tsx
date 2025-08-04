'use client'

import React from 'react'
import { FileText, Printer } from 'lucide-react'

interface PrintPreviewWrapperProps {
  children: React.ReactNode
  onPrint: () => void
  onPDF?: () => void
  previewId: string
  scale?: number
}

export function PrintPreviewWrapper({ 
  children, 
  onPrint, 
  onPDF,
  previewId,
  scale = 0.8 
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
        <div className="flex gap-2">
          <button
            onClick={onPrint}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            인쇄
          </button>
          {onPDF && (
            <button
              onClick={onPDF}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              PDF 저장
            </button>
          )}
        </div>
      </div>
      
      {/* 미리보기 내용 - 인쇄 시에도 사용 */}
      <div 
        id={previewId}
        className="border border-gray-300 rounded-lg bg-white overflow-hidden print:border-0 print:rounded-none print:overflow-visible print-content"
      >
        {/* 화면에서는 scale 적용, 인쇄 시에는 제거 */}
        <div 
          className="screen-only-scale"
          style={{
            transform: `scale(${scale})`, 
            transformOrigin: 'top left', 
            width: `${100 / scale}%`, 
            height: 'auto'
          }}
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
    </div>
  )
}