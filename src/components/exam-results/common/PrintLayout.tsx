'use client'

import React, { useEffect, useState } from 'react'
import { getUserProfile } from '@/lib/supabase-storage'
import type { Tables } from '@/types/supabase'
import type { PrintOptions } from '@/app/settings/hospital/components/print-options'
import { getUserPrintFlags } from '@/lib/supabase-storage'

type UserProfile = Tables<'user_profiles'>

export type ExamType = 'diabetes' | 'hypertension' | 'comprehensive'

interface PrintLayoutProps {
  type: ExamType
  title: string
  examDate: string
  children: React.ReactNode
}

export function PrintLayout({ type, title, examDate, children }: PrintLayoutProps) {
  const [hospitalInfo, setHospitalInfo] = useState<Partial<UserProfile> | null>(null)
  const [printOptions, setPrintOptions] = useState<PrintOptions>({
    showHospitalName: true,
    showHospitalLogo: true,
    showHospitalAddress: true,
    showHospitalPhone: true,
    showDoctorName: true,
    showLicenseNumber: true,
    showPrintDate: true,
    showCopyright: true,
  })
  
  const headerStyles = {
    diabetic: 'bg-blue-700 text-white',
    hypertension: 'bg-amber-600 text-white',
    comprehensive: 'bg-green-700 text-white'
  }

  useEffect(() => {
    const loadHospitalInfo = async () => {
      try {
        const profile = await getUserProfile()
        if (profile) {
          setHospitalInfo(profile)
        }
      } catch (error) {
        console.error('Failed to load hospital info:', error)
      }
    }
    loadHospitalInfo()
    ;(async () => {
      try {
        const flags = await getUserPrintFlags()
        setPrintOptions(flags)
      } catch (e) {
        console.error('Failed to load print flags:', e)
      }
    })()
  }, [])

  return (
    <div className="exam-results-page min-h-screen bg-white print:min-h-0">
      <div id="print-page-root" className="relative min-h-screen bg-white p-6 print:p-2 print:min-h-0">
        {/* Header with gradient background */}
        <header className={`relative rounded-lg shadow-lg p-6 mb-6 ${headerStyles[type]} print:rounded-none print:shadow-none print:mb-1 print:p-2`}>
          <div className="relative z-10">
            {/* 병원 정보 영역 - 간소화 */}
            {printOptions.showHospitalName && hospitalInfo?.hospital_name && (
              <div className="flex items-center justify-center mb-4 print:mb-0.5">
                <div className="flex items-center space-x-3 print:space-x-1">
                  {printOptions.showHospitalLogo && hospitalInfo.logo_url && (
                    <img 
                      src={hospitalInfo.logo_url} 
                      alt="병원 로고" 
                      className="h-10 w-10 object-contain print:h-5 print:w-5"
                    />
                  )}
                  <h2 className="text-lg font-bold text-slate-800 print:text-[10pt]">
                    {hospitalInfo.hospital_name}
                  </h2>
                </div>
              </div>
            )}
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2 print:text-base print:mb-0.5">{title}</h1>
              <p className="text-lg opacity-90 print:text-sm">검사일: {examDate}</p>
            </div>
          </div>
        </header>

        {/* 화면 미리보기 전용 간격 확보 (인쇄에는 영향 없음) */}
        <div className="h-4 sm:h-5 print:hidden" />

        {/* Main content */}
        <div className="mt-6 print:mt-1">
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
    diabetic: 'border-blue-200 bg-blue-50',
    hypertension: 'border-amber-200 bg-amber-50',
    comprehensive: 'border-green-200 bg-green-50'
  }

  const bulletStyles = {
    diabetic: 'bg-blue-500',
    hypertension: 'bg-amber-500',
    comprehensive: 'bg-green-500'
  }

  const iconColors = {
    diabetic: '#22c55e',
    hypertension: '#ef4444',
    comprehensive: '#10b981'
  }

  return (
    <section className="mb-6 print:mb-1">
      <div className={`rounded-lg border-2 p-4 ${summaryStyles[type]} print:rounded print:border print:p-1.5`}>
        <div className="flex items-start space-x-4 print:space-x-1">
          <div className="flex-shrink-0 mt-1 print:mt-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center print:w-5 print:h-5" style={{ backgroundColor: iconColors[type] }}>
              <svg className="w-6 h-6 text-white print:w-3 print:h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-800 mb-3 print:text-[10pt] print:mb-0.5">{title}</h2>
            <ul className="space-y-2 print:space-y-0.5">
              {items.map((item, index) => (
                <li key={index} className="flex items-start space-x-2 print:space-x-1">
                  <span className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 print:w-1 print:h-1 print:mt-0.5 ${bulletStyles[type]}`}></span>
                  <span className="text-gray-700 print:text-[8pt]">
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
  doctorName?: string  // 선택적으로 변경
}

export function PatientInfo({ name, birthDate, doctorName }: PatientInfoProps) {
  const [hospitalInfo, setHospitalInfo] = useState<Partial<UserProfile> | null>(null)
  
  useEffect(() => {
    const loadHospitalInfo = async () => {
      try {
        const profile = await getUserProfile()
        if (profile) {
          setHospitalInfo(profile)
        }
      } catch (error) {
        console.error('Failed to load hospital info:', error)
      }
    }
    loadHospitalInfo()
  }, [])

  // 병원 정보의 의사명을 우선 사용, 없으면 props의 doctorName 사용
  const displayDoctorName = hospitalInfo?.doctor_name || doctorName || '담당의'

  return (
    <section className="mb-6 print:mb-1">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4 print:bg-gray-100 print:rounded print:p-1.5 print:gap-0.5 print:grid-cols-3">
        <div className="flex flex-col space-y-1 print:space-y-0">
          <span className="text-sm font-medium text-gray-600 print:text-[9pt]">환자명:</span>
          <span className="text-base font-semibold text-gray-900 print:text-[10pt]">{name}</span>
        </div>
        <div className="flex flex-col space-y-1 print:space-y-0">
          <span className="text-sm font-medium text-gray-600 print:text-[9pt]">생년월일:</span>
          <span className="text-base font-semibold text-gray-900 print:text-[10pt]">{birthDate}</span>
        </div>
        <div className="flex flex-col space-y-1 print:space-y-0">
          <span className="text-sm font-medium text-gray-600 print:text-[9pt]">담당의:</span>
          <span className="text-base font-semibold text-gray-900 print:text-[10pt]">{displayDoctorName}</span>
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
    <section className="mb-6 print:mb-2">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 print:text-sm print:mb-1">{title}</h3>
      <table className="w-full border-collapse border border-gray-300 rounded-lg overflow-hidden print:rounded print:border-gray-400">
        <thead>
          <tr className="bg-gray-100">
            {headers.map((header, index) => (
              <th key={index} className="border border-gray-300 px-4 py-2 text-left font-semibold text-gray-700 print:px-1 print:py-0.5 print:text-[9pt]">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-gray-50">
              {Object.values(row).map((value, cellIndex) => (
                <td key={cellIndex} className="border border-gray-300 px-4 py-2 text-gray-700 print:px-1 print:py-0.5 print:text-[9pt]">{value}</td>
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
    diabetic: 'bg-orange-50 border-orange-200 text-orange-800',
    hypertension: 'bg-red-50 border-red-200 text-red-800',
    comprehensive: 'bg-orange-50 border-orange-200 text-orange-800' // comprehensive uses same style as diabetic
  }

  return (
    <div className={`flex items-start space-x-3 p-4 rounded-lg border-2 mb-4 ${warningStyles[type]} print:rounded print:border print:p-2 print:mb-1 print:space-x-2`}>
      <svg className="w-5 h-5 mt-0.5 flex-shrink-0 print:w-4 print:h-4 print:mt-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
      <p className="text-sm font-medium print:text-[9pt]">{message}</p>
    </div>
  )
}

interface RecommendationBoxProps {
  title: string
  items: string[]
}

export function RecommendationBox({ title, items }: RecommendationBoxProps) {
  return (
    <section className="mb-6 print:mb-2">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 print:bg-blue-50 print:border-blue-200 print:rounded print:p-2">
        <h3 className="text-lg font-semibold text-blue-800 mb-3 print:text-sm print:mb-1">{title}</h3>
        <ul className="space-y-2 print:space-y-0.5">
          {items.map((item, index) => (
            <li key={index} className="flex items-start space-x-2 print:space-x-1">
              <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0 print:w-3 print:h-3 print:mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-blue-700 print:text-[9pt]">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

interface DoctorSignatureProps {
  doctorName?: string  // 선택적으로 변경
}

export function DoctorSignature({ doctorName }: DoctorSignatureProps) {
  const [hospitalInfo, setHospitalInfo] = useState<Partial<UserProfile> | null>(null)
  
  useEffect(() => {
    const loadHospitalInfo = async () => {
      try {
        const profile = await getUserProfile()
        if (profile) {
          setHospitalInfo(profile)
        }
      } catch (error) {
        console.error('Failed to load hospital info:', error)
      }
    }
    loadHospitalInfo()
  }, [])

  // 병원 정보의 의사명을 우선 사용, 없으면 props의 doctorName 사용
  const displayDoctorName = hospitalInfo?.doctor_name || doctorName

  if (!displayDoctorName) {
    return null
  }

  return (
    <section className="mt-8 mb-6 print:mt-3 print:mb-2">
      <div className="flex justify-end">
        <div className="text-right border-t-2 border-gray-300 pt-4 px-6 print:border-t print:pt-2 print:px-2">
          <p className="text-lg font-semibold text-gray-800 print:text-sm">{displayDoctorName} (인)</p>
          {hospitalInfo?.license_number && (
            <p className="text-xs text-slate-600 mt-1 print:text-[8pt] print:mt-0">면허번호: {hospitalInfo.license_number}</p>
          )}
        </div>
      </div>
    </section>
  )
}