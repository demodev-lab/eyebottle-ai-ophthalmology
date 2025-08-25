# Claude Code Templates 활용 가이드

## 📖 개요

Claude Code Templates는 Claude Code 프로젝트를 위한 종합 관리 도구입니다. 프로젝트 분석, 최적화, 실시간 모니터링까지 다양한 기능을 제공합니다.

- **버전**: v1.19.1
- **공식 사이트**: https://aitmpl.com
- **문서**: https://docs.aitmpl.com
- **설치일**: 2025-08-20

---

## 🚀 주요 기능

### 1. 📊 실시간 분석 대시보드
```bash
npx claude-code-templates --analytics
```
**실행 결과:**
- **URL**: http://localhost:3333
- **기능**: 78개 대화, 6개 프로젝트 분석
- **실시간**: WebSocket 기반 라이브 업데이트
- **추가 서비스**:
  - Claude API Proxy: http://localhost:3335
  - Console Bridge: WebSocket port 3334

**활용법:**
- 개발 중 Claude Code 사용 패턴 실시간 모니터링
- 프로젝트별 대화 통계 분석
- 성능 최적화 지점 식별

### 2. 🔌 MCP 서버 분석
```bash
npx claude-code-templates --mcp-stats
```
**현재 프로젝트 결과:**
- **총 4개 MCP 서버** 활성화
- **복잡도 분포**: ★★☆☆☆ (3개), ★★★☆☆ (1개)
- **카테고리**: Other (4개)

| 서버명 | 상태 | 복잡도 | 설명 |
|--------|------|--------|------|
| sequential-thinking | 활성화 | ★★☆☆☆ | 복잡한 사고 과정 |
| context7 | 활성화 | ★★☆☆☆ | 라이브러리 문서 검색 |
| playwright | 활성화 | ★★☆☆☆ | 브라우저 자동화 |
| supabase | 활성화 | ★★★☆☆ | 데이터베이스 관리 |

### 3. 🏥 시스템 헬스체크
```bash
npx claude-code-templates --health-check
```
**현재 상태:**
- ✅ OS: Linux 6.6.87.1-microsoft-standard-WSL2
- ✅ Node.js: v22.17.0
- ✅ 메모리: 15.6GB (12.7GB 여유)
- ✅ 인증: OAuth 로그인 (ko4185@gmail.com)
- ✅ 네트워크: Anthropic API 연결
- ⚠️ 개선점: Project Settings 일부 문제, Agents 디렉토리 없음

---

## 🎯 추천 사용 패턴

### 개발 시작 시
1. **헬스체크 실행**
   ```bash
   npx claude-code-templates --health-check
   ```
   - 시스템 상태 확인
   - 문제점 사전 식별

2. **분석 대시보드 실행**
   ```bash
   npx claude-code-templates --analytics
   ```
   - 백그라운드에서 실시간 모니터링
   - 브라우저에서 http://localhost:3333 접속

### 주기적 최적화
3. **명령어 사용 분석**
   ```bash
   npx claude-code-templates --command-stats
   ```
   - 자주 사용하는 명령어 패턴 분석
   - 최적화 기회 발견

4. **훅 분석**
   ```bash
   npx claude-code-templates --hook-stats
   ```
   - 자동화 훅 효율성 분석
   - 개선 포인트 제안

### 프로젝트 설정
5. **템플릿 적용**
   ```bash
   # JavaScript/TypeScript 프로젝트용
   npx claude-code-templates --template javascript-typescript --yes
   
   # 드라이 런 (미리보기)
   npx claude-code-templates --template javascript-typescript --dry-run
   ```

---

## 🛠️ 고급 기능

### 에이전트 관리
```bash
# 에이전트 대시보드
npx claude-code-templates --agents

# 특정 에이전트 설치
npx claude-code-templates --agent react,testing
```

### 모바일 인터페이스
```bash
# 모바일 최적화 채팅 인터페이스
npx claude-code-templates --chats-mobile
```

### 원격 접속 (Cloudflare Tunnel)
```bash
# 외부 접속 가능한 터널 생성
npx claude-code-templates --analytics --tunnel
```

