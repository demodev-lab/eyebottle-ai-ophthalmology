# 진료녹음 메모 페이지 통합 PRD

**제품명**: 아이보틀 진료 녹음 웹 소개 페이지
**버전**: 1.0
**작성일**: 2025-11-23
**상태**: 구현 준비 중

---

## 1. 제품 개요

### 1.1 목적 및 비전
- **목적**: 아이보틀 웹사이트에 Windows 데스크톱 앱 "아이보틀 진료 녹음" 소개 페이지 추가
- **비전**: 웹과 Windows 앱을 연결하여 사용자가 쉽게 다운로드 및 정보를 얻을 수 있도록 통합
- **핵심 가치**: 정보 제공, 다운로드 유도, 디자인 통일성

### 1.2 타겟 사용자
- **주 사용자**: 아이보틀 웹사이트 방문자
- **부 사용자**: 진료 녹음 솔루션을 찾는 의료진
- **사용 환경**: 웹 브라우저 (모바일, 태블릿, 데스크톱)

### 1.3 Windows 앱 정보
- **앱 이름**: 아이보틀 진료 녹음 (Eyebottle Medical Recorder)
- **버전**: v1.3.0
- **플랫폼**: Windows 10/11
- **기술**: Flutter 3.35.3 (Dart)
- **라이선스**: MIT (무료)
- **Microsoft Store**: https://apps.microsoft.com/detail/9ndzb0qsl928
- **GitHub**: https://github.com/Eyebottle/eyebottlelee

---

## 2. 핵심 기능 명세

### 2.1 메인 페이지 카드 수정

#### 현재 상태 (src/app/page.tsx:756-767)
```tsx
{/* 진료녹음 메모 */}
<div className="h-full flex flex-col bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-slate-200/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
  <div className="flex items-center justify-center h-16 w-16 mb-6 bg-gradient-to-br from-amber-100 to-orange-200 rounded-2xl shadow-inner-sm">
    <MicrophoneIcon className="h-8 w-8 text-amber-600" />
  </div>
  <h3 className="text-xl font-bold text-slate-800 mb-3">진료녹음 메모</h3>
  <p className="text-slate-500 leading-relaxed">간편 사용 녹화 제공</p>
  <div className="mt-4 text-sm font-medium text-orange-600">
    <p>• 자동 녹음 & STT 전사</p>
    <p>• 클라우드 저장&정리</p>
  </div>
</div>
```

#### 변경 후
```tsx
{/* 진료녹음 메모 */}
<Link href="/recording" className="block rounded-3xl focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500 h-full">
  <div className="h-full flex flex-col bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-slate-200/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
    <div className="flex items-center justify-center h-16 w-16 mb-6 bg-gradient-to-br from-amber-100 to-orange-200 rounded-2xl shadow-inner-sm">
      <MicrophoneIcon className="h-8 w-8 text-amber-600" />
    </div>
    <div className="flex items-center gap-x-3 mb-3">
      <h3 className="text-xl font-bold text-slate-800">진료녹음 메모</h3>
      <span className="text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 py-1 rounded-full">
        Windows
      </span>
    </div>
    <p className="text-slate-500 leading-relaxed">진료 대화 자동 녹음 앱</p>
    <div className="mt-4 text-sm font-medium text-orange-600">
      <p>• Windows 데스크톱 앱</p>
      <p>• Microsoft Store 다운로드</p>
    </div>
  </div>
</Link>
```

**변경 사항**:
1. ✅ `<Link href="/recording">` 추가
2. ✅ "Windows" 배지 추가 (다른 기능들과 구별)
3. ✅ 설명 변경: "간편 사용 녹화 제공" → "진료 대화 자동 녹음 앱"
4. ✅ 기능 설명 변경:
   - "자동 녹음 & STT 전사" → "Windows 데스크톱 앱"
   - "클라우드 저장&정리" → "Microsoft Store 다운로드"

### 2.2 소개 페이지 생성 (src/app/recording/page.tsx)

#### 페이지 구조
```
/recording
├── 히어로 섹션
│   ├── 앱 아이콘 (MicrophoneIcon)
│   ├── 제목: "아이보틀 진료 녹음"
│   ├── 부제목: Windows 데스크톱 애플리케이션
│   ├── CTA 버튼: Microsoft Store 다운로드
│   ├── GitHub 링크
│   └── 버전 정보 (v1.3.0, Windows 10/11, MIT)
├── 주요 기능 섹션 (6개 카드)
│   ├── 자동 녹음 시스템
│   ├── 스마트 파일 관리
│   ├── 자동 실행 관리자
│   ├── 진료 최적화
│   ├── Voice Activity Detection
│   └── 직관적 사용자 경험
├── 프라이버시 & 제어 섹션
├── 기술 스택 섹션
└── CTA 섹션 (다운로드 + 홈으로 돌아가기)
```

#### 디자인 시스템 적용
**배경**:
```tsx
<div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-orange-50/40">
```

**헤더**:
```tsx
<StickyAppHeader />
```

