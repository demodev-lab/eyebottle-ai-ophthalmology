# 🎨 UI/UX 통합 가이드

## 개요
아이보틀 프로젝트의 UI/UX 디자인 시스템, 컴포넌트 가이드, 구현 체크리스트를 포함한 통합 문서입니다.

## 📚 목차

1. [디자인 시스템](#디자인-시스템)
2. [헤더 시스템](#헤더-시스템)
3. [UI 컴포넌트](#ui-컴포넌트)
4. [특수 컴포넌트](#특수-컴포넌트)
5. [인쇄 스타일](#인쇄-스타일)
6. [구현 체크리스트](#구현-체크리스트)

---

## 디자인 시스템

### 핵심 디자인 원칙
1. **글래스모피즘**: 반투명 배경과 블러 효과
2. **그라데이션**: 부드러운 색상 전환
3. **일관성**: 모든 페이지에서 동일한 디자인 언어
4. **접근성**: WCAG 2.1 AA 준수

### 색상 팔레트
```css
/* Primary Colors */
--primary-blue: #3B82F6;
--primary-indigo: #6366F1;

/* Gradients */
--gradient-main: linear-gradient(to bottom right, from-slate-50 via-blue-50/30 to-indigo-50/40);
--gradient-card: linear-gradient(to right, from-blue-600 to-indigo-600);

/* Glassmorphism */
--glass-bg: rgba(255, 255, 255, 0.8);
--glass-blur: blur(10px);
```

### 타이포그래피
- **제목**: Pretendard, 700 weight
- **본문**: Pretendard, 400 weight
- **코드**: JetBrains Mono

---

## 헤더 시스템

### StickyAppHeader 컴포넌트

통일된 헤더 시스템으로 모든 페이지에서 일관된 네비게이션을 제공합니다.

#### 사용법
```tsx
import { StickyAppHeader } from '@/components/common/app-header';

<StickyAppHeader 
  pageTitle="페이지 제목"
  showDemoVideo={true}
  demoVideoUrl="https://youtube.com/..."
  customNavigation={<CustomTabs />}
/>
```

#### Props
| Prop | Type | Description | Default |
|------|------|-------------|---------|
| `pageTitle` | string | 현재 페이지 이름 | - |
| `showDemoVideo` | boolean | 데모 비디오 버튼 표시 | false |
| `demoVideoUrl` | string | YouTube URL | - |
| `customNavigation` | ReactNode | 페이지별 네비게이션 | - |
| `showHomeText` | boolean | 홈 페이지 텍스트 표시 | false |

### 헤더 디자인 원칙
1. **Sticky 포지셔닝**: 스크롤 시에도 상단 고정
2. **반응형**: 모바일/데스크톱 자동 조정
3. **Z-index 관리**: `z-50`으로 최상위 레이어
4. **배경 블러**: 글래스모피즘 효과 적용

### 네비게이션 패턴

#### 탭 네비게이션 (MyoCare, 검진결과)
```tsx
<div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
  <button className="px-4 py-2 rounded-md bg-blue-600 text-white">
    활성 탭
  </button>
  <button className="px-4 py-2 rounded-md hover:bg-slate-200">
    비활성 탭
  </button>
</div>
```

#### 퀵 네비게이션 메뉴
- 햄버거 메뉴 아이콘 클릭
- 10개 주요 기능 빠른 접근
- 현재 페이지 하이라이트
- ESC 키 지원

---

## UI 컴포넌트

### 기본 컴포넌트 (Shadcn/ui)

#### Button
```tsx
import { Button } from '@/components/ui/button';

<Button variant="default">기본 버튼</Button>
<Button variant="outline">외곽선 버튼</Button>
<Button variant="ghost">고스트 버튼</Button>
```

#### Card
```tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

<Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
  <CardHeader>
    <CardTitle>카드 제목</CardTitle>
  </CardHeader>
  <CardContent>
    카드 내용
  </CardContent>
</Card>
```

#### Input
```tsx
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

<div>
  <Label htmlFor="name">이름</Label>
  <Input 
    id="name"
    className="border-slate-200 focus:border-blue-500 focus:ring-2"
  />
</div>
```

### 커스텀 컴포넌트

#### 글래스모피즘 카드
```tsx
<div className="backdrop-blur-sm bg-white/80 rounded-2xl shadow-xl border border-white/50">
  {/* 내용 */}
</div>
```

#### 그라데이션 버튼
```tsx
<button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all">
  그라데이션 버튼
</button>
```

---

## 특수 컴포넌트

### 데모영상 버튼
YouTube 스타일의 빨간색 버튼으로 통일된 데모 영상 접근을 제공합니다.

```tsx
import { DemoVideoButton } from '@/components/common/demo-video-button';

<DemoVideoButton 
  videoUrl="https://youtube.com/..."
  size="default" // "small" | "default"
/>
```

#### 특징
- 빨간색 YouTube 스타일
- 호버 시 그림자 효과
- 모달 팝업으로 영상 재생
- 16:9 비율 유지

### 인쇄 옵션
검진 결과서 인쇄 시 포함할 정보를 선택하는 컴포넌트입니다.

```tsx
import { PrintOptionsSection } from '@/components/print-options';

<PrintOptionsSection />
```

#### 옵션 목록
- 병원 전화번호
- 병원 주소
- 의사 면허번호
- 의사명
- 병원명
- 병원 로고
- 검진 날짜

---

## 인쇄 스타일

### A4 최적화
```css
@media print {
  @page {
    size: A4;
    margin: 15mm;
  }
  
  /* 인쇄 전용 스타일 */
  .print\:hidden { display: none; }
  .print\:block { display: block; }
  
  /* 폰트 크기 조정 */
  body { font-size: 10pt; }
  h1 { font-size: 14pt; }
  h2 { font-size: 12pt; }
}
```

### 인쇄 미리보기
```tsx
<div className="bg-white shadow-lg rounded-lg p-8 w-[210mm] min-h-[297mm]">
  {/* A4 크기 미리보기 */}
</div>
```

---

## 구현 체크리스트

### 새 페이지 추가 시
- [ ] StickyAppHeader 적용
- [ ] 글래스모피즘 배경 설정
- [ ] 반응형 레이아웃 구현
- [ ] 퀵 네비게이션 메뉴 등록
- [ ] 다크모드 대응 (선택)

### 새 컴포넌트 추가 시
- [ ] Shadcn/ui 기반 구현 검토
- [ ] 디자인 시스템 색상 사용
- [ ] 호버/포커스 상태 정의
- [ ] 접근성 속성 추가 (aria-label 등)
- [ ] TypeScript 타입 정의

### 인쇄 기능 추가 시
- [ ] A4 크기 최적화
- [ ] 인쇄 전용 CSS 클래스
- [ ] 페이지 브레이크 처리
- [ ] 흑백 인쇄 고려
- [ ] 한국어 폰트 최적화

---

## 반응형 브레이크포인트

```css
/* Tailwind CSS 기본 브레이크포인트 */
sm: 640px   /* 모바일 가로 */
md: 768px   /* 태블릿 */
lg: 1024px  /* 데스크톱 */
xl: 1280px  /* 큰 데스크톱 */
2xl: 1536px /* 초대형 모니터 */
```

### 사용 예시
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* 반응형 그리드 */}
</div>
```

---

## 애니메이션

### 기본 트랜지션
```css
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
```

### 호버 효과
```tsx
className="hover:shadow-xl hover:scale-105 transition-all duration-200"
```

### 로딩 상태
```tsx
<div className="animate-pulse bg-slate-200 rounded h-4 w-full" />
```

---

## 접근성 가이드라인

### 키보드 네비게이션
- 모든 인터랙티브 요소는 Tab 키로 접근 가능
- 포커스 표시자 명확히 표시
- ESC 키로 모달/팝업 닫기

### 스크린 리더
- 의미 있는 aria-label 제공
- 장식용 이미지는 aria-hidden="true"
- 폼 요소는 label과 연결

### 색상 대비
- 텍스트와 배경 대비율 4.5:1 이상
- 중요 정보는 색상만으로 구분하지 않음
- 포커스 상태 명확히 구분

---

## 성능 최적화

### 이미지 최적화
```tsx
import Image from 'next/image';

<Image 
  src="/image.jpg"
  alt="설명"
  width={400}
  height={300}
  loading="lazy"
  placeholder="blur"
/>
```

### 컴포넌트 lazy loading
```tsx
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <LoadingSpinner />,
  ssr: false
});
```

### CSS 최적화
- 사용하지 않는 Tailwind 클래스 자동 제거
- Critical CSS 인라인 처리
- 폰트 preload