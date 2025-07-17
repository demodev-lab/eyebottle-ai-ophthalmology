'use client'

import React from 'react'
import { PatientInfoForm } from '../common/patient-info-form'
import { VisionTestForm } from '../common/vision-test-form'
import { IopTestForm } from '../common/iop-test-form'

interface HypertensionExamData {
  name: string
  birthDate: string
  examDate: string
  doctorName: string
  summary: {
    stage: string
    bloodPressureTarget: string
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

interface HypertensionExamFormProps {
  data: HypertensionExamData
  onDataChange: (data: HypertensionExamData) => void
}

export function HypertensionExamForm({ data, onDataChange }: HypertensionExamFormProps) {
  const updateData = (updates: Partial<HypertensionExamData>) => {
    onDataChange({ ...data, ...updates })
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

      {/* 안저 검사 */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">안저 검사</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">우안 단계</label>
            <select
              value={data.fundus.od.stage}
              onChange={(e) => updateData({
                fundus: {
                  ...data.fundus,
                  od: { ...data.fundus.od, stage: e.target.value }
                }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="정상">정상</option>
              <option value="1기 고혈압망막병증">1기 고혈압망막병증</option>
              <option value="2기 고혈압망막병증">2기 고혈압망막병증</option>
              <option value="3기 고혈압망막병증">3기 고혈압망막병증</option>
              <option value="4기 고혈압망막병증">4기 고혈압망막병증</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">좌안 단계</label>
            <select
              value={data.fundus.os.stage}
              onChange={(e) => updateData({
                fundus: {
                  ...data.fundus,
                  os: { ...data.fundus.os, stage: e.target.value }
                }
              })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="정상">정상</option>
              <option value="1기 고혈압망막병증">1기 고혈압망막병증</option>
              <option value="2기 고혈압망막병증">2기 고혈압망막병증</option>
              <option value="3기 고혈압망막병증">3기 고혈압망막병증</option>
              <option value="4기 고혈압망막병증">4기 고혈압망막병증</option>
            </select>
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

    </div>
  )
}