'use client'

import React from 'react'
import { FileText, Printer } from 'lucide-react'

interface PrintPreviewWrapperProps {
  children: React.ReactNode
  onPrint: () => void
  previewId: string
  scale?: number
}

export function PrintPreviewWrapper({ 
  children, 
  onPrint, 
  previewId,
  scale = 0.8 
}: PrintPreviewWrapperProps) {
  return (
    <div className="sticky top-8">
      <div className="bg-white rounded-lg shadow-lg p-4 mb-4 print-hide">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          실시간 미리보기
        </h3>
        <div className="text-sm text-gray-600 mb-4">
          입력하는 내용이 실시간으로 반영됩니다
        </div>
        <button
          onClick={onPrint}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
        >
          <Printer className="w-4 h-4" />
          인쇄/PDF
        </button>
      </div>
      
      {/* 미리보기 내용 */}
      <div 
        className="border border-gray-300 rounded-lg bg-white overflow-hidden print-hide" 
        style={{
          transform: `scale(${scale})`, 
          transformOrigin: 'top left', 
          width: `${100 / scale}%`, 
          height: 'auto'
        }}
      >
        <div>
          {children}
        </div>
      </div>
      
      {/* 인쇄 전용 내용 (화면에서는 숨김) */}
      <div className="hidden print:block" id={previewId}>
        {children}
      </div>
    </div>
  )
}