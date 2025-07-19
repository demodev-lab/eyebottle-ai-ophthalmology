# 헤더 구현 체크리스트

> 작성일: 2025-01-19  
> 작성자: Claude  
> 목적: 새로운 페이지에 헤더를 구현할 때 따라야 할 체크리스트

## 🚀 빠른 시작

새 페이지에 헤더를 추가하려면:

```tsx
import { StickyAppHeader } from '@/components/common/app-header';

<StickyAppHeader pageTitle="페이지명" />
```

## ✅ 구현 전 체크리스트

### 1. 페이지 유형 결정
- [ ] 단순 정보 페이지인가?
- [ ] 여러 섹션/탭이 필요한가?
- [ ] 데모 영상이 있는가?
- [ ] 특별한 네비게이션이 필요한가?

### 2. 필요한 Props 확인
```tsx
interface AppHeaderProps {
  pageTitle?: string;              // 페이지 제목
  showDemoVideo?: boolean;         // 데모영상 버튼 표시 여부
  demoVideoUrl?: string;           // 데모영상 URL
  demoVideoTitle?: string;         // 데모영상 제목
  transparentOnTop?: boolean;      // 투명 배경 (사용하지 않음)
  className?: string;              // 추가 CSS 클래스
  customNavigation?: ReactNode;    // 커스텀 네비게이션
  showHomeText?: boolean;          // 홈에서 아이보틀 텍스트 표시
}
```

## 📋 단계별 구현 가이드

### Step 1: 기본 헤더 구현

```tsx
'use client';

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

### Step 2: 커스텀 네비게이션 추가 (필요시)

#### 2-1. 네비게이션 컴포넌트 생성

```tsx
// components/my-feature/tab-navigation.tsx
'use client';

import { cn } from '@/lib/utils';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'tab1', name: '탭 1' },
  { id: 'tab2', name: '탭 2' },
  { id: 'tab3', name: '탭 3' },
];

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <nav className="flex space-x-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            'px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200',
            activeTab === tab.id
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          )}
        >
          {tab.name}
        </button>
      ))}
    </nav>
  );
}
```

#### 2-2. 페이지에 적용

```tsx
'use client';

import { useState } from 'react';
import { StickyAppHeader } from '@/components/common/app-header';
import { TabNavigation } from '@/components/my-feature/tab-navigation';

export default function MyPage() {
  const [activeTab, setActiveTab] = useState('tab1');
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <StickyAppHeader 
        pageTitle="내 페이지"
        customNavigation={<TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />}
      />
      <main className="container mx-auto px-6 lg:px-8 py-8">
        {activeTab === 'tab1' && <Tab1Content />}
        {activeTab === 'tab2' && <Tab2Content />}
        {activeTab === 'tab3' && <Tab3Content />}
      </main>
    </div>
  );
}
```

### Step 3: 데모 영상 추가 (있는 경우)

```tsx
<StickyAppHeader 
  pageTitle="내 페이지"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/your-video-id"
  demoVideoTitle="기능 데모영상"
/>
```

## 🎨 스타일 가이드

### 페이지 배경
```tsx
className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40"
```

### 메인 컨텐츠 컨테이너
```tsx
className="container mx-auto px-6 lg:px-8 py-8"
```

### 탭 버튼 스타일
- 활성: `bg-blue-600 text-white shadow-md`
- 비활성: `text-slate-600 hover:bg-slate-100 hover:text-slate-900`
- 공통: `px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200`

## ⚠️ 주의사항

### 하지 말아야 할 것들
- ❌ `showBetaBadge` prop 사용 (제거됨)
- ❌ `transparentOnTop` prop 사용 (권장하지 않음)
- ❌ 커스텀 헤더 컴포넌트 생성
- ❌ 헤더 높이 변경

### 반드시 해야 할 것들
- ✅ StickyAppHeader 사용 (일반 AppHeader 아님)
- ✅ 페이지 배경 그라데이션 적용
- ✅ 컨테이너 패딩 일관성 유지
- ✅ 반응형 테스트

## 🔍 테스트 체크리스트

### 기능 테스트
- [ ] 헤더가 상단에 고정되는가?
- [ ] 로고 클릭 시 홈으로 이동하는가?
- [ ] 탭 전환이 정상 작동하는가?
- [ ] 데모영상 버튼이 정상 작동하는가?

### 반응형 테스트
- [ ] 모바일: 햄버거 메뉴 표시
- [ ] 태블릿: 적절한 레이아웃
- [ ] 데스크톱: 전체 네비게이션 표시

### 접근성 테스트
- [ ] 키보드로 모든 요소 접근 가능
- [ ] 포커스 상태 명확히 표시
- [ ] 스크린 리더 테스트

## 📚 참고 예제

### 1. 근시케어 차트
- 파일: `/src/app/myocare/layout.tsx`
- 특징: 레이아웃 파일에서 헤더 정의, 3개 탭 네비게이션

### 2. 검진 결과 작성
- 파일: `/src/app/exam-results/page.tsx`
- 특징: 상태 기반 탭 전환, 조건부 콘텐츠 렌더링

### 3. 랜딩 페이지
- 파일: `/src/app/page.tsx`
- 특징: showHomeText 사용, 커스텀 네비게이션

## 🆘 문제 해결

### 헤더가 콘텐츠를 가리는 경우
- StickyAppHeader는 자동으로 상단 여백 추가
- 추가 여백 필요시 main에 `pt-8` 추가

### 탭이 작동하지 않는 경우
- state 관리 확인
- onClick 핸들러 확인
- 조건부 렌더링 로직 확인

### 스타일이 적용되지 않는 경우
- Tailwind 클래스명 오타 확인
- cn() 함수 import 확인
- 조건부 클래스 로직 확인

---

이 체크리스트를 따라 구현하면 일관된 헤더를 쉽게 만들 수 있습니다!