---

## 📈 Eyebottle 프로젝트 최적화 권장사항

### 현재 강점
- ✅ **MCP 서버 완비**: Playwright, Supabase 등 핵심 도구 활성화
- ✅ **시스템 환경**: WSL2 + Node.js 최신 버전
- ✅ **프로젝트 구조**: package.json, .git, README.md 완비

### 개선 기회
1. **에이전트 디렉토리 생성**
   ```bash
   mkdir -p .claude/agents
   ```

2. **프로젝트 설정 최적화**
   - Invalid hook type 문제 해결 필요

3. **워크플로우 자동화**
   ```bash
   npx claude-code-templates --workflow "#medical-automation"
   ```

---

## 🔧 문제 해결

### 일반적인 문제
1. **포트 충돌**
   - 분석 대시보드: 3333 포트 사용
   - API 프록시: 3335 포트 사용
   - Console Bridge: 3334 포트 사용

2. **권한 문제**
   ```bash
   # Claude 디렉토리 권한 확인
   ls -la ~/.claude/
   ```

3. **네트워크 연결**
   ```bash
   # Anthropic API 연결 테스트
   curl -s https://api.anthropic.com/v1/health
   ```

### WSL2 특화 주의사항
- 메모리 사용량 모니터링 필요 (현재 15.6GB 할당)
- 파일 감시 기능 최적화 (`WATCHPACK_POLLING` 활용)

---

## 📊 실시간 모니터링 대시보드 활용

### 접속 방법
1. 터미널에서 `npx claude-code-templates --analytics` 실행
2. 브라우저에서 http://localhost:3333 접속
3. WebSocket 연결 자동 설정

### 주요 메트릭
- **대화 통계**: 프로젝트별 Claude Code 사용량
- **성능 모니터링**: 응답 시간, 메모리 사용량
- **MCP 서버 상태**: 실시간 연결 상태
- **파일 변경 추적**: 실시간 프로젝트 변경사항

---

## 🎯 맞춤 활용 전략

### 의료 소프트웨어 개발 (Eyebottle)
1. **테스트 자동화 최적화**
   - Playwright MCP 활용 모니터링
   - E2E 테스트 성능 분석

2. **데이터베이스 관리**
   - Supabase MCP 연동 상태 모니터링
   - 쿼리 성능 실시간 추적

3. **UI/UX 개발**
   - 실시간 화면 변경 추적
   - 사용자 인터랙션 분석

---

## 📝 업데이트 및 유지보수

### 정기 점검 (주 1회)
```bash
# 1. 헬스체크
npx claude-code-templates --health-check

# 2. MCP 서버 상태 점검
npx claude-code-templates --mcp-stats

# 3. 명령어 사용 패턴 분석
npx claude-code-templates --command-stats
```

### 성능 최적화 (월 1회)
```bash
# 훅 최적화 분석
npx claude-code-templates --hook-stats

# 전체 시스템 점검
npx claude-code-templates --health-check --verbose
```

## 🤖 Eyebottle 프로젝트 맞춤 고급 기능

### 추천 서브에이전트 (Subagents)

#### 1. **Testing Automation Agent**
```bash
# E2E 테스트 자동화 에이전트 설치
npx claude-code-templates --agent testing-automation --install
```
**활용 분야:**
- Playwright 테스트 자동 생성 및 실행
- API 엔드포인트 테스트 커버리지 분석
- 의료 데이터 입력 검증 테스트 자동화
- 회귀 테스트 자동 실행

#### 2. **Database Management Agent**
```bash
# Supabase 데이터베이스 관리 에이전트 설치
npx claude-code-templates --agent db-management --install
```
**활용 분야:**
- 스키마 마이그레이션 자동화
- RLS 정책 검증 및 최적화
- 의료 데이터 백업 및 보안 점검
- 쿼리 성능 모니터링

