# 병원 정보 설정 기능

## 개요
병원 정보 설정 페이지는 검진 결과서와 각종 문서에 표시될 병원 정보를 중앙에서 관리하는 기능입니다.

## 주요 기능

### 1. 병원 정보 관리
- **의사 정보**: 의사명, 면허번호
- **병원 정보**: 병원명, 주소, 전화번호
- **병원 로고**: 이미지 업로드 및 관리
- **Supabase Storage 통합**: 안전한 파일 저장소

### 2. 인쇄 옵션 설정
- 검진 결과서에 포함할 정보 선택
- 체크박스를 통한 세부 옵션 관리
- 실시간 미리보기 반영

### 3. 실시간 미리보기
- A4 용지 형식으로 실제 인쇄물 미리보기
- 인쇄 옵션 변경 시 즉시 반영
- 커스텀 이벤트를 통한 컴포넌트 간 통신

## 기술 구현

### 상태 관리
```typescript
// localStorage 기반 인쇄 옵션 관리
interface PrintOptions {
  showPhone: boolean;
  showAddress: boolean;
  showLicenseNumber: boolean;
  showDoctorName: boolean;
  showHospitalName: boolean;
  showLogo: boolean;
  showDate: boolean;
}
```

### 커스텀 이벤트 시스템
```typescript
// 인쇄 옵션 변경 시 이벤트 발생
window.dispatchEvent(new Event('printOptionsChanged'));

// 미리보기 컴포넌트에서 이벤트 리스닝
window.addEventListener('printOptionsChanged', handlePrintOptionsChange);
```

### 파일 업로드 처리
- Supabase Storage를 통한 안전한 파일 저장
- 이미지 미리보기 및 삭제 기능
- 파일 크기 및 형식 검증

## UI/UX 특징

### 글래스모피즘 디자인
- 반투명 배경과 블러 효과
- 그라데이션 색상 체계
- 부드러운 호버 애니메이션

### 2열 레이아웃
- 좌측: 정보 입력 폼
- 우측: 실시간 미리보기 + 저장 버튼

### Sticky 저장/취소 버튼
- 스크롤 시에도 항상 화면에 표시
- 저장 상태 실시간 표시
- 직관적인 아이콘 사용

## 컴포넌트 구조
```
/src/app/settings/hospital/
├── page.tsx                 # 메인 페이지
└── components/
    ├── logo-upload.tsx      # 로고 업로드 컴포넌트
    ├── preview-card.tsx     # 미리보기 카드
    └── print-options.tsx    # 인쇄 옵션 설정
```

## 통합된 헤더 시스템
- `StickyAppHeader` 컴포넌트 사용
- 전체 애플리케이션과 일관된 네비게이션
- 반응형 디자인 지원

## 접근성
- 라벨과 입력 필드 연결
- 키보드 네비게이션 지원
- 필수 필드 명확한 표시

## 보안
- Clerk 인증 시스템 통합
- 사용자별 프로필 격리
- 안전한 파일 업로드 처리

## 성능 최적화
- 이미지 lazy loading
- 컴포넌트 lazy loading
- 효율적인 이벤트 핸들링

## 향후 개선 사항
- [ ] 다중 로고 지원
- [ ] 템플릿 시스템
- [ ] 백업/복원 기능
- [ ] 인쇄 프리셋 관리