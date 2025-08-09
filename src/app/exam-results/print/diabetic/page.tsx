'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { 
  getDiabeticRetinopathyInfo, 
  getDiabeticRetinopathyPlan 
} from '@/lib/exam-results-utils'
import {
  PrintLayout,
  PrintSummary,
  PatientInfo,
  ResultTable,
  RecommendationBox
} from '@/components/exam-results/common/PrintLayout'
import styles from '@/styles/print-exam-results.module.css'

interface DiabeticData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    stage: string
    followUp: string
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
}

function DiabeticPrintContent() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<DiabeticData | null>(null)

  useEffect(() => {
    // URL 파라미터에서 데이터 가져오기
    const encodedData = searchParams.get('data')
    if (encodedData) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(encodedData))
        setData(decodedData)
      } catch (error) {
        console.error('Failed to parse data:', error)
      }
    }
  }, [searchParams])

  useEffect(() => {
    // 데이터가 로드되면 자동으로 인쇄
    if (data) {
      setTimeout(() => {
        window.print()
        // 인쇄 후 창 닫기
        setTimeout(() => {
          window.close()
        }, 1000)
      }, 500)
    }
  }, [data])

  if (!data) {
    return <div className="p-8 text-center">데이터를 로드하는 중...</div>
  }

  const examInfo = getDiabeticRetinopathyInfo(data.fundus.od.stage, data.fundus.os.stage)
  const examPlan = getDiabeticRetinopathyPlan(data.fundus.od.stage, data.fundus.os.stage)

  return (
    <PrintLayout
      type="diabetic"
      title="당뇨망막병증 검진 결과"
      examDate={data.examDate}
    >
      {/* Executive Summary */}
      <div className="print:mt-2">
        <PrintSummary
        type="diabetic"
        title="당뇨망막병증 검진 결과"
        items={[
          { text: examInfo.message, highlight: true },
          { text: '혈당·혈압·지질을 꾸준히 관리하시면 진행을 늦출 수 있습니다' },
          { text: `${examInfo.followUp} 후 안저 검사를 통해 변화 여부를 다시 확인하세요`, highlight: false }
        ]}
        />
      </div>

      {/* Patient Info */}
      <PatientInfo
        name={data.name}
        birthDate={data.birthDate}
        doctorName={data.doctorName}
      />

      {/* Vision & IOP Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <ResultTable
          title="시력 검사"
          headers={['구분', '나안', '교정']}
          rows={[
            { eye: '우안', naked: data.vision.od.naked, corrected: data.vision.od.corrected },
            { eye: '좌안', naked: data.vision.os.naked, corrected: data.vision.os.corrected }
          ]}
        />
        
        <ResultTable
          title="안압 검사"
          headers={['구분', '측정값', '정상범위']}
          rows={[
            { eye: '우안', value: `${data.iop.od} mmHg`, normal: '10-21 mmHg' },
            { eye: '좌안', value: `${data.iop.os} mmHg`, normal: '10-21 mmHg' }
          ]}
        />
      </div>

      {/* Fundus Exam Results */}
      <ResultTable
        title="안저 검사 결과"
        headers={['구분', '당뇨망막병증 단계']}
        rows={[
          { eye: '우안', stage: data.fundus.od.stage },
          { eye: '좌안', stage: data.fundus.os.stage }
        ]}
      />

      {/* Recommendations */}
      <RecommendationBox
        title="권고사항 및 향후 계획"
        items={[
          '혈당·혈압·지질을 목표 범위로 관리',
          `${examInfo.followUp} 후 안저 검사 예약`,
          '시력 저하·비문증·광시증 시 즉시 내원'
        ]}
      />

      {/* Comprehensive Opinion */}
      <section className={styles.recommendationSection}>
        <div style={{ 
          backgroundColor: '#fef3c7', 
          border: '1px solid #fcd34d',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#92400e', marginBottom: '0.75rem' }}>
            종합 소견
          </h3>
          <p style={{ fontSize: '1rem', color: '#78350f', lineHeight: '1.75' }}>
            {examPlan.replace(/\*\*(.*?)\*\*/g, (match, p1) => p1)}
          </p>
        </div>
      </section>

      {/* Footer with hospital info */}
      <footer style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '2px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img 
              src="/assets/logos/lee_eye_symbol.png" 
              alt="이안과의원" 
              width={48} 
              height={48} 
              style={{ objectFit: 'contain' }} 
            />
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '1.25rem', color: '#1f2937' }}>이안과의원</div>
              <div style={{ fontSize: '1rem', color: '#4b5563' }}>부산광역시 연제구 반송로 30, 석산빌딩 5~8층</div>
              <div style={{ fontSize: '1rem', color: '#4b5563' }}>Tel. 051-866-7592~4</div>
            </div>
          </div>

        </div>
      </footer>
    </PrintLayout>
  )
}

export default function DiabeticPrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">데이터를 로드하는 중...</div>}>
      <DiabeticPrintContent />
    </Suspense>
  )
}