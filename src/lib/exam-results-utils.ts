// 당뇨망막병증 단계별 멘트 및 추적 간격 설정
export const getDiabeticRetinopathyInfo = (odStage: string, osStage: string) => {
  const stages = ['정상', '경증 비증식 당뇨망막병증', '중등도 비증식 당뇨망막병증', '중증 비증식 당뇨망막병증', '증식 당뇨망막병증']
  const odIndex = stages.indexOf(odStage)
  const osIndex = stages.indexOf(osStage)
  const maxIndex = Math.max(odIndex, osIndex) // 더 심한 단계 선택
  const maxStage = stages[maxIndex]
  
  const stageInfo = {
    '정상': {
      message: '정상 소견 — 당뇨망막병증의 징후가 관찰되지 않습니다.',
      followUp: '6개월'
    },
    '경증 비증식 당뇨망막병증': {
      message: '경증 비증식 당뇨망막병증 — 시력에 큰 영향 없는 초기 단계입니다.',
      followUp: '6개월'
    },
    '중등도 비증식 당뇨망막병증': {
      message: '중등도 비증식 당뇨망막병증 — 진행을 늦추기 위한 적극적인 혈당 관리가 필요합니다.',
      followUp: '2~3개월'
    },
    '중증 비증식 당뇨망막병증': {
      message: '중증 비증식 당뇨망막병증 — 증식 단계로의 진행 위험이 높아 면밀한 추적 관찰과 치료가 필요합니다.',
      followUp: '담당의사 권고에 따라'
    },
    '증식 당뇨망막병증': {
      message: '증식 당뇨망막병증 — 신생혈관으로 인한 심각한 시력 손상 위험이 있어 즉시 치료가 필요합니다.',
      followUp: '담당의사 권고에 따라'
    }
  }
  
  return stageInfo[maxStage as keyof typeof stageInfo] || stageInfo['정상']
}

// 당뇨망막병증 단계별 통합 해석 & 향후 계획
export const getDiabeticRetinopathyPlan = (odStage: string, osStage: string) => {
  const stages = ['정상', '경증 비증식 당뇨망막병증', '중등도 비증식 당뇨망막병증', '중증 비증식 당뇨망막병증', '증식 당뇨망막병증']
  const odIndex = stages.indexOf(odStage)
  const osIndex = stages.indexOf(osStage)
  const maxIndex = Math.max(odIndex, osIndex)
  const maxStage = stages[maxIndex]
  
  const planInfo = {
    '정상': '현재 당뇨망막병증의 징후가 없어 양호한 상태입니다. **정기적인 혈당 관리와 연 1-2회 안저 검사**로 조기 발견에 힘쓰시기 바랍니다.',
    '경증 비증식 당뇨망막병증': '현재 검사 결과는 초기 단계이며 시력과 일상생활에는 영향이 없습니다. **혈당 관리와 정기 검진**을 꾸준히 이어가시면 됩니다.',
    '중등도 비증식 당뇨망막병증': '진행 속도를 늦추기 위해 **엄격한 혈당·혈압 조절**이 필요합니다. 정기적인 안과 추적 검사를 통해 상태 변화를 면밀히 관찰하겠습니다.',
    '중증 비증식 당뇨망막병증': '증식 단계로의 진행 위험이 높은 상태입니다. **레이저 치료나 안내 주사 등의 적극적인 치료**를 고려해야 하며, 담당의와 상의하여 치료 계획을 수립하겠습니다.',
    '증식 당뇨망막병증': '신생혈관으로 인한 심각한 합병증 위험이 있어 **즉시 레이저 치료나 유리체 절제술 등의 수술적 치료**가 필요합니다. 시력 보존을 위해 신속한 치료를 진행하겠습니다.'
  }
  
  return planInfo[maxStage as keyof typeof planInfo] || planInfo['정상']
}

// 고혈압망막병증 단계별 요약 정보 & 추적 간격
export const getHypertensionRetinopathyInfo = (odStage: string, osStage: string) => {
  const stages = ['정상', '1기 고혈압망막병증', '2기 고혈압망막병증', '3기 고혈압망막병증', '4기 고혈압망막병증']
  const odIndex = stages.indexOf(odStage)
  const osIndex = stages.indexOf(osStage)
  const maxIndex = Math.max(odIndex, osIndex) // 더 심한 단계 선택
  const maxStage = stages[maxIndex]
  
  const stageInfo = {
    '정상': {
      message: '정상 소견 — 고혈압성 망막 변화가 관찰되지 않습니다.',
      followUp: '12개월',
      bloodPressureTarget: '130/80'
    },
    '1기 고혈압망막병증': {
      message: '경미한 동맥 협착 — 시력에 영향 없는 초기 변화입니다.',
      followUp: '6개월',
      bloodPressureTarget: '130/80'
    },
    '2기 고혈압망막병증': {
      message: '동맥 경화 진행 — 혈압 조절로 진행을 늦출 수 있습니다.',
      followUp: '3개월',
      bloodPressureTarget: '125/75'
    },
    '3기 고혈압망막병증': {
      message: '출혈·면화반 관찰 — 적극적인 혈압 관리가 필요합니다.',
      followUp: '1~2개월',
      bloodPressureTarget: '120/70'
    },
    '4기 고혈압망막병증': {
      message: '시신경 부종 동반 — 즉시 혈압 조절과 치료가 필요합니다.',
      followUp: '담당의사 권고에 따라',
      bloodPressureTarget: '120/70'
    }
  }
  
  return stageInfo[maxStage as keyof typeof stageInfo] || stageInfo['정상']
}