**히어로 섹션**:
```tsx
<div className="max-w-5xl mx-auto text-center mb-20">
  <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-200 rounded-3xl shadow-lg mb-8">
    <MicrophoneIcon className="w-12 h-12 text-amber-600" />
  </div>

  <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
    아이보틀 진료 녹음
  </h1>

  <p className="text-xl text-slate-600 mb-8 leading-relaxed max-w-3xl mx-auto">
    진료 중 환자와의 대화를 <strong>자동으로 녹음</strong>하고 체계적으로 관리하는<br />
    <strong>Windows 데스크톱 애플리케이션</strong>
  </p>
</div>
```

**CTA 버튼**:
```tsx
<a
  href="https://apps.microsoft.com/detail/9ndzb0qsl928?hl=ko-KR&gl=KR"
  target="_blank"
  rel="noopener noreferrer"
  className="group inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-blue-700 hover:to-indigo-700 ring-1 ring-blue-600/20"
>
  <ArrowDownTrayIcon className="w-6 h-6 mr-2 group-hover:animate-bounce" />
  Microsoft Store에서 다운로드
</a>
```

**기능 카드**:
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
  {/* 자동 녹음 시스템 */}
  <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
    <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-red-100 to-rose-200 rounded-xl mb-6">
      <ClockIcon className="w-7 h-7 text-red-600" />
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-3">자동 녹음 시스템</h3>
    <ul className="space-y-2 text-slate-600">
      <li className="flex items-start">
        <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
        <span>진료 시간표 기반 자동 녹음 시작/정지</span>
      </li>
      {/* ... */}
    </ul>
  </div>
</div>
```

### 2.3 Quick Navigation Menu 수정

**위치**: `src/components/common/quick-nav-menu.tsx:98`

**현재**:
```tsx
{
  name: '진료녹음 메모',
  href: '#',
  icon: MicrophoneIcon,
}
```

**변경 후**:
```tsx
{
  name: '진료녹음 메모',
  href: '/recording',
  icon: MicrophoneIcon,
}
```

---

## 3. 기술 명세

### 3.1 파일 구조
```
src/
├── app/
│   ├── page.tsx                          # 메인 페이지 카드 수정
│   └── recording/
│       └── page.tsx                      # 신규 소개 페이지
└── components/
    └── common/
        └── quick-nav-menu.tsx             # 링크 수정
```

### 3.2 사용 컴포넌트 및 아이콘
**Heroicons**:
- `MicrophoneIcon` (카드 아이콘)
- `ArrowDownTrayIcon` (다운로드 버튼)
- `CheckCircleIcon` (체크 아이콘)
- `ClockIcon`, `CloudIcon`, `ChartBarIcon`, `Cog6ToothIcon`, `DocumentTextIcon`

**Shadcn/ui**:
- 없음 (순수 HTML + Tailwind)

**Next.js**:
- `Link` (네비게이션)
- `StickyAppHeader` (헤더)

### 3.3 외부 링크
- **Microsoft Store**: https://apps.microsoft.com/detail/9ndzb0qsl928?hl=ko-KR&gl=KR
- **GitHub**: https://github.com/Eyebottle/eyebottlelee

---

## 4. 디자인 시스템 준수

### 4.1 색상 팔레트
```css
/* 주요 색상 */
--recording-amber: #F59E0B (amber-500)
--recording-orange: #F97316 (orange-500)
--recording-red: #EF4444 (red-500)

/* 배경 그라데이션 */
from-slate-50 via-amber-50/30 to-orange-50/40

