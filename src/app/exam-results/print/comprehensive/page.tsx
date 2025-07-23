'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  PrintLayout,
  PatientInfo,
  ResultTable,
  RecommendationBox
} from '@/components/exam-results/common/PrintLayout'
import styles from '@/styles/print-exam-results.module.css'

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

function ComprehensivePrintContent() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<ComprehensiveData | null>(null)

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

  const getRiskLevelProps = (riskLevel: string) => {
    const riskMap: Record<string, { color: string; bgColor: string; borderColor: string }> = {
      '정상': { color: '#059669', bgColor: '#f0fdf4', borderColor: '#86efac' },
      '경미한': { color: '#d97706', bgColor: '#fef3c7', borderColor: '#fcd34d' },
      '중등도': { color: '#ea580c', bgColor: '#fed7aa', borderColor: '#fdba74' },
      '심각한': { color: '#dc2626', bgColor: '#fee2e2', borderColor: '#fca5a5' }
    }
    return riskMap[riskLevel] || riskMap['정상']
  }

  const riskProps = getRiskLevelProps(data.summary.riskLevel)

  return (
    <PrintLayout
      type="comprehensive"
      title="눈종합검진 결과"
      examDate={data.examDate}
    >
      {/* Overall Risk Assessment */}
      <section className={styles.summarySection}>
        <div 
          style={{ 
            backgroundColor: riskProps.bgColor,
            border: `2px solid ${riskProps.borderColor}`,
            borderRadius: '0.5rem',
            padding: '1.5rem'
          }}
        >
          <div className={styles.summaryContent}>
            <div className={styles.summaryIcon}>
              <div 
                className={styles.iconCircle} 
                style={{ 
                  backgroundColor: riskProps.color,
                  width: '4rem',
                  height: '4rem'
                }}
              >
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className={styles.summaryText}>
              <h2 className={styles.summaryTitle}>
                눈종합검진 결과: 
                <span style={{ color: riskProps.color, marginLeft: '0.5rem' }}>
                  {data.summary.riskLevel}
                </span>
              </h2>
              <p style={{ fontSize: '1.25rem', color: '#374151' }}>
                {data.summary.comprehensiveFinding}
              </p>
            </div>
          </div>
        </div>
      </section>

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

      {/* Basic Examination Results */}
      <ResultTable
        title="기본 검사 결과"
        headers={['검사 항목', '결과']}
        rows={[
          { item: '굴절 검사', result: data.basicExam.refraction },
          { item: '외안부', result: data.basicExam.externalEye },
          { item: '수정체', result: data.basicExam.lens },
          { item: '안저', result: data.basicExam.fundus }
        ]}
      />

      {/* Detailed Examination Results */}
      <ResultTable
        title="정밀 검사 결과"
        headers={['검사 항목', '결과']}
        rows={[
          { item: '각막지형도', result: data.detailedExam.topography },
          { item: '빛간섭단층촬영(OCT)', result: data.detailedExam.oct },
          { item: '시야검사', result: data.detailedExam.visualField },
          { item: '안구초음파', result: data.detailedExam.sono }
        ]}
      />

      {/* Main Findings & Recommendations */}
      <section className={styles.recommendationSection}>
        <div 
          style={{ 
            backgroundColor: '#e0f2fe',
            border: '1px solid #7dd3fc',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0369a1', marginBottom: '0.75rem' }}>
            주요 소견
          </h3>
          <p style={{ fontSize: '1rem', color: '#0c4a6e', lineHeight: '1.75' }}>
            {data.summary.mainFindings}
          </p>
        </div>

        <RecommendationBox
          title="권고사항"
          items={[
            `${data.summary.followUp} 후 정기 검진`,
            '안과 전문의의 정기적인 진료',
            '시력 변화나 증상 발생 시 즉시 내원',
            '건강한 생활습관 유지 (금연, 균형잡힌 식사, 규칙적인 운동)'
          ]}
        />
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

export default function ComprehensivePrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">데이터를 로드하는 중...</div>}>
      <ComprehensivePrintContent />
    </Suspense>
  )
}