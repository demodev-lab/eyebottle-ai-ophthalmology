# 프로젝트 개요: 아이보틀 (Eyebottle)

## 프로젝트 목적
아이보틀은 **AI 기반 안과 진료 워크플로우 자동화** 시스템입니다. 안과 의료진의 반복적인 진료 업무를 자동화하여 작업 효율성을 3배 향상시키는 것이 목표입니다.

## 기술 스택
- **Frontend Framework**: Next.js 15.3.3 (App Router, React 19)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4, Shadcn/ui 컴포넌트 라이브러리
- **Authentication**: Clerk (Google OAuth 통합)
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel
- **Build Tool**: Turbopack (Next.js 15)
- **Icons**: Heroicons, Lucide React
- **Code Quality**: ESLint

## 주요 기능 (8가지 AI 도구)
1. **네컷 안과툰** - 만화 업로드 & PDF 다운로드
2. **아이보틀 챗봇** - 수술확인서·진단서 자동 작성 (개발 예정)
3. **📊 근시케어 차트 (MyoCare)** - 근시 진행 관리 시스템 ✅
4. **검진결과 작성** - DM,HTN,눈종검 회신서류 실시간 작성 & 인쇄 ✅
5. **진료녹음 메모** - STT 전사 & 클라우드 저장
6. **환자 안내자료** - 수술 전후 안내자료 PDF 제공 ✅
7. **문진 도우미** - 증상별 검사 플로차트/챗봇
8. **진료 도우미** - 보험코드, 주사 트래커, 청구 자동화

## 프로젝트 구조
- **Next.js App Router** 기반 구조
- `/src/app/` - 페이지 라우팅
- `/src/components/` - 재사용 가능한 UI 컴포넌트
- `/src/lib/` - 유틸리티 함수 및 비즈니스 로직
- `/src/types/` - TypeScript 타입 정의
- 글래스모피즘 디자인 및 완전 반응형 레이아웃

## 개발 현황
- MyoCare 근시케어 차트 시스템 완료 (대시보드, 환자 관리, 차트 시각화)
- 검진결과 작성 시스템 완료 (당뇨망막병증, 고혈압망막병증, 눈종합검진)
- 환자 안내자료 기능 완료
- 네컷 안과툰 기능 완료