// 고혈압망막병증 단계별 안저 소견
export const getHypertensionFundusFindings = (odStage: string, osStage: string) => {
  const stages = ['정상', '1기 고혈압망막병증', '2기 고혈압망막병증', '3기 고혈압망막병증', '4기 고혈압망막병증']
  const odIndex = stages.indexOf(odStage)
  const osIndex = stages.indexOf(osStage)
  const maxIndex = Math.max(odIndex, osIndex)
  const maxStage = stages[maxIndex]
  
  const findingsInfo = {
    '정상': '망막 혈관과 시신경에 특이 소견이 없습니다.',
    '1기 고혈압망막병증': '경미한 동맥 협착이 관찰되나 출혈이나 부종은 없습니다.',
    '2기 고혈압망막병증': '동맥 경화와 정맥 압박이 관찰되나 출혈은 없습니다.',
    '3기 고혈압망막병증': '출혈, 면화반이 관찰되어 적극적인 관리가 필요합니다.',
    '4기 고혈압망막병증': '시신경 부종이 동반되어 즉시 치료가 필요한 상태입니다.'
  }
  
  return findingsInfo[maxStage as keyof typeof findingsInfo] || findingsInfo['정상']
}

// 고혈압망막병증 단계별 통합 해석 & 향후 계획  
export const getHypertensionRetinopathyPlan = (odStage: string, osStage: string) => {
  const stages = ['정상', '1기 고혈압망막병증', '2기 고혈압망막병증', '3기 고혈압망막병증', '4기 고혈압망막병증']
  const odIndex = stages.indexOf(odStage)
  const osIndex = stages.indexOf(osStage)
  const maxIndex = Math.max(odIndex, osIndex)
  const maxStage = stages[maxIndex]
  
  const planInfo = {
    '정상': '현재 고혈압성 망막 변화가 없어 양호한 상태입니다. **정기적인 혈압 관리와 연 1회 안저 검사**로 조기 발견에 힘쓰시기 바랍니다.',
    '1기 고혈압망막병증': '현재 검사 결과는 초기 단계이며 시력과 일상생활에는 영향이 없습니다. **꾸준한 혈압 관리와 정기 검진**을 이어가시면 됩니다.',
    '2기 고혈압망막병증': '동맥 경화가 진행되고 있어 **엄격한 혈압 조절**이 필요합니다. 정기적인 안과 검진을 통해 진행 속도를 늦추겠습니다.',
    '3기 고혈압망막병증': '망막 출혈과 허혈 소견이 있어 **적극적인 혈압 조절과 약물 치료**가 필요합니다. 시력 저하 방지를 위해 면밀한 추적 관찰하겠습니다.',
    '4기 고혈압망막병증': '시신경 부종으로 인한 심각한 시력 손상 위험이 있어 **즉시 입원 치료나 응급 혈압 조절**이 필요합니다. 신속한 치료를 진행하겠습니다.'
  }
  
  return planInfo[maxStage as keyof typeof planInfo] || planInfo['정상']
}

// 눈종합검진 위험도별 자동 멘트 시스템
export const getComprehensiveRiskInfo = (riskLevel: string) => {
  const riskInfo = {
    '정상': {
      summary: '전반적 상태 양호 — 특이 소견 없이 건강한 눈 상태입니다',
      mainFindings: '특이 소견 없음',
      followUp: '12개월',
      comprehensiveFinding: '정기적인 검진을 통해 건강한 눈 상태를 유지하시기 바랍니다.'
    },
    '경미한': {
      summary: '경미한 이상 — 일상생활에 지장 없는 가벼운 문제가 관찰됩니다',
      mainFindings: '경미한 이상 소견',
      followUp: '6개월',
      comprehensiveFinding: '경미한 이상이 있으나 일상생활에는 지장이 없습니다. 정기적인 추적 관찰이 필요합니다.'
    },
    '중등도': {
      summary: '중등도 이상 — 정기적인 관찰과 관리가 필요한 상태입니다',
      mainFindings: '중등도 이상 소견',
      followUp: '3개월',
      comprehensiveFinding: '적극적인 관리와 치료가 필요한 상태입니다. 담당의와 상의하여 치료 계획을 수립하시기 바랍니다.'
    },
    '심각한': {
      summary: '심각한 이상 — 즉시 치료가 필요한 문제가 발견되었습니다',
      mainFindings: '심각한 이상 소견',
      followUp: '즉시 재검 필요',
      comprehensiveFinding: '심각한 문제가 발견되어 즉각적인 치료가 필요합니다. 조속히 정밀 검사 및 치료를 시작하시기 바랍니다.'
    }
  }
  
  return riskInfo[riskLevel as keyof typeof riskInfo] || riskInfo['정상']
}

