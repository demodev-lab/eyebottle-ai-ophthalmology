## 프로젝트 개요

- **이름**: Eyebottle AI Ophthalmology
- **목표**: 안과 진료 워크플로우 자동화 플랫폼. 환자 안내, 검사 결과 인쇄, 근시 케어, 챗봇 기반 문서 작성 등 반복 업무를 3배 이상 효율화.
- **주요 모듈**:
  - `src/app`: Next.js App Router 기반 페이지 및 API 라우트
  - `src/components`: 기능별 UI 컴포넌트 (exam-results, myocare, chatbot, eyeshot 등)
  - `src/lib`: Supabase/Clerk 연동, 챗봇 프로바이더, 데이터 마이그레이션 유틸리티
  - `src/types`: 도메인 타입 정의 (환자, 차트, 챗봇 등)
  - `tests`: Playwright E2E 테스트

## 핵심 기능 요약

- **검진결과 작성** (`src/app/exam-results`)
  - 당뇨/고혈압/종합 검진 양식 입력 및 실시간 A4 인쇄 미리보기
  - `src/components/exam-results/**`에 입력 폼·프린트 공용 컴포넌트 존재
  - 로컬 스토리지 및 Supabase 기반 데이터 저장 (`src/lib/exam-results-storage.ts`)
- **근시 케어(MyoCare)** (`src/app/myocare`)
  - 환자 진행 상태, 차트 시각화, 위험도 계산, EMR 템플릿 복사 기능
  - 주요 로직: `src/hooks/myocare/**`, `src/lib/myocare/**`, `src/components/myocare/**`
- **환자 안내자료** (`src/app/patient-guides`)
  - 안내자료 카드/상세/관리자 CRUD, PDF 및 YouTube 연동
  - Supabase API 기반 데이터 관리: `src/app/api/patient-guides/**`
  - 유틸리티 함수: `src/lib/utils.ts` (formatFileSize 등)
  - 마이그레이션 완료: 로컬스토리지 → Supabase (2025.10.19)
- **안과 만화 갤러리** (`src/app/cartoons`)
  - Masonry 레이아웃, 태그 필터, PDF 내보내기, 관리자 업로드
  - PDF 렌더링 컴포넌트: `src/components/cartoons/CartoonPDFExport.tsx`
- **AI 챗봇** (`src/app/chatbot`)
  - Clerk 인증 사용자 대상 문서 자동 작성 보조
  - 프로바이더 폴백(Gemini → OpenAI) 및 사용량 관리: `src/lib/chatbot/**`
  - 로컬 설정/예시 저장: `src/lib/chatbot/storage`
- **Eyeshot (주사·환자 관리)** (`src/app/eyeshot`)
  - 주사 일정, 환자 타임라인, 문서 관리. Supabase 연동 준비 중 (`src/lib/eyeshot/**`)
- **관리자/마이그레이션 도구**
  - `src/app/admin/**`, `src/app/migrate`, `src/app/pending-approval` 등에서 데이터 설정
  - Supabase 초기화 API: `src/app/api/setup-database/route.ts`

## 기술 스택

- **프레임워크**: Next.js 15(App Router) + React 19 + TypeScript 5
- **스타일**: Tailwind CSS v4, Shadcn UI 컴포넌트, lucide-react, Heroicons
- **상태/폼**: React Hook Form, Radix UI 기반 컴포넌트
- **인증/데이터**: Clerk, Supabase(PostgreSQL), 로컬스토리지 폴백
- **AI 연동**: Google Gemini, OpenAI (supabase MCP 서버 설정 지원)
- **테스트**: Playwright (`npm run test`, `npm run test:ui`)
- **기타**: Resend(이메일), node-cron(예약 작업), uuid, date-fns

## 실행 & 개발

- 의존성 설치: `pnpm install`
- 개발 서버: `pnpm dev` (사용자가 직접 실행)
- 빌드: `pnpm build`
- 배포: Vercel (main 브랜치 자동 배포), 도메인 `https://eyebottle.kr`
- 환경변수: `.env.local` (예시 `.env.local.example`)
  - Clerk/Supabase/Resend/AI 키 필수, 변경 시 `pnpm run gen:types` 필요
