# 헤더 네비게이션 가이드

> 최종 업데이트: 2025-01-19  
> 관련 문서: 
> - [헤더 디자인 원칙](/docs/components/header-design-principles.md)
> - [헤더 구현 체크리스트](/docs/components/header-implementation-checklist.md)

## 개요

이 문서는 아이보틀 프로젝트의 통합 헤더 네비게이션 시스템 사용 방법과 일관성 유지를 위한 가이드라인을 제공합니다.

## 📐 디자인 원칙

### 1. 일관된 순서
모든 페이지에서 헤더 요소는 다음 순서를 유지합니다:
- **로고 & 홈 링크** (왼쪽)
- **페이지 제목** (로고 옆)
- **커스텀 네비게이션** (탭/메뉴)
- **데모 영상 버튼** (옵션)
- **로그인/사용자 정보**
- **햄버거 메뉴** (오른쪽)

### 2. 통합 컴포넌트 사용
- 모든 페이지는 `AppHeader` 또는 `StickyAppHeader` 컴포넌트를 사용합니다
- 개별 페이지에서 헤더를 직접 구현하지 않습니다

## 🔧 구현 방법

### AppHeader 컴포넌트 사용

```tsx
import { AppHeader, StickyAppHeader } from '@/components/common/app-header';

// 기본 사용 (고정되지 않은 헤더)
<AppHeader 
  pageTitle="페이지 제목"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/DEMO_VIDEO_ID"
  demoVideoTitle="데모영상 제목"
/>

// Sticky 헤더 사용 (상단 고정 + 여백 자동 추가)
<StickyAppHeader 
  pageTitle="페이지 제목"
  showDemoVideo={false}
/>
```

### Props 설명

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `pageTitle` | string | undefined | 페이지 제목 (로고 옆에 표시) |
| `showDemoVideo` | boolean | false | 데모영상 버튼 표시 여부 |
| `demoVideoUrl` | string | undefined | 데모영상 URL |
| `demoVideoTitle` | string | undefined | 데모영상 버튼 툴팁 |
| `transparentOnTop` | boolean | false | 투명 배경 여부 (사용 비권장) |
| `className` | string | "" | 추가 CSS 클래스 |
| `customNavigation` | ReactNode | undefined | 커스텀 네비게이션 (탭/메뉴) |
| `showHomeText` | boolean | false | 홈에서 아이보틀 텍스트 표시 |

> ⚠️ **주의**: `showBetaBadge` prop은 제거되었습니다. 베타 배지는 더 이상 사용하지 않습니다.

## 📋 페이지별 구현 현황

### 1. 랜딩 페이지 (`/`)
```tsx
<StickyAppHeader 
  showHomeText={true}
  customNavigation={<LandingNavigation onUpdateClick={() => setIsUpdateModalOpen(true)} />}
/>
```

### 2. 검진결과 페이지 (`/exam-results`)
```tsx
<StickyAppHeader 
  pageTitle="검진결과 작성"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/viqOYiEOBNI?si=DCX41YBhlBs2GKgB"
  demoVideoTitle="검진결과 데모영상"
  customNavigation={<ExamTabNavigation selectedType={selectedType} onTypeChange={setSelectedType} />}
/>
```

### 3. 근시케어 차트 (`/myocare/*`)
```tsx
// layout.tsx에서 정의
<StickyAppHeader 
  pageTitle="근시케어 차트"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/pgTEwTZTKlk?si=vHAW42IClD6Q2Nvx"
  demoVideoTitle="근시케어 차트 데모영상"
  customNavigation={<MyoCareTabNavigation />}
/>
```

### 4. About 페이지 (`/about`)
```tsx
<StickyAppHeader 
  pageTitle="About Me"
  showDemoVideo={false}
/>
```

### 5. 환자 가이드 (`/patient-guides`)
```tsx
<StickyAppHeader 
  pageTitle="환자 안내자료"
  showDemoVideo={false}
/>
```

### 6. 안과 만화 (`/cartoons`)
```tsx
<StickyAppHeader 
  pageTitle="안과 만화"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/DEMO_CARTOON_GALLERY"
  demoVideoTitle="안과 만화 데모영상"
/>
```

## 🎨 커스터마이징

### 커스텀 네비게이션 추가
페이지별 탭이나 메뉴가 필요한 경우 `customNavigation` prop을 사용합니다:

```tsx
// 1. 네비게이션 컴포넌트 생성
function MyTabNavigation({ activeTab, onTabChange }) {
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

// 2. 헤더에 적용
<StickyAppHeader 
  pageTitle="내 페이지"
  customNavigation={<MyTabNavigation activeTab={tab} onTabChange={setTab} />}
/>
```

### QuickNavMenu 관리자 메뉴
관리자 권한이 있는 사용자에게는 자동으로 관리자 메뉴가 표시됩니다:
- Clerk의 `publicMetadata.role === 'admin'` 확인
- 관리자 메뉴는 일반 메뉴 아래 구분선과 함께 표시

## ⚠️ 주의사항

1. **직접 헤더 구현 금지**: 모든 페이지는 반드시 통합 헤더 컴포넌트를 사용해야 합니다
2. **z-index 관리**: 헤더는 `z-50`을 사용하므로, 추가 요소는 그 이하로 설정하세요
3. **모바일 대응**: 모바일에서는 햄버거 메뉴만 표시되므로 중요한 기능은 QuickNavMenu에 포함시키세요
4. **데모영상 URL**: YouTube URL은 전체 경로를 사용하세요 (단축 URL 사용 금지)
5. **베타 배지 제거**: `showBetaBadge` prop은 더 이상 사용하지 않습니다
6. **로고 스타일**: 로고는 항상 `rounded-xl` 적용
7. **페이지 배경**: `bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40` 사용 권장

## 🔄 마이그레이션 체크리스트

새 페이지 추가 또는 기존 페이지 업데이트 시:

- [ ] `AppHeader` 또는 `StickyAppHeader` import 추가
- [ ] 기존 헤더 코드 제거
- [ ] 적절한 props 설정 (pageTitle, showDemoVideo 등)
- [ ] 페이지별 특수 요소는 헤더 아래에 별도로 구현
- [ ] 모바일 반응형 테스트
- [ ] 이 문서에 페이지 정보 추가

## 📝 업데이트 이력

- 2025-07-19: 초기 문서 작성 및 6개 주요 페이지 통합 완료
- 향후 추가될 페이지도 동일한 가이드라인을 따라야 합니다