// 종합검진 위험도 평가
export const getComprehensiveRiskLevel = (_data: {
  vision?: {
    od?: { naked?: string; corrected?: string }
    os?: { naked?: string; corrected?: string }
  }
  pressure?: {
    od?: string | number
    os?: string | number
  }
  [key: string]: unknown
}) => {
  // 여기서 위험도 평가 로직을 구현
  // 실제 로직은 원본 파일에서 가져와야 함
  return '정상'
}

// 종합검진 위험도 평가 메시지
export const getComprehensiveRiskAssessment = (summary: {
  riskLevel: string
  mainFindings: string
  followUp: string
  comprehensiveFinding: string
}) => {
  const riskLevel = summary.riskLevel
  
  if (riskLevel === '심각한') {
    return '여러 질환의 위험도가 높아 종합적인 관리가 필요합니다. 담당의와 상의하여 맞춤형 치료 계획을 수립하시기 바랍니다.'
  } else if (riskLevel === '중등도') {
    return '일부 질환의 위험도가 높아 해당 질환에 대한 집중 관리가 필요합니다. 정기적인 추적 검사를 권장합니다.'
  } else if (riskLevel === '경미한') {
    return '여러 질환의 위험도가 중간 수준으로 예방적 관리가 중요합니다. 생활습관 개선과 정기 검진을 권장합니다.'
  } else {
    return '전반적인 눈 건강 상태가 양호합니다. 정기적인 검진으로 건강한 상태를 유지하시기 바랍니다.'
  }
}

// 종합검진 통합 계획
export const getComprehensivePlan = (summary: {
  riskLevel: string
  mainFindings: string
  followUp: string
  comprehensiveFinding: string
}, basicExam: {
  refraction: string
  externalEye: string
  lens: string
  fundus: string
}, detailedExam: {
  topography: string
  oct: string
  visualField: string
  sono: string
}) => {
  const plans: string[] = []
  
  // 위험도 수준에 따른 계획
  if (summary.riskLevel === '심각한') {
    plans.push('<strong>• 즉각적인 치료가 필요합니다:</strong> 발견된 이상 소견에 대해 신속한 치료를 시작하세요.')
    plans.push('<strong>• 정밀 검사:</strong> 추가 정밀 검사를 통해 정확한 진단과 치료 계획을 수립하세요.')
  } else if (summary.riskLevel === '중등도') {
    plans.push('<strong>• 적극적인 관리가 필요합니다:</strong> 정기적인 추적 검사와 치료를 병행하세요.')
    plans.push('<strong>• 생활습관 개선:</strong> 위험 요인을 줄이기 위한 생활습관 개선이 중요합니다.')
  } else if (summary.riskLevel === '경미한') {
    plans.push('<strong>• 정기적인 모니터링:</strong> 경미한 이상이 진행되지 않도록 주기적으로 확인하세요.')
    plans.push('<strong>• 예방적 관리:</strong> 건강한 생활습관을 유지하여 진행을 예방하세요.')
  } else {
    plans.push('<strong>• 정기 검진 유지:</strong> 현재 상태를 유지하기 위해 연 1회 정기 검진을 권장합니다.')
  }
  
  // 검사 결과에 따른 추가 권고사항
  if (basicExam.fundus.includes('이상') || detailedExam.oct.includes('이상')) {
    plans.push('<strong>• 망막 관리:</strong> 정기적인 안저 검사와 OCT 검사로 변화를 모니터링하세요.')
  }
  
  if (detailedExam.visualField.includes('이상')) {
    plans.push('<strong>• 시야 검사:</strong> 시야 결손 진행 여부를 정기적으로 확인하세요.')
  }
  
  // 공통 권고사항
  plans.push('<br/><strong>공통 권고사항:</strong>')
  plans.push('• 정기적인 안과 검진으로 조기 발견과 치료에 힘쓰세요.')
  plans.push('• 균형 잡힌 식습관과 규칙적인 운동을 실천하세요.')
  plans.push('• 흡연은 모든 안질환의 위험을 높이므로 금연을 권장합니다.')
  
  return plans.join('<br/>')
}