#### 3. **Next.js TypeScript Optimization Agent**
```bash
# Next.js 15 + TypeScript 최적화 에이전트 설치
npx claude-code-templates --agent nextjs-typescript --install
```
**활용 분야:**
- 의료 UI 컴포넌트 타입 안전성 강화
- App Router 최적화
- 서버 컴포넌트 vs 클라이언트 컴포넌트 자동 분류
- 번들 크기 최적화

#### 4. **Medical Data Validation Agent**
```bash
# 의료 데이터 검증 전용 에이전트 설치
npx claude-code-templates --agent medical-validation --install
```
**활용 분야:**
- 환자 데이터 입력 검증
- 의료 계산 로직 정확성 검증
- HIPAA/개인정보보호 규정 준수 검사
- 한국어 의료 용어 표준화 검증

### 자동화 훅 (Hooks) 설정

#### 1. **코드 품질 자동 검사**
```bash
# pre-commit 훅 설치
npx claude-code-templates --hook pre-commit-quality
```
**기능:**
- TypeScript 타입 에러 자동 검사
- ESLint + Prettier 자동 실행
- 의료 데이터 하드코딩 방지 검사
- 테스트 커버리지 임계값 검증

#### 2. **의료 보안 검사 훅**
```bash
# 보안 검사 훅 설치
npx claude-code-templates --hook security-medical
```
**기능:**
- 환자 정보 로깅 방지 검사
- API 키 하드코딩 검출
- SQL 인젝션 취약점 검사
- 의료 데이터 암호화 검증

#### 3. **Supabase 배포 자동화**
```bash
# Supabase 배포 자동화 훅 설치
npx claude-code-templates --hook supabase-deploy
```
**기능:**
- 마이그레이션 파일 자동 검증
- RLS 정책 테스트 자동 실행
- 프로덕션 배포 전 데이터베이스 백업
- 배포 후 헬스체크 자동 실행

### 워크플로우 템플릿

#### 1. **의료 기능 개발 워크플로우**
```bash
# 의료 기능 개발 전용 워크플로우 설치
npx claude-code-templates --workflow medical-feature-development
```
**단계:**
1. 의료 요구사항 분석 및 검증
2. 타입 안전성 보장 컴포넌트 생성
3. 의료 계산 로직 단위 테스트 작성
4. Playwright E2E 테스트 자동 생성
5. 보안 검사 및 규정 준수 검증

#### 2. **API 엔드포인트 개발 워크플로우**
```bash
# API 개발 워크플로우 설치
npx claude-code-templates --workflow api-development-medical
```
**단계:**
1. OpenAPI 스펙 자동 생성
2. 입력 검증 스키마 생성
3. 에러 핸들링 표준화
4. 레이트 리미팅 설정
5. 로깅 및 모니터링 설정

### 맞춤 설정 파일

#### 1. **Eyebottle 프로젝트 설정**
```bash
# 프로젝트 맞춤 설정 생성
npx claude-code-templates --config eyebottle-medical
```

**설정 내용:**
- 한국어 의료 용어 사전
- WSL2 환경 최적화 설정
- Supabase + Next.js 통합 설정
- Playwright 의료 테스트 템플릿

#### 2. **개발 환경 자동 설정**
```bash
# 개발 환경 완전 자동화
npx claude-code-templates --setup eyebottle-dev-env
```

**포함 내용:**
- .vscode 설정 최적화
- Git 훅 자동 설정
- ESLint/Prettier 의료 규칙 추가
- TypeScript 의료 타입 정의

---

## 🔗 관련 자료

- [Claude Code 공식 문서](https://docs.anthropic.com/en/docs/claude-code)
- [템플릿 갤러리](https://aitmpl.com)
- [MCP 서버 설정 가이드](https://docs.anthropic.com/en/docs/claude-code/mcp)
- [Playwright MCP 설정](../CLAUDE.md#testing)

---

## 📞 지원 및 피드백

- **GitHub**: https://github.com/davila7/claude-code-templates
- **이슈 리포트**: Claude Code 내장 피드백 기능 활용
- **커뮤니티**: Claude Code 공식 디스코드

---

*마지막 업데이트: 2025-08-20*  
*작성자: Claude Code AI Assistant*