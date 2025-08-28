/**
 * 색상 변환 및 처리 유틸리티
 */

/**
 * HEX 색상을 RGBA로 변환
 * @param hex HEX 색상 코드 (#RRGGBB 또는 RRGGBB)
 * @param opacity 투명도 (0-1)
 * @returns RGBA 색상 문자열
 */
export function hexToRgba(hex: string, opacity: number): string {
  // 이미 rgba 형식인 경우 투명도만 조정
  if (hex.includes('rgba')) {
    return hex.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, `rgba($1,$2,$3,${opacity})`);
  }
  
  // rgb 형식인 경우 rgba로 변환
  if (hex.includes('rgb(')) {
    return hex.replace(/rgb\(([^)]+)\)/, `rgba($1,${opacity})`);
  }
  
  // HEX 형식 처리
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  
  // 변환 실패 시 기본값 반환
  return `rgba(200, 200, 200, ${opacity})`;
}

/**
 * RGBA 색상의 투명도 조정
 * @param rgba RGBA 색상 문자열
 * @param newOpacity 새 투명도 (0-1)
 * @returns 조정된 RGBA 색상 문자열
 */
export function adjustRgbaOpacity(rgba: string, newOpacity: number): string {
  if (rgba.includes('rgba')) {
    return rgba.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, `rgba($1,$2,$3,${newOpacity})`);
  }
  return rgba;
}

/**
 * 색상이 유효한지 확인
 * @param color 색상 문자열
 * @returns 유효 여부
 */
export function isValidColor(color: string): boolean {
  // HEX 형식 체크
  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
    return true;
  }
  
  // RGB/RGBA 형식 체크
  if (/^rgba?\(/.test(color)) {
    return true;
  }
  
  // CSS 색상 이름 (간단한 체크)
  const cssColors = ['transparent', 'white', 'black', 'red', 'green', 'blue', 'yellow', 'cyan', 'magenta'];
  if (cssColors.includes(color.toLowerCase())) {
    return true;
  }
  
  return false;
}

/**
 * 치료법 색상 표준화
 * @param treatmentColor 원본 색상
 * @param opacity 투명도
 * @returns 표준화된 RGBA 색상
 */
export function standardizeTreatmentColor(treatmentColor: string | undefined, opacity: number = 0.3): string {
  if (!treatmentColor) {
    return `rgba(240, 240, 240, ${opacity})`;
  }
  
  // 이미 RGBA 형식인 경우
  if (treatmentColor.includes('rgba')) {
    return adjustRgbaOpacity(treatmentColor, opacity);
  }
  
  // HEX 형식인 경우
  if (treatmentColor.startsWith('#')) {
    return hexToRgba(treatmentColor, opacity);
  }
  
  // 기본값
  return `rgba(240, 240, 240, ${opacity})`;
}
