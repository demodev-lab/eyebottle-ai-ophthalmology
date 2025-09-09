# Eyebottle 프로젝트 베이스라인 (Agent)

이 문서는 리포 내 README, CLAUDE.md, docs/ 문서를 바탕으로 정리한 빠른 이해·작업용 요약입니다. 신규 작업 시작 전 이 문서를 참고해 흐름과 규칙을 맞춰 주세요.

## TL;DR
- 목적: 안과 진료 워크플로우 자동화(검진결과 인쇄, 근시케어, 환자안내, 챗봇 등).
- 스택: Next.js 15(App Router) + React 19 + TypeScript + Tailwind v4, Supabase(Postgres), Clerk(Auth), Playwright(E2E), Resend(이메일), Gemini/OpenAI(챗봇).
- 실행: `npm run dev` → http://localhost:3000, 테스트: `npm test` 또는 `npm run test:ui`.

## 아키텍처 & 주요 경로
- App Router: `src/app/` (페이지·레이아웃·API). 챗봇 API: `src/app/api/chatbot-v2/route.ts`.
- 인쇄 기능: `src/app/exam-results/print/{diabetic|hypertension|comprehensive}/page.tsx`.
- 컴포넌트: `src/components/` (UI/도메인 컴포넌트), 유틸/라이브러리: `src/lib`, 공용 타입: `src/types`.
- 테스트: Playwright 스펙 `tests/*.spec.ts` (웹서버 자동 기동, headless 기본).

## 환경변수 & 설정
- 로컬: `.env.local` 사용(예시는 `.env.example`). 비밀정보는 절대 커밋 금지.
- 대표 키: Clerk, Supabase, Resend, AI 제공자 키(GEMINI_API_KEY, OPENAI_API_KEY 등).
- DB 타입 생성: `npm run gen:types` → `database.types.ts` (스키마 변경 후 필수).
- 배포: Vercel(main 브랜치 → 자동 배포), `vercel.json` 참고.

## 로컬 개발
- Node 22.x, npm 사용(pnpm 금지). WSL2에서 파일 변경 감지 이슈 시:
  - `WATCHPACK_POLLING=true CHOKIDAR_USEPOLLING=true npm run dev`
- 백그라운드 서버 실행 금지(포그라운드 유지). 포트: 3000.

## 챗봇 V2 개요
- 멀티 프로바이더 폴백: Gemini(Primary) → OpenAI(Fallback: GPT-5 nano → 4o-mini) → Mock(에러 처리).
- GPT-5 nano 주의: `max_completion_tokens`, `reasoning_effort` 파라미터 사용(문자열 minimal/low/medium/high).
- 상태/헬스체크 및 일일 사용량 제한 존재(문서: `docs/chatbot-plan/*`).

## 인쇄(Exam Results) 요약
- 실시간 미리보기와 동일 출력 목표, A4 최적화.
- styled-jsx 인라인 사용, 차트/아이콘 SVG 크기 분리, 1페이지 수납 위한 간격 축소.
- 병원 정보 Footer 공통 포함. 상세: `docs/guides/printing.md`.

## 테스트
- 명령: `npm test`(headless), `npm run test:ui`(디버깅 UI), `npm run test:debug`.
- 위치: `tests/`. 안정적 셀렉터(`data-testid`) 권장. 병렬·독립 실행 고려.

## 컨벤션(요지)
- 컴포넌트명: PascalCase, 변수/함수: camelCase.
- 파일명: 문서 기준 kebab-case 권장. 기존 스타일과 충돌 시 신규 파일부터 적용.
- 의료 특화: 한국어 UI, 용어 병기, 계산식·데이터 검증 필수, 환자 데이터 로그 금지.

## 자주 하는 작업
- DB 스키마 갱신 후 타입 재생성: `npm run gen:types` → 사용처 컴파일 확인.
- 챗봇 모델/키 교체: `.env.local` 수정 → 서버 재시작 → 헬스체크.
- 인쇄 레이아웃 조정: 인쇄 전용 페이지 + `@media print`에서 간격/폰트 조정.

## 참고 링크(리포 내부)
- 개요/가이드: `README.md`, `docs/README.md`
- 챗봇 계획: `docs/chatbot-plan/eyebottle-chatbot-plan-v3.md`
- 인쇄 가이드: `docs/guides/printing.md`
- DB 아키텍처: `docs/architecture/database.md`
- 설정/규칙: `docs/development/{setup,conventions}.md`, `CLAUDE.md`