/* 카드 배경 */
bg-white/60 backdrop-blur-sm
```

### 4.2 간격 및 레이아웃
- **컨테이너**: `container mx-auto px-6 lg:px-8 py-20 lg:py-28`
- **섹션 간격**: `mb-20`
- **카드 그리드**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- **카드 패딩**: `p-8`
- **Border Radius**: `rounded-2xl`, `rounded-3xl`

### 4.3 호버 효과
```tsx
className="hover:shadow-xl hover:scale-105 transition-all duration-300 transform"
```

### 4.4 반응형
- **모바일**: 기본 스타일
- **md (768px)**: 2열 그리드
- **lg (1024px)**: 3열 그리드, 큰 폰트

---

## 5. Windows 앱 주요 기능 (소개 페이지 콘텐츠)

### 5.1 자동 녹음 시스템
- 진료 시간표 기반 자동 녹음 시작/정지
- 10분 단위 자동 파일 분할
- 요일별 AM/PM 시간 설정 가능

### 5.2 스마트 파일 관리
- **WAV → AAC 자동 변환** (용량 83% 절감)
- 날짜별 자동 폴더 정리
- OneDrive 자동 백업 연동

### 5.3 자동 실행 관리자 (v1.3.0 신규)
- EMR, PACS 뷰어 순차 실행
- 드래그 앤 드롭 순서 조정
- 개별 프로그램 활성화/비활성화

### 5.4 진료 최적화
- 마이크 자동 진단 및 입력 레벨 감지
- 실시간 볼륨 미터 모니터링
- 시스템 트레이 백그라운드 동작

### 5.5 Voice Activity Detection
- 조절 가능한 민감도 설정
- 64/48/32kbps 품질 프리셋
- Makeup Gain 지원 (+0~12dB)

### 5.6 직관적 사용자 경험
- 3탭 인터페이스 (대시보드/설정/자동실행)
- 주간 일정 캘린더 뷰
- 내장 종합 도움말 센터

---

## 6. 구현 체크리스트

### 6.1 파일 수정
- [ ] `src/app/page.tsx` - 메인 카드 수정 (756-767줄)
- [ ] `src/components/common/quick-nav-menu.tsx` - 링크 수정 (98줄)

### 6.2 파일 생성
- [ ] `src/app/recording/page.tsx` - 소개 페이지 생성

### 6.3 디자인 검증
- [ ] 글래스모피즘 효과 적용
- [ ] 그라데이션 배경 적용
- [ ] 반응형 레이아웃 확인
- [ ] 호버 효과 확인
- [ ] 접근성 (aria-label, focus-visible) 확인

### 6.4 기능 검증
- [ ] 메인 페이지 카드 클릭 → `/recording` 이동
- [ ] Quick Navigation 메뉴 클릭 → `/recording` 이동
- [ ] Microsoft Store 링크 클릭 → 새 탭 열림
- [ ] GitHub 링크 클릭 → 새 탭 열림
- [ ] 홈으로 돌아가기 버튼 → `/` 이동

### 6.5 테스트
- [ ] 모바일 (375px) 레이아웃 확인
- [ ] 태블릿 (768px) 레이아웃 확인
- [ ] 데스크톱 (1024px 이상) 레이아웃 확인
- [ ] 빌드 에러 없음 (`pnpm build`)
- [ ] ESLint 에러 없음 (`pnpm lint`)

---

## 7. 배포 및 업데이트

### 7.1 업데이트 노트 추가
`src/data/updates.ts`에 다음 업데이트 추가:
```typescript
{
  id: 'update-recording-integration',
  version: '진료녹음 메모 통합',
  date: '2025-11-23',
  category: '신규 기능',
  title: '진료녹음 Windows 앱 소개 페이지 추가',
  description: '아이보틀 진료 녹음 Windows 데스크톱 앱 다운로드 및 소개 페이지가 추가되었습니다.',
  highlights: [
    '메인 페이지 "진료녹음 메모" 카드에서 소개 페이지로 이동 가능',
    'Windows 앱 주요 기능 6가지 상세 소개',
    'Microsoft Store 다운로드 링크 및 GitHub 저장소 연결'
  ]
}
```

### 7.2 README.md 업데이트
"주요 기능" 섹션에서 "진료녹음 메모" 설명 업데이트:
```markdown
5. **🎙️ 진료녹음 메모** - Windows 데스크톱 앱 소개 ([다운로드](https://apps.microsoft.com/detail/9ndzb0qsl928))
```

---

## 8. 성공 지표

### 8.1 사용자 경험
- 메인 페이지에서 1클릭으로 소개 페이지 접근
- 소개 페이지에서 1클릭으로 Microsoft Store 이동
- 모든 화면 크기에서 가독성 유지

### 8.2 정보 전달
- Windows 앱의 6가지 주요 기능 명확히 전달
- 다운로드 경로 명확히 제시 (Microsoft Store)
- GitHub 오픈소스 프로젝트 투명하게 공개

### 8.3 디자인 통일성
- 기존 페이지들(cartoons, patient-guides)과 동일한 디자인 언어
- 색상 팔레트 준수 (amber/orange 계열)
- 일관된 호버 효과 및 애니메이션

---

## 9. 향후 계획

### 9.1 단기 (1개월)
- [ ] 사용자 피드백 수집
- [ ] 페이지 방문 통계 분석 (Vercel Analytics)
- [ ] Microsoft Store 다운로드 수 추적

### 9.2 중기 (3개월)
- [ ] Windows 앱 업데이트 시 웹 페이지 동기화
- [ ] 데모 영상 추가 검토
- [ ] 사용자 가이드 링크 추가

### 9.3 장기 (6개월)
- [ ] macOS 버전 출시 시 멀티 플랫폼 지원 페이지로 확장
- [ ] 웹 기반 간단한 녹음 기능 추가 검토

---

## 10. 참고 자료

### 10.1 프로젝트 문서
- `docs/ui-ux/rules.md` - UI/UX 가이드라인
- `docs/ui-ux/README.md` - 디자인 시스템
- `docs/prd/medical-recording-prd.md` - Windows 앱 PRD

### 10.2 Windows 앱 정보
- GitHub: https://github.com/Eyebottle/eyebottlelee
- Microsoft Store: https://apps.microsoft.com/detail/9ndzb0qsl928
- README.md: 기술 스택 및 기능 상세 설명

### 10.3 기존 페이지 참고
- `src/app/cartoons/page.tsx` - 디자인 패턴 참고
- `src/app/patient-guides/page.tsx` - 레이아웃 참고
- `src/app/page.tsx` - 메인 페이지 카드 디자인

---

**작성자**: Claude
**검토자**: -
**승인자**: -
**최종 수정일**: 2025-11-23
