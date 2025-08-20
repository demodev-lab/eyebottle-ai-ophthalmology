# 코딩 컨벤션

## 파일명 및 디렉토리

### 파일명 규칙
- 모든 파일명은 `kebab-case` 사용
- 예: `not-found.tsx`, `mdx-components.tsx`

### 디렉토리 구조
```
src/
├── app/              # 라우팅 전용 (page.tsx, layout.tsx만)
├── actions/          # Server Actions (API 대신 사용)
├── components/       # 공통 컴포넌트
├── constants/        # 공통 상수
├── hooks/           # 공통 훅
├── utils/           # 유틸 함수
├── states/          # 전역 상태 (Jotai)
└── types/           # TypeScript 타입 정의
```

## 네이밍 컨벤션

### 변수/함수
- `camelCase` 사용
- TypeScript 타입 필수 정의

### 컴포넌트
- 컴포넌트명: `PascalCase`
- 파일명: `kebab-case`
- 재사용 가능하도록 설계

### 이벤트 핸들러
- `handle` 접두사 사용 (handleClick, handleSubmit)

## 기술 스택 규칙

### UI 컴포넌트
- **TailwindCSS v4**: 모든 스타일링
- **ShadCN**: 모든 UI 컴포넌트 (`npx shadcn@latest add [component]`)
- **Lucide React**: 모든 아이콘 (`import { IconName } from 'lucide-react'`)

### 상태 관리
- **Jotai**: 전역 상태 관리 (최소한으로 사용)
- **React Query**: 데이터 페칭

### 데이터베이스
- **Supabase**: `@supabase/supabase-js`, `@supabase/ssr`
- 클라이언트 파일은 `utils/supabase/` 폴더에 배치

## 의료 특화 규칙

### 한국어 UI
- 모든 사용자 인터페이스는 한국어
- 의료 용어는 한국어-영어 병기

### 의료 데이터 검증
- 모든 의료 계산식 검증 필수
- 안전 범위 내 데이터만 허용
- 환자 데이터 로그 금지

### 인쇄 최적화
- A4 용지 기준 레이아웃
- 한국어 폰트 지원 (`font-family: 'Malgun Gothic'`)
- `@media print` 스타일 필수