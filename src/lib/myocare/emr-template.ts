// EMR 템플릿 생성 및 변수 정규화 유틸리티

/**
 * 템플릿 변수 토큰을 정규화
 * @param token - 원본 토큰 문자열
 * @returns 정규화된 토큰 문자열
 * @example normalizeVariableToken('[등가구면 굴절력]') => '[등가구면굴절력]'
 */
export function normalizeVariableToken(token: string): string {
  // 동의어 매핑 테이블
  const synonymMap: Record<string, string> = {
    '[등가구면 굴절력]': '[등가구면굴절력]',
    '[등가구면굴절력]': '[등가구면굴절력]',
    '[SE진행속도]': '[SE 진행속도]',
    '[AL진행속도]': '[AL 진행속도]',
  };

  return synonymMap[token] || token;
}

/**
 * EMR 템플릿 생성
 * @param variables - 포함할 변수 토큰 배열
 * @param comment - 사용자 정의 경과 문구
 * @returns 생성된 EMR 템플릿 문자열
 */
export function generateTemplate(variables: string[], comment?: string): string {
  let template = '';
  
  // 변수 정규화
  const normalizedVars = variables.map(normalizeVariableToken);
  
  // 치료방법
  if (normalizedVars.includes('[치료방법]')) {
    template += '치료방법: [치료방법]\n\n';
  }
  
  // SE 정보
  if (normalizedVars.includes('[등가구면굴절력]')) {
    template += '우안 S.E.: [SE_OD] D / 좌안 S.E.: [SE_OS] D\n';
  }
  
  // AL 정보
  if (normalizedVars.includes('[안축장]')) {
    template += '우안 안축장: [AL_OD] mm / 좌안 안축장: [AL_OS] mm\n';
  }
  
  // 진행속도
  const hasSEProgress = normalizedVars.includes('[SE 진행속도]');
  const hasALProgress = normalizedVars.includes('[AL 진행속도]');
  
  if (hasSEProgress || hasALProgress) {
    template += '\n연간 진행속도:\n';
    
    // SE 진행속도
    if (hasSEProgress) {
      template += '우안 S.E.: [SE_PROGRESS_OD] D/yr / 좌안 S.E.: [SE_PROGRESS_OS] D/yr\n';
    }
    
    // AL 진행속도
    if (hasALProgress) {
      template += '우안 A.L.: [AL_PROGRESS_OD] mm/yr / 좌안 A.L.: [AL_PROGRESS_OS] mm/yr\n';
    }
  }
  
  // 진행 위험도
  if (normalizedVars.includes('[진행위험도]')) {
    template += '\n진행 위험도: [진행위험도]\n';
  }
  
  // 안경처방
  if (normalizedVars.includes('[안경처방]')) {
    template += '\n당일 안경처방함';
  }
  
  // 사용자 경과 문구
  if (normalizedVars.includes('[사용자 경과 문구]')) {
    template += comment ? `\n${comment}` : '\n[사용자 경과 문구]';
  }
  
  return template.trim();
}

/**
 * 예시 데이터로 샘플 템플릿 생성
 * @param variables - 포함할 변수 토큰 배열
 * @param comment - 사용자 정의 경과 문구
 * @returns 생성된 샘플 템플릿 문자열
 */
export function generateSampleTemplate(variables: string[], comment?: string): string {
  let template = '';
  
  // 변수 정규화
  const normalizedVars = variables.map(normalizeVariableToken);
  
  // 치료방법
  if (normalizedVars.includes('[치료방법]')) {
    template += '치료방법: 아트로핀 0.01%\n\n';
  }
  
  // SE 정보
  if (normalizedVars.includes('[등가구면굴절력]')) {
    template += '우안 S.E.: -3.50 D / 좌안 S.E.: -3.75 D\n';
  }
  
  // AL 정보
  if (normalizedVars.includes('[안축장]')) {
    template += '우안 안축장: 25.2 mm / 좌안 안축장: 25.4 mm\n';
  }
  
  // 진행속도
  const hasSEProgress = normalizedVars.includes('[SE 진행속도]');
  const hasALProgress = normalizedVars.includes('[AL 진행속도]');
  
  if (hasSEProgress || hasALProgress) {
    template += '\n연간 진행속도:\n';
    
    // SE 진행속도
    if (hasSEProgress) {
      template += '우안 S.E.: -0.75 D/yr / 좌안 S.E.: -0.80 D/yr\n';
    }
    
    // AL 진행속도
    if (hasALProgress) {
      template += '우안 A.L.: 0.35 mm/yr / 좌안 A.L.: 0.38 mm/yr\n';
    }
  }
  
  // 진행 위험도
  if (normalizedVars.includes('[진행위험도]')) {
    template += '\n진행 위험도: 중위험\n';
  }
  
  // 안경처방
  if (normalizedVars.includes('[안경처방]')) {
    template += '\n당일 안경처방함';
  }
  
  // 사용자 경과 문구
  if (normalizedVars.includes('[사용자 경과 문구]')) {
    template += comment ? `\n${comment}` : '\n4개월 뒤 경과관찰, AL, 안경시력, 교정 후 진료';
  }
  
  return template.trim();
}
