'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { 
  getHypertensionRetinopathyInfo,
  getHypertensionFundusFindings,
  getHypertensionRetinopathyPlan
} from '@/lib/exam-results-utils'
import {
  PrintLayout,
  PrintSummary,
  PatientInfo,
  ResultTable,
  RecommendationBox,
  WarningBox
} from '@/components/exam-results/common/PrintLayout'
import styles from '@/styles/print-exam-results.module.css'

interface HypertensionData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    stage: string
    bloodPressureTarget: string
    followUp: string
  }
  fundus: {
    od: { stage: string; additional: string }
    os: { stage: string; additional: string }
  }
  vision: {
    od: { naked: string; corrected: string }
    os: { naked: string; corrected: string }
  }
  iop: {
    od: string
    os: string
  }
}

function HypertensionPrintContent() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<HypertensionData | null>(null)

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

  const examInfo = getHypertensionRetinopathyInfo(data.fundus.od.stage, data.fundus.os.stage)
  const fundusFindings = getHypertensionFundusFindings(data.fundus.od.stage, data.fundus.os.stage)
  const examPlan = getHypertensionRetinopathyPlan(data.fundus.od.stage, data.fundus.os.stage)

  return (
    <PrintLayout
      type="hypertension"
      title="고혈압망막병증 검진 결과"
      examDate={data.examDate}
    >
      {/* Executive Summary */}
      <div className="print:mt-2">
        <PrintSummary
        type="hypertension"
        title="고혈압망막병증 검진 결과"
        items={[
          { text: examInfo.message, highlight: true },
          { text: `목표 혈압: ${data.summary.bloodPressureTarget}`, highlight: false },
          { text: `${examInfo.followUp} 후 정기 검진이 필요합니다`, highlight: false }
        ]}
        />
      </div>

      {/* Patient Info */}
      <PatientInfo
        name={data.name}
        birthDate={data.birthDate}
        doctorName={data.doctorName}
      />

      {/* Fundus Findings Warning */}
      {fundusFindings && (
        <WarningBox
          type="hypertension"
          message={fundusFindings}
        />
      )}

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
        headers={['구분', '고혈압망막병증 등급', '추가 소견']}
        rows={[
          { eye: '우안', stage: data.fundus.od.stage, additional: data.fundus.od.additional || '-' },
          { eye: '좌안', stage: data.fundus.os.stage, additional: data.fundus.os.additional || '-' }
        ]}
      />

      {/* Recommendations */}
      <RecommendationBox
        title="권고사항"
        items={[
          `혈압을 ${data.summary.bloodPressureTarget} 이하로 유지`,
          '정기적인 내과 진료 및 혈압 관리',
          `${examInfo.followUp} 후 안저 검사 재실시`,
          '시력 변화 발생 시 즉시 내원'
        ]}
      />

      {/* Comprehensive Opinion */}
      <section className={styles.recommendationSection}>
        <div style={{ 
          backgroundColor: '#fee2e2', 
          border: '1px solid #fca5a5',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#991b1b', marginBottom: '0.75rem' }}>
            종합 소견
          </h3>
          <p style={{ fontSize: '1rem', color: '#7f1d1d', lineHeight: '1.75' }}>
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

export default function HypertensionPrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">데이터를 로드하는 중...</div>}>
      <HypertensionPrintContent />
    </Suspense>
  )
}