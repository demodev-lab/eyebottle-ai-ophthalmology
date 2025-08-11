'use client'

import React, { useState } from 'react'
import { PatientInfoForm } from '../common/patient-info-form'
import { VisionTestForm } from '../common/vision-test-form'
import { IopTestForm } from '../common/iop-test-form'

interface ComprehensiveExamData {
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

interface ComprehensiveExamFormProps {
  data: ComprehensiveExamData
  onDataChange: (data: ComprehensiveExamData) => void
}

export function ComprehensiveExamForm({ data, onDataChange }: ComprehensiveExamFormProps) {
  const [directInputMode, setDirectInputMode] = useState({
    refraction: false,
    externalEye: false,
    lens: false,
    fundus: false,
    topography: false,
    oct: false,
    visualField: false,
    sono: false
  })

  const updateData = (updates: Partial<ComprehensiveExamData>) => {
    onDataChange({ ...data, ...updates })
  }

  const renderSelectWithDirectInput = (
    field: keyof typeof directInputMode,
    value: string,
    onChange: (value: string) => void,
    options: { value: string; label: string }[],
    placeholder = "직접 입력하세요"
  ) => {
    if (directInputMode[field]) {
      return (
        <div className="flex gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-lg"
            placeholder={placeholder}
            autoFocus
          />
          <button
            onClick={() => {
              setDirectInputMode({ ...directInputMode, [field]: false })
              onChange(options[0].value)
            }}
            className="px-3 py-2 border rounded-lg hover:bg-gray-100"
          >
            취소
          </button>
        </div>
      )
    }

    return (
      <select
        value={value}
        onChange={(e) => {
          const newValue = e.target.value
          if (newValue === '직접입력') {
            setDirectInputMode({ ...directInputMode, [field]: true })
            onChange('')
          } else {
            onChange(newValue)
          }
        }}
        className="w-full px-3 py-2 border rounded-lg"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
        <option value="직접입력">직접입력...</option>
      </select>
    )
  }

  return (
    <div className="lg:col-span-2 space-y-6 print-hide">
      {/* 환자 정보 */}
      <PatientInfoForm
        name={data.name}
        birthDate={data.birthDate}
        examDate={data.examDate}
        doctorName={data.doctorName}
        onNameChange={(name) => updateData({ name })}
        onBirthDateChange={(birthDate) => updateData({ birthDate })}
        onExamDateChange={(examDate) => updateData({ examDate })}
        onDoctorNameChange={(doctorName) => updateData({ doctorName })}
      />

      {/* 요약 */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">검진 요약</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">위험도</label>
            <select
              value={data.summary.riskLevel}
              onChange={(e) => updateData({
                summary: { ...data.summary, riskLevel: e.target.value }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="정상">정상</option>
              <option value="주의">주의</option>
              <option value="고위험">고위험</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">주요 소견</label>
            <input
              type="text"
              value={data.summary.mainFindings}
              onChange={(e) => updateData({
                summary: { ...data.summary, mainFindings: e.target.value }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="자동으로 채워지며, 직접 수정도 가능합니다"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">추적 검사 기간</label>
            <select
              value={data.summary.followUp}
              onChange={(e) => updateData({
                summary: { ...data.summary, followUp: e.target.value }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="즉시">즉시</option>
              <option value="1개월">1개월</option>
              <option value="2개월">2개월</option>
              <option value="3개월">3개월</option>
              <option value="3-6개월">3-6개월</option>
              <option value="6개월">6개월</option>
              <option value="1년">1년</option>
              <option value="담당의 지시에 따라">담당의 지시에 따라</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">종합 소견</label>
            <textarea
              value={data.summary.comprehensiveFinding}
              onChange={(e) => updateData({
                summary: { ...data.summary, comprehensiveFinding: e.target.value }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="종합적인 소견을 입력하세요"
            />
          </div>
        </div>
      </div>

      {/* 시력 검사 */}
      <VisionTestForm
        vision={data.vision}
        onVisionChange={(vision) => updateData({ vision })}
      />

      {/* 안압 검사 */}
      <IopTestForm
        iop={data.iop}
        onIopChange={(iop) => updateData({ iop })}
      />

      {/* 기본 검사 */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">기본 검사</h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">굴절이상</label>
            {renderSelectWithDirectInput(
              'refraction',
              data.basicExam.refraction,
              (value) => updateData({
                basicExam: { ...data.basicExam, refraction: value }
              }),
              [
                { value: '정상', label: '정상' },
                { value: '경도 근시', label: '경도 근시' },
                { value: '중등도 근시', label: '중등도 근시' },
                { value: '고도 근시', label: '고도 근시' },
                { value: '경도 원시', label: '경도 원시' },
                { value: '규칙 난시', label: '규칙 난시' },
                { value: '불규칙 난시', label: '불규칙 난시' }
              ]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">외안부</label>
            {renderSelectWithDirectInput(
              'externalEye',
              data.basicExam.externalEye,
              (value) => updateData({
                basicExam: { ...data.basicExam, externalEye: value }
              }),
              [
                { value: '정상', label: '정상' },
                { value: '결막 충혈', label: '결막 충혈' },
                { value: '안검염', label: '안검염' },
                { value: '다래끼', label: '다래끼' }
              ]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">수정체</label>
            {renderSelectWithDirectInput(
              'lens',
              data.basicExam.lens,
              (value) => updateData({
                basicExam: { ...data.basicExam, lens: value }
              }),
              [
                { value: '투명', label: '투명' },
                { value: '경미한 혼탁', label: '경미한 혼탁' },
                { value: '백내장 의심', label: '백내장 의심' }
              ]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">안저</label>
            {renderSelectWithDirectInput(
              'fundus',
              data.basicExam.fundus,
              (value) => updateData({
                basicExam: { ...data.basicExam, fundus: value }
              }),
              [
                { value: '정상', label: '정상' },
                { value: '망막변성', label: '망막변성' },
                { value: '시신경 창백', label: '시신경 창백' },
                { value: '출혈', label: '출혈' }
              ]
            )}
          </div>
        </div>
      </div>

      {/* 정밀 검사 */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">정밀 검사</h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">각막지형도 검사</label>
            {renderSelectWithDirectInput(
              'topography',
              data.detailedExam.topography,
              (value) => updateData({
                detailedExam: { ...data.detailedExam, topography: value }
              }),
              [{ value: '정상', label: '정상' }]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">망막단층촬영</label>
            {renderSelectWithDirectInput(
              'oct',
              data.detailedExam.oct,
              (value) => updateData({
                detailedExam: { ...data.detailedExam, oct: value }
              }),
              [{ value: '정상', label: '정상' }]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">시야검사</label>
            {renderSelectWithDirectInput(
              'visualField',
              data.detailedExam.visualField,
              (value) => updateData({
                detailedExam: { ...data.detailedExam, visualField: value }
              }),
              [{ value: '정상', label: '정상' }]
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">초음파 검사</label>
            {renderSelectWithDirectInput(
              'sono',
              data.detailedExam.sono,
              (value) => updateData({
                detailedExam: { ...data.detailedExam, sono: value }
              }),
              [{ value: '정상', label: '정상' }]
            )}
          </div>
        </div>
      </div>
    </div>
  )
}