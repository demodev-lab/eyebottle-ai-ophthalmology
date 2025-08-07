/**
 * 차트 페이지 헤더 컴포넌트
 */

'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer, FileText, Plus } from 'lucide-react';

interface ChartHeaderProps {
  patientName: string;
  patientId: string;
  copyButtonText: string;
  onPrint: () => void;
  onPDF: () => void;
  onCopyEMR: () => void;
}

export function ChartHeader({
  patientName,
  patientId,
  copyButtonText,
  onPrint,
  onPDF,
  onCopyEMR,
}: ChartHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          onClick={() => router.push('/myocare/patients')}
          className="p-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">MyoCare Chart</h1>
          <p className="text-sm sm:text-lg text-slate-600 mt-1">{patientName} 환자의 근시 진행 상태</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative group">
          <Button
            onClick={onPrint}
            variant="outline"
            className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
          >
            <Printer className="h-4 sm:h-5 w-4 sm:w-5 text-slate-500" />
            <span className="hidden sm:inline">인쇄</span>
          </Button>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            차트 인쇄
          </div>
        </div>
        
        <div className="relative group">
          <Button
            onClick={onPDF}
            variant="outline"
            className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-blue-200 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 text-blue-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
          >
            <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-blue-600" />
            <span className="hidden sm:inline">PDF 저장</span>
          </Button>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            PDF로 저장
          </div>
        </div>
        
        <div className="relative group">
          <Button
            onClick={onCopyEMR}
            variant="outline"
            className={`flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden ${
              copyButtonText === '복사됨!' 
                ? 'border-green-400 bg-green-50 text-green-700 hover:bg-green-100' 
                : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:border-emerald-300'
            }`}
          >
            {copyButtonText === '복사됨!' ? (
              <svg className="h-4 sm:h-5 w-4 sm:w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-emerald-600" />
            )}
            <span className="hidden sm:inline">{copyButtonText}</span>
          </Button>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            EMR 시스템에 복사
          </div>
        </div>
        
        <div className="relative group">
          <Button
            onClick={() => router.push(`/myocare/patients/${patientId}/visits/new`)}
            className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] print:hidden"
          >
            <Plus className="h-4 sm:h-5 w-4 sm:w-5" />
            <span className="hidden sm:inline">새 검사결과 입력</span>
            <span className="sm:hidden">추가</span>
          </Button>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            새로운 검사 데이터 추가
          </div>
        </div>
      </div>
    </div>
  );
}