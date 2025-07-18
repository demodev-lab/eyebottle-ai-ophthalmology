# 🖨️ 검진결과 인쇄 기능 가이드

이 문서는 아이보틀의 검진결과 인쇄 기능에 대한 기술적 가이드입니다.

## 📋 개요

아이보틀의 검진결과 시스템은 세 가지 검진 유형에 대해 실시간 미리보기와 동일한 인쇄 출력을 제공합니다:
- 당뇨망막병증 검진 결과
- 고혈압망막병증 검진 결과
- 눈종합검진 결과

## 🏗️ 시스템 구조

### 파일 구조
```
src/app/exam-results/
├── page.tsx                    # 메인 검진결과 작성 페이지
└── print/                      # 인쇄 전용 페이지들
    ├── diabetic/page.tsx       # 당뇨망막병증 인쇄
    ├── hypertension/page.tsx   # 고혈압망막병증 인쇄
    └── comprehensive/page.tsx  # 눈종합검진 인쇄
```

### 인쇄 프로세스
1. 사용자가 검진 데이터 입력
2. "인쇄" 버튼 클릭
3. 데이터를 URL 파라미터로 인코딩
4. 새 창에서 인쇄 전용 페이지 열기
5. 자동으로 인쇄 다이얼로그 표시

## 🎨 스타일링 전략

### 인라인 스타일 사용
```tsx
<style jsx>{`
  @media print {
    /* 페이지 설정 */
    @page {
      size: A4;
      margin: 15mm;
    }
    
    /* 폰트 크기 조정 */
    .text-5xl { font-size: 24pt !important; }
    .text-3xl { font-size: 18pt !important; }
    .text-2xl { font-size: 14pt !important; }
    .text-xl { font-size: 12pt !important; }
    .text-lg { font-size: 11pt !important; }
  }
`}</style>
```

### SVG 아이콘 처리
globals.css에서 차트와 일반 아이콘을 구분:
```css
/* 차트 SVG는 100% 크기 유지 */
.recharts-wrapper svg,
.recharts-surface {
  width: 100% !important;
  height: 100% !important;
}

/* 일반 아이콘은 24px 고정 */
svg:not(.recharts-surface) {
  width: 24px !important;
  height: 24px !important;
}
```

## 🚀 Next.js 15 대응

### Suspense Boundary 필수
```tsx
function DiabeticPrintContent() {
  const searchParams = useSearchParams()
  // ... 컴포넌트 로직
}

export default function DiabeticPrintPage() {
  return (
    <Suspense fallback={<div>데이터를 로드하는 중...</div>}>
      <DiabeticPrintContent />
    </Suspense>
  )
}
```

## 📐 레이아웃 최적화

### 한 페이지 인쇄를 위한 간격 조정
```css
@media print {
  /* 간격 축소 */
  .mb-8 { margin-bottom: 1rem !important; }
  .mb-4 { margin-bottom: 0.5rem !important; }
  .p-6 { padding: 0.75rem !important; }
  .p-5 { padding: 0.625rem !important; }
}
```

### 헤더 대체 전략
별도의 헤더 대신 첫 섹션 제목을 검진 유형으로 표시:
- "검진 결과 요약" → "당뇨망막병증 검진 결과"
- "검진 결과 요약" → "고혈압망막병증 검진 결과"
- "종합 위험도 평가" → "눈종합검진 결과"

## 🏥 병원 정보 Footer

모든 인쇄 페이지에 통일된 Footer 포함:
```tsx
<footer className="mt-auto pt-6 border-t-2 border-gray-200">
  <div className="flex justify-between items-end">
    <div className="flex items-center space-x-3">
      <img src="/assets/logos/lee_eye_symbol.png" alt="이안과의원" />
      <div>
        <div className="font-bold text-xl">이안과의원</div>
        <div className="text-lg">부산광역시 연제구 반송로 30</div>
        <div className="text-lg">Tel. 051-866-7592~4</div>
      </div>
    </div>
    <div className="text-right">
      <div className="text-lg">발행일: {data.examDate}</div>
      <div className="text-xl font-semibold">{data.doctorName}</div>
    </div>
  </div>
</footer>
```

## 🛠️ 문제 해결

### styled-jsx 미적용 문제
- **원인**: iframe으로 스타일이 복사되지 않음
- **해결**: 인라인 `<style jsx>` 사용

### SVG 크기 문제
- **원인**: 모든 SVG에 100% 크기 적용
- **해결**: 선택자로 차트와 아이콘 구분

### 2페이지 넘침 문제
- **원인**: 기본 간격이 너무 큼
- **해결**: 인쇄 전용 간격 축소

## 📝 향후 개선 사항

1. **병원 정보 커스터마이징**: 설정에서 병원 정보 변경 가능하도록
2. **PDF 직접 생성**: 브라우저 인쇄 대신 PDF 생성 라이브러리 활용
3. **템플릿 시스템**: 병원별 맞춤 템플릿 지원