- Supabase 타입 생성: `pnpm run gen:types`
- 테스트: `pnpm test`, UI 디버그 `pnpm run test:ui`
- 코드 품질: `pnpm lint`, 포맷 `pnpm format`

## 폴더 구조 하이라이트

```
src/
├─ app/                  # Next.js 페이지 & API
│  ├─ exam-results/      # 검진결과 UI/인쇄 페이지
│  ├─ myocare/           # 근시케어 대시보드 & 설정
│  ├─ patient-guides/    # 환자 안내자료 목록/관리자
│  ├─ cartoons/          # 안과툰 갤러리 및 관리자
│  ├─ chatbot/           # AI 문서 작성 보조 챗봇
│  ├─ eyeshot/           # 주사/환자 관리 모듈
│  └─ api/               # 데이터/마이그레이션 관련 API
├─ components/           # 기능별 UI 컴포넌트
├─ hooks/                # 커스텀 훅 (myocare 등)
├─ lib/                  # 데이터/챗봇/스토리지 유틸
├─ types/                # TypeScript 타입 정의
└─ tests/                # Playwright 테스트 스펙
```

## 최근 작업 동향 (2025년 하반기)

- Tailwind v4 및 React 19로 마이그레이션 완료, Turbopack 도입
- 챗봇 V2: 다중 프로바이더, 병원 정보 자동 삽입, 사용량 제한 처리
- Exam Results 인쇄 레이아웃 개선 및 병원 로고/양식 최신화 (2025.01~)
- MyoCare 차트 타입 정리 및 EMR 템플릿 자동화, 위험도 계산 강화
- 환자 안내자료·안과툰 관리자 기능 고도화 및 PDF/모달 UI 통일 (2025.07~12)
- **환자 안내자료 Supabase 연동 완료** (2025.10.19)
  - 로컬스토리지 → Supabase 마이그레이션 완료
  - API 라우트 구현: GET, POST, PUT, DELETE (`/api/patient-guides/**`)
  - 관리자 페이지 및 일반 사용자 페이지 Supabase API 연동
  - RLS(Row Level Security) 비활성화 (Service Role Key 사용)
- Eyeshot 모듈 확장: 주사 스케줄 관리, 환자별 타임라인, 문서 업로드 준비
- Supabase 마이그레이션 준비: `/api/migrate-data`, `scripts/migrate-data-to-supabase.ts`
- **대규모 코드베이스 리팩토링** (2025.11.19)
  - TypeScript 설정 강화: `noImplicitAny: true`, `strict: true`, 빌드 에러 체크 활성화
  - Next.js 15 호환: API 라우트 params를 Promise로 변경
  - 중복 코드 제거: 컴포넌트 파일, calculateAge 함수, formatFileSize 유틸리티 통합
  - Deprecated 파일 삭제: `patient-guide-storage.ts` → Supabase API만 사용
  - 사용되지 않는 의존성 제거: @notionhq/client, svix
  - 에러 처리 표준화: `src/lib/error-handler.ts` 통합 유틸리티 생성
  - 에러 바운더리 추가: `src/components/common/error-boundary.tsx`
  - Supabase 타입 재생성: 최신 데이터베이스 스키마 반영

## 협업 가이드

- 커밋 컨벤션: `feat:`, `fix:`, `refactor:` 등 Conventional Commits (영어/한국어 모두 허용)
- PR: 기능 요약, 스크린샷(필요 시), 테스트 결과, 리스크 공유
- 테스트/빌드 검증 후 PR 생성 (`pnpm lint`, `pnpm test`, `pnpm build` 권장)
- 민감 정보 커밋 금지. 환경변수 추가 시 `.env.local.example` 업데이트

## 참고 문서

- `README.md`: 전체 기능, 개발 설정, 로드맵
- `AGENT_BASELINE.md`: 요약 정보 및 챗봇/인쇄 주의 사항
- `docs/`: PRD, 가이드, 업데이트 로그, Supabase 문서 등
- `docs/database/supabase.md`: 데이터베이스 환경 셋업 메모
- `CLAUDE.md`: 에이전트 협업 수칙
