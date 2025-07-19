'use client'

import React, { useEffect, useState } from 'react'
import { Trash2, Clock, FileText } from 'lucide-react'
import { getRecentExams, deleteExamResult, getExamTypeLabel, SavedExamResult } from '@/lib/exam-results-storage'

interface RecentExamsListProps {
  onSelectExam: (exam: SavedExamResult) => void
}

export function RecentExamsList({ onSelectExam }: RecentExamsListProps) {
  const [recentExams, setRecentExams] = useState<SavedExamResult[]>([])
  const [loading, setLoading] = useState(true)

  // 최근 검진 목록 조회
  const loadRecentExams = async () => {
    try {
      setLoading(true)
      const exams = await getRecentExams()
      setRecentExams(exams)
      console.log('최근 검진 목록 로드:', exams.length, '개')
    } catch (error) {
      console.error('최근 검진 목록 로드 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  // 컴포넌트 마운트 시 목록 로드
  useEffect(() => {
    loadRecentExams()
  }, [])

  // localStorage 변경 감지
  useEffect(() => {
    const handleStorageChange = () => {
      console.log('localStorage 변경 감지')
      loadRecentExams()
    }

    // storage 이벤트는 다른 탭에서의 변경만 감지하므로
    // 같은 탭에서의 변경은 수동으로 처리
    window.addEventListener('storage', handleStorageChange)
    
    // 커스텀 이벤트로 같은 탭 내 변경 감지
    const handleExamSaved = () => {
      console.log('검진 저장 이벤트 감지')
      loadRecentExams()
    }
    window.addEventListener('examSaved', handleExamSaved)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('examSaved', handleExamSaved)
    }
  }, [])

  // 검진 삭제 처리
  const handleDelete = async (examId: string) => {
    if (!confirm('이 검진 결과를 삭제하시겠습니까?')) {
      return
    }

    try {
      await deleteExamResult(examId)
      await loadRecentExams()
    } catch {
      alert('삭제 중 오류가 발생했습니다.')
    }
  }

  // 날짜 포맷
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return '방금 전'
    if (diffMins < 60) return `${diffMins}분 전`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`
    if (diffMins < 10080) return `${Math.floor(diffMins / 1440)}일 전`
    
    return date.toLocaleDateString('ko-KR')
  }

  if (loading) {
    return (
      <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg p-8">
        <div className="text-center text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2">로딩 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-16 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <Clock className="w-6 h-6 mr-2 text-blue-600" />
          최근 작성 내역
        </h2>
        <span className="text-sm text-gray-500">최대 10개까지 표시됩니다</span>
      </div>

      {recentExams.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>최근 작성한 검진 결과가 없습니다</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">환자명</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">검진 유형</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">검진일</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">작성 시간</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">작업</th>
              </tr>
            </thead>
            <tbody>
              {recentExams.map((exam) => (
                <tr 
                  key={exam.id} 
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => onSelectExam(exam)}
                >
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-800">{exam.patientName}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${exam.examType === 'diabetic' ? 'bg-red-100 text-red-800' : 
                        exam.examType === 'hypertension' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-blue-100 text-blue-800'}`}>
                      {getExamTypeLabel(exam.examType)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {exam.examDate}
                  </td>
                  <td className="py-3 px-4 text-gray-500 text-sm">
                    {formatDate(exam.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(exam.id)
                      }}
                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 text-sm text-gray-500">
        <p className="flex items-center">
          <span className="mr-2">💡</span>
          항목을 클릭하면 해당 데이터로 양식이 자동으로 채워집니다
        </p>
      </div>
    </div>
  )
}