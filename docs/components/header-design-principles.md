# 헤더 디자인 원칙

> 작성일: 2025-01-19  
> 작성자: Claude  
> 목적: 아이보틀 프로젝트의 일관된 헤더 디자인을 위한 원칙 정립

## 📋 목차
1. [핵심 원칙](#핵심-원칙)
2. [헤더 구성 요소](#헤더-구성-요소)
3. [페이지별 헤더 패턴](#페이지별-헤더-패턴)
4. [디자인 가이드라인](#디자인-가이드라인)
5. [접근성 고려사항](#접근성-고려사항)

## 핵심 원칙

### 1. 일관성 (Consistency)
- 모든 페이지에서 동일한 헤더 구조 유지
- 사용자가 어느 페이지에서든 예측 가능한 경험 제공
- 헤더의 높이, 색상, 레이아웃 통일

### 2. 유연성 (Flexibility)
- `customNavigation` prop을 통한 페이지별 네비게이션 커스터마이징
- 필요에 따라 데모 영상 버튼 표시/숨김 가능
- 페이지 제목 표시 옵션

### 3. 계층 구조 (Hierarchy)
- 로고 > 페이지 제목 > 커스텀 네비게이션 > 액션 버튼 순서
- 시각적 중요도에 따른 배치와 스타일링

### 4. 반응형 디자인 (Responsive Design)
- 모바일에서는 QuickNavMenu(햄버거 메뉴)로 대체
- 태블릿/데스크톱에서 전체 네비게이션 표시

## 헤더 구성 요소

### 기본 구조
```
[로고] [페이지 제목] | [커스텀 네비게이션] ... [데모영상] [로그인/유저] [메뉴]
```

### 구성 요소 설명

1. **로고 영역**
   - 아이보틀 로고 (40x40px, rounded-xl)
   - 홈 링크 연결
   - 홈이 아닌 페이지에서 "아이보틀" 텍스트 표시

2. **페이지 제목**
   - 현재 페이지명 표시
   - 구분선(|)으로 로고와 분리

3. **커스텀 네비게이션**
   - 페이지별 탭 또는 메뉴
   - 왼쪽 정렬, 충분한 여백 확보

4. **액션 버튼**
   - 데모영상 버튼 (선택적)
   - 로그인/유저 버튼
   - QuickNavMenu (햄버거 메뉴)

## 페이지별 헤더 패턴

### 1. 랜딩 페이지
```tsx
<StickyAppHeader 
  showHomeText={true}
  customNavigation={<LandingNavigation />}
/>
```
- 로고 옆에 "아이보틀" 텍스트 표시
- 주요 기능, 업데이트, 소개, 문의 네비게이션

### 2. 근시케어 차트
```tsx
<StickyAppHeader 
  pageTitle="근시케어 차트"
  showDemoVideo={true}
  demoVideoUrl="..."
  customNavigation={<MyoCareTabNavigation />}
/>
```
- 페이지 제목과 데모영상 버튼
- 대시보드, 환자관리, 설정 탭

### 3. 검진 결과 작성
```tsx
<StickyAppHeader 
  pageTitle="검진결과 작성"
  showDemoVideo={true}
  demoVideoUrl="..."
  customNavigation={<ExamTabNavigation />}
/>
```
- 전체보기, 당뇨망막병증, 고혈압망막병증, 눈종합검진 탭
- 상태 기반 네비게이션 (state 활용)

### 4. 일반 페이지
```tsx
<StickyAppHeader 
  pageTitle="페이지명"
/>
```
- 커스텀 네비게이션 없이 기본 헤더만 표시

## 디자인 가이드라인

### 색상
- 배경: `bg-white/90 backdrop-blur-md`
- 그림자: `shadow-sm`
- 테두리: `border-b border-slate-200/60`

### 타이포그래피
- 로고 옆 텍스트: `text-lg font-semibold text-slate-800`
- 페이지 제목: `text-lg font-medium text-slate-700`
- 네비게이션 버튼: `text-base font-medium`

### 간격
- 헤더 높이: `h-16` (64px)
- 컨테이너 패딩: `px-4 sm:px-6 lg:px-8`
- 요소 간 간격: `gap-3` 또는 `gap-4`

### 탭/버튼 스타일
- 활성 탭: `bg-blue-600 text-white shadow-md`
- 비활성 탭: `text-slate-600 hover:bg-slate-100`
- 둥근 모서리: `rounded-lg`
- 전환 효과: `transition-all duration-200`

## 접근성 고려사항

### 1. 키보드 네비게이션
- 모든 인터랙티브 요소는 Tab 키로 접근 가능
- 포커스 상태 명확히 표시

### 2. 스크린 리더
- 의미 있는 alt 텍스트 제공
- ARIA 레이블 적절히 사용

### 3. 색상 대비
- WCAG 2.1 AA 기준 충족
- 텍스트와 배경 간 충분한 대비

### 4. 반응형 대응
- 모바일에서 터치 영역 최소 44x44px 확보
- 작은 화면에서도 사용 가능한 UI

## 구현 체크리스트

새로운 페이지에 헤더를 추가할 때:

- [ ] StickyAppHeader 컴포넌트 import
- [ ] 필요한 props 결정 (pageTitle, showDemoVideo 등)
- [ ] 커스텀 네비게이션 필요 여부 확인
- [ ] 네비게이션 컴포넌트 생성 (필요시)
- [ ] 반응형 테스트
- [ ] 접근성 테스트

## 예제 코드

### 기본 헤더
```tsx
import { StickyAppHeader } from '@/components/common/app-header';

export default function MyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="내 페이지"
      />
      <main className="container mx-auto px-6 lg:px-8 py-8">
        {/* 페이지 콘텐츠 */}
      </main>
    </div>
  );
}
```

### 탭 네비게이션이 있는 헤더
```tsx
import { StickyAppHeader } from '@/components/common/app-header';
import { MyTabNavigation } from '@/components/my-page/tab-navigation';

export default function MyPage() {
  const [activeTab, setActiveTab] = useState('tab1');
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="내 페이지"
        customNavigation={<MyTabNavigation activeTab={activeTab} onChange={setActiveTab} />}
      />
      <main className="container mx-auto px-6 lg:px-8 py-8">
        {/* 탭별 콘텐츠 */}
      </main>
    </div>
  );
}
```

## 주의사항

1. **베타 배지 제거**: 더 이상 베타 배지를 사용하지 않음
2. **로고 스타일**: 항상 `rounded-xl` 적용
3. **배경색 통일**: 페이지 배경은 그라데이션 패턴 사용
4. **레이아웃 일관성**: 컨테이너와 패딩 값 통일

---

이 문서는 프로젝트가 성장함에 따라 지속적으로 업데이트되어야 합니다.