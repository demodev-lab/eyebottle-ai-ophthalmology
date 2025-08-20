# 아이보틀 문서

> AI 기반 안과 진료 자동화 플랫폼의 기술 문서

## 📚 문서 구조

### 🛠️ 개발 가이드
- **[개발 환경 설정](./development/setup.md)** - WSL2, Node.js, npm 설정
- **[코딩 컨벤션](./development/conventions.md)** - 파일명, 컴포넌트, 스타일 규칙
- **[테스트 가이드](./development/testing.md)** - Playwright 테스트 작성법

### 🏗️ 시스템 아키텍처
- **[데이터베이스](./architecture/database.md)** - Supabase 설정, 마이그레이션, SQL 가이드

### 🎯 배포 가이드
- **[배포 설정](./deployment/)** - Vercel 배포 및 환경 설정

### 📖 사용자 가이드
- **[인쇄 가이드](./guides/printing.md)** - A4 인쇄 최적화, 한국어 폰트
- **[이메일 설정](./guides/email-setup.md)** - Resend API 설정
- **[병원 설정](./guides/hospital-settings.md)** - 병원 정보 관리

### 📋 PRD (Product Requirements Document)
- **[MyoCare 차트](./prd/myocare-chart-prd-v3.md)** - 근시 관리 시스템
- **[검진 결과](./prd/exam-results-prd.md)** - 당뇨/고혈압 망막병증 진단

### 🤖 챗봇 계획
- **[챗봇 V2](./chatbot-plan/)** - AI 챗봇 개발 계획
- **[프롬프트 관리](./chatbot-prompts/)** - 의료 AI 프롬프트

## 🚀 빠른 시작

### 새로운 개발자
1. [개발 환경 설정](./development/setup.md) 따라하기
2. [코딩 컨벤션](./development/conventions.md) 숙지
3. [테스트 가이드](./development/testing.md)로 첫 테스트 작성

### 기존 개발자
- 변경사항: `.cursor/rules` 대폭 간소화
- 새로운 구조: `docs/` 폴더 체계적 재구성
- 중요: 백그라운드 서버 실행 금지 규칙 확인

## 🔗 관련 링크

- **GitHub**: [eyebottle-ai-ophthalmology](https://github.com/...)
- **Supabase**: [Dashboard](https://app.supabase.com)
- **Vercel**: [eyebottle.kr](https://eyebottle.kr)

## 📞 문의

- GitHub Issues
- 프로젝트 리드 연락
- 긴급 상황 대응 가이드: [데이터베이스 문서](./architecture/database.md#긴급-상황-대응)