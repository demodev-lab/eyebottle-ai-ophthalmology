'use client'

import React from 'react'
import styles from '@/styles/print-exam-results.module.css'

export type ExamType = 'diabetes' | 'hypertension' | 'comprehensive'

interface PrintLayoutProps {
  type: ExamType
  title: string
  examDate: string
  children: React.ReactNode
}

export function PrintLayout({ type, title, examDate, children }: PrintLayoutProps) {
  const headerStyles = {
    diabetic: styles.diabeticHeader,
    hypertension: styles.hypertensionHeader,
    comprehensive: styles.comprehensiveHeader
  }

  return (
    <div className={styles.container}>
      <div id="print-page-root" className={`${styles.wrapper} ${styles.page} ${styles.scaledContent} ${styles.printRoot}`}>
        {/* Header with gradient background */}
        <header className={`${styles.header} ${headerStyles[type]} print:pb-6`}>
          <div className={styles.headerContent}>
            <div>
              <h1 className={styles.headerTitle}>{title}</h1>
              <p className={styles.headerDate}>검사일: {examDate}</p>
            </div>
          </div>
        </header>

        {/* 화면 미리보기 전용 간격 확보 (인쇄에는 영향 없음) */}
        <div className="h-4 sm:h-5 print:hidden" />

        {/* Main content */}
        <div className="mt-6 print:mt-4">
          {children}
        </div>
      </div>
    </div>
  )
}

interface PrintSummaryProps {
  type: ExamType
  title: string
  items: Array<{ text: string; highlight?: boolean }>
}

export function PrintSummary({ type, title, items }: PrintSummaryProps) {
  const summaryStyles = {
    diabetic: styles.diabeticSummary,
    hypertension: styles.hypertensionSummary,
    comprehensive: styles.comprehensiveSummary
  }

  const bulletStyles = {
    diabetic: styles.diabeticBullet,
    hypertension: styles.hypertensionBullet,
    comprehensive: styles.comprehensiveBullet
  }

  const iconColors = {
    diabetic: '#22c55e',
    hypertension: '#ef4444',
    comprehensive: '#10b981'
  }

  return (
    <section className={styles.summarySection}>
      <div className={`${styles.summaryBox} ${summaryStyles[type]}`}>
        <div className={styles.summaryContent}>
          <div className={styles.summaryIcon}>
            <div className={styles.iconCircle} style={{ backgroundColor: iconColors[type] }}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className={styles.summaryText}>
            <h2 className={styles.summaryTitle}>{title}</h2>
            <ul className={styles.summaryList}>
              {items.map((item, index) => (
                <li key={index} className={styles.summaryItem}>
                  <span className={`${styles.bullet} ${bulletStyles[type]}`}></span>
                  <span>
                    {item.highlight ? (
                      <span style={{ fontWeight: 600, color: '#374151' }}>{item.text}</span>
                    ) : (
                      item.text
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

interface PatientInfoProps {
  name: string
  birthDate: string
  doctorName: string
}

export function PatientInfo({ name, birthDate, doctorName }: PatientInfoProps) {
  return (
    <section className={styles.patientSection}>
      <div className={styles.patientGrid}>
        <div className={styles.patientItem}>
          <span className={styles.patientLabel}>환자명:</span>
          <span className={styles.patientValue}>{name}</span>
        </div>
        <div className={styles.patientItem}>
          <span className={styles.patientLabel}>생년월일:</span>
          <span className={styles.patientValue}>{birthDate}</span>
        </div>
        <div className={styles.patientItem}>
          <span className={styles.patientLabel}>담당의:</span>
          <span className={styles.patientValue}>{doctorName}</span>
        </div>
      </div>
    </section>
  )
}

interface ResultTableProps {
  title: string
  headers: string[]
  rows: Array<{ [key: string]: string | number }>
}

export function ResultTable({ title, headers, rows }: ResultTableProps) {
  return (
    <section className={styles.resultSection}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      <table className={styles.resultTable}>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {Object.values(row).map((value, cellIndex) => (
                <td key={cellIndex}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

interface WarningBoxProps {
  type: ExamType
  message: string
}

export function WarningBox({ type, message }: WarningBoxProps) {
  const warningStyles = {
    diabetic: styles.diabeticWarning,
    hypertension: styles.hypertensionWarning,
    comprehensive: styles.diabeticWarning // comprehensive uses same style as diabetic
  }

  return (
    <div className={`${styles.warningBox} ${warningStyles[type]}`}>
      <svg className={styles.warningIcon} style={{ width: '1.25rem', height: '1.25rem' }} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
      <p className={styles.warningText}>{message}</p>
    </div>
  )
}

interface RecommendationBoxProps {
  title: string
  items: string[]
}

export function RecommendationBox({ title, items }: RecommendationBoxProps) {
  return (
    <section className={styles.recommendationSection}>
      <div className={styles.recommendationBox}>
        <h3 className={styles.recommendationTitle}>{title}</h3>
        <ul className={styles.recommendationList}>
          {items.map((item, index) => (
            <li key={index} className={styles.recommendationItem}>
              <svg className={styles.checkIcon} style={{ width: '1.25rem', height: '1.25rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

interface DoctorSignatureProps {
  doctorName: string
}

export function DoctorSignature({ doctorName }: DoctorSignatureProps) {
  return (
    <section className={styles.signatureSection}>
      <div className={styles.signatureBox}>
        <p className={styles.doctorName}>{doctorName} (인)</p>
      </div>
    </section>
  )
}