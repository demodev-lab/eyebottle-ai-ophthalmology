# 인쇄 옵션 기능

## 개요
인쇄 옵션 기능은 검진 결과서와 각종 문서 인쇄 시 포함할 정보를 사용자가 선택적으로 관리할 수 있는 시스템입니다.

## 핵심 기능

### 1. 선택적 정보 표시
사용자는 다음 정보의 인쇄 여부를 선택할 수 있습니다:
- 병원 전화번호
- 병원 주소
- 의사 면허번호
- 의사명
- 병원명
- 병원 로고
- 검진 날짜

### 2. 실시간 미리보기 연동
- 체크박스 변경 시 즉시 미리보기 업데이트
- 커스텀 이벤트를 통한 컴포넌트 간 통신
- 부드러운 UI 전환 효과

### 3. 영구 저장
- localStorage를 통한 설정 저장
- 브라우저 재시작 후에도 설정 유지
- 사용자별 설정 관리

## 기술 구현

### 데이터 구조
```typescript
interface PrintOptions {
  showPhone: boolean;        // 전화번호 표시
  showAddress: boolean;      // 주소 표시
  showLicenseNumber: boolean; // 면허번호 표시
  showDoctorName: boolean;   // 의사명 표시
  showHospitalName: boolean; // 병원명 표시
  showLogo: boolean;         // 로고 표시
  showDate: boolean;         // 날짜 표시
}
```

### localStorage 관리
```typescript
// 저장
const savePrintOptions = (options: PrintOptions) => {
  localStorage.setItem('printOptions', JSON.stringify(options));
  window.dispatchEvent(new Event('printOptionsChanged'));
};

// 불러오기
const getPrintOptions = (): PrintOptions => {
  const saved = localStorage.getItem('printOptions');
  return saved ? JSON.parse(saved) : defaultOptions;
};
```

### 커스텀 이벤트 시스템
```typescript
// 옵션 변경 시 이벤트 발생
window.dispatchEvent(new Event('printOptionsChanged'));

// 다른 컴포넌트에서 리스닝
useEffect(() => {
  const handleChange = () => {
    setPrintOptions(getPrintOptions());
  };
  
  window.addEventListener('printOptionsChanged', handleChange);
  return () => window.removeEventListener('printOptionsChanged', handleChange);
}, []);
```

## UI/UX 디자인

### 체크박스 레이아웃
- 2열 그리드로 정리된 옵션
- 직관적인 라벨과 설명
- 호버 효과로 상호작용 강조

### 시각적 피드백
- 체크 상태에 따른 색상 변화
- 애니메이션 효과
- 저장 상태 표시

## 통합 포인트

### 1. 검진 결과서
- 당뇨망막병증 검진
- 고혈압망막병증 검진
- 눈종합검진
- 근시케어 차트

### 2. 환자 문서
- 진단서
- 소견서
- 처방전

### 3. 관리 문서
- 환자 목록
- 통계 보고서

## 사용 시나리오

### 시나리오 1: 개인정보 보호
의료진이 환자 개인정보 보호를 위해 특정 정보를 제외하고 인쇄:
1. 인쇄 옵션에서 전화번호, 주소 체크 해제
2. 미리보기에서 정보 제외 확인
3. 인쇄 진행

### 시나리오 2: 공식 문서
공식 제출용 문서 작성 시 모든 정보 포함:
1. 모든 옵션 체크
2. 면허번호, 병원 로고 포함 확인
3. 인쇄 또는 PDF 저장

## 성능 최적화
- 이벤트 디바운싱으로 과도한 업데이트 방지
- 효율적인 DOM 조작
- 메모리 누수 방지

## 접근성
- 키보드로 모든 옵션 제어 가능
- 스크린 리더 지원
- 명확한 포커스 표시

## 향후 개선 계획
- [ ] 프리셋 저장 기능
- [ ] 문서 타입별 기본 설정
- [ ] 일괄 적용 기능
- [ ] 설정 내보내기/가져오기