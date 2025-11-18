# 레거시 파일 정리 가이드

> 작성일: 2025-11-18
> 목적: 코드베이스 내 불필요한 레거시 파일 식별 및 정리 계획

## 📋 목차

- [즉시 삭제 가능한 파일들](#즉시-삭제-가능한-파일들)
- [주의해서 삭제해야 할 파일들](#주의해서-삭제해야-할-파일들)
- [보존해야 할 파일들](#보존해야-할-파일들)
- [정리 후 예상 효과](#정리-후-예상-효과)

---

## 즉시 삭제 가능한 파일들

### 1. 빈 디렉토리

#### `windows-to-wsl2-screenshots/`
- **상태**: 빈 디렉토리
- **사유**: 내용물 없음
- **대체**: 없음
- **삭제 안전도**: ✅ 안전

```bash
rm -rf windows-to-wsl2-screenshots/
```

---

### 2. 백업/참조 코드 (사용되지 않음)

#### `reference/`
- **경로**: `reference/oph/cartoons/`, `reference/oph/patient-guides/`
- **파일 수**: 20개
- **사유**:
  - src/ 디렉토리에서 전혀 import되지 않음
  - cartoons와 patient-guides의 구 버전 백업 코드
  - `cartoon-storage.ts`를 참조하지만 실제 앱에서는 사용 안 함
- **대체**: `src/app/cartoons/`, `src/app/patient-guides/`, `src/components/cartoons/`, `src/components/patient-guides/`
- **삭제 안전도**: ✅ 안전 (필요시 git history에서 복구 가능)

```bash
rm -rf reference/
```

---

### 3. 개발/테스트 스크린샷

#### `screenshot/`
- **파일**:
  - `dashboard-img.JPG` (65KB)
  - `error-Screenshot-2025-06-30.JPG` (226KB)
  - `인쇄옵션.png` (44KB)
- **사유**: 개발 중 캡처한 임시 스크린샷, 문서에서 참조되지 않음
- **대체**: 필요시 docs/에 정리해서 저장
- **삭제 안전도**: ✅ 안전 (docs에 필요하면 이동 후 삭제)

```bash
rm -rf screenshot/
```

---

### 4. 생성된 테스트 리포트

#### `playwright-report/`
- **사유**: Playwright 테스트 실행 시 자동 생성되는 리포트
- **대체**: 필요시 `pnpm test` 재실행으로 재생성
- **삭제 안전도**: ✅ 안전 (자동 생성 파일)
- **참고**: `.gitignore`에 추가 권장

```bash
rm -rf playwright-report/
```

---

### 5. 루트 레벨 임시 스크립트 및 로그

#### 자동 인사 관련 파일들
```
claude-auto-greet.js      (7.6KB)
claude-auto-greet.out     (586B)
claude-greet.log          (2.3KB)
claude-greet.pid          (8B)
test-greet.js             (7.0KB)
README-auto-greet.md      (문서)
```
- **사유**: WSL 환경에서 클로드 코드 자동 인사 프로그램 (프로젝트와 무관)
- **대체**: 필요시 개인 스크립트 저장소로 이동
- **삭제 안전도**: ✅ 안전

#### 테스트 스크립트
```
create-timeline-test-data.js  (5.5KB)
test-emr-template.js          (5.3KB)
```
- **사유**: 일회성 테스트 스크립트
- **대체**: 필요시 `tests/` 디렉토리로 이동
- **삭제 안전도**: ⚠️ 내용 확인 후 삭제

#### nohup 로그
```
nohup.out  (3.7KB)
```
- **사유**: `nohup` 명령어 실행 시 생성된 로그
- **대체**: 없음
- **삭제 안전도**: ✅ 안전

```bash
# 자동 인사 관련
rm claude-auto-greet.js claude-auto-greet.out claude-greet.log claude-greet.pid test-greet.js README-auto-greet.md

# 테스트 스크립트 (내용 확인 후)
rm create-timeline-test-data.js test-emr-template.js

# nohup 로그
rm nohup.out
```

---

### 6. npm 락 파일 (pnpm 사용 중)

#### `package-lock.json`
- **사유**: 프로젝트는 pnpm을 사용하므로 `pnpm-lock.yaml`만 필요
- **대체**: `pnpm-lock.yaml`
- **삭제 안전도**: ✅ 안전
- **참고**: `.gitignore`에 추가 권장

```bash
rm package-lock.json
```

---

## 주의해서 삭제해야 할 파일들

### 1. 아카이브 폴더

#### `achives/` (오타: archives)
```
CLAUDE_CODE_GUIDE.md
dev-hot-reload.bat
dev-npm.bat
dev.bat
dev.sh
login.md
PROJECT_HISTORY.md
schema-dump.sql
setup-permissions.sql
VERCEL_ENV_SETUP.md
```
- **사유**:
  - 폴더명 오타 (`achives` → `archives`) <!-- cSpell:ignore achives -->
  - 구 버전 Windows 배치 스크립트 (`.bat`)
  - 구 버전 문서 및 SQL 덤프
- **보존 가치**:
  - `PROJECT_HISTORY.md`: 프로젝트 히스토리 (docs로 이동 고려)
  - `schema-dump.sql`, `setup-permissions.sql`: DB 스키마 참고용 (supabase/migrations로 이동 고려)
- **삭제 안전도**: ⚠️ 일부 파일 검토 후 이동/삭제

**추천 작업**:
```bash
# 1. 보존할 파일 이동
mv achives/PROJECT_HISTORY.md docs/archive/
mv achives/schema-dump.sql supabase/migrations/archive/
mv achives/setup-permissions.sql supabase/migrations/archive/

# 2. 나머지 삭제
rm -rf achives/
```

---

### 2. 프롬프트 저장 폴더

#### `prompts/`
- **파일 수**: 71개 (타임스탬프 기반 .md 파일)
- **사유**:
  - AI 프롬프트 히스토리/백업
  - `.gitignore`에 이미 등록됨 (민감 정보)
- **보존 가치**: 팀 내부 참고용 프롬프트 템플릿
- **삭제 안전도**: ⚠️ 개인 백업 후 삭제 고려
- **참고**: 이미 git에서 제외되어 있으므로 로컬 판단

```bash
# 개인 백업 후 삭제
tar -czf prompts-backup-$(date +%Y%m%d).tar.gz prompts/
mv prompts-backup-*.tar.gz ~/backups/
rm -rf prompts/
```

---

### 3. 마이그레이션 관련 파일들

#### 환자 안내자료 마이그레이션

##### `src/app/patient-guides/migrate/page.tsx`
- **사유**: 로컬스토리지 → Supabase 마이그레이션 페이지
- **현재 상태**: AGENTS.md에 따르면 "마이그레이션 완료" (2025.10.19)
- **사용 여부**: 마이그레이션 완료 후에는 불필요
- **삭제 안전도**: ⚠️ 마이그레이션 완전 종료 확인 후 삭제

##### `src/lib/patient-guide-migration.ts`
- **사용처**: `src/app/patient-guides/migrate/page.tsx`에서만 사용
- **사유**: migrate 페이지 삭제 시 함께 삭제 가능
- **삭제 안전도**: ⚠️ migrate 페이지와 함께 삭제

##### `src/app/api/migrate-data/route.ts`
- **기능**: `/migrate` 페이지로 리다이렉트하는 역할만 수행
- **사유**: 실질적 기능 없음, migrate 페이지로 충분
- **삭제 안전도**: ⚠️ 외부 링크 참조 확인 후 삭제

**마이그레이션 완료 확인 후 삭제**:
```bash
# 1. 마이그레이션 완전 종료 확인
# 2. 삭제
rm src/app/patient-guides/migrate/page.tsx
rm src/lib/patient-guide-migration.ts
rm -rf src/app/api/migrate-data/
```

#### 챗봇 마이그레이션

##### `src/lib/chatbot/migration/`
- **파일**: `data-migrator.ts`, `migration-test.ts`
- **사용처**: `src/app/api/test-migration/route.ts`
- **사유**: 챗봇 설정 마이그레이션 및 테스트
- **삭제 안전도**: ⚠️ 챗봇 마이그레이션 완료 여부 확인 필요

##### `src/app/api/test-migration/route.ts`
- **기능**: 챗봇 마이그레이션 테스트 API
- **사유**: 개발/테스트 전용 API
- **삭제 안전도**: ⚠️ 프로덕션에서는 불필요

---

### 4. 스토리지 레거시 파일들

#### `src/lib/patient-guide-storage.ts`
- **사용처**:
  - `src/app/patient-guides/admin/page.tsx`
  - `src/app/patient-guides/page.tsx`
  - `src/app/patient-guides/[id]/page.tsx`
  - `reference/oph/patient-guides/**` (레거시)
- **사유**: **여전히 실제 앱에서 사용 중!**
- **삭제 안전도**: ❌ **삭제 불가** (현재 활성 코드)
- **참고**: Supabase 마이그레이션 완료되었지만, formatFileSize 등 유틸리티 함수 때문에 사용 중

#### `src/lib/cartoon-storage.ts`
- **사용처**: `reference/oph/cartoons/**`에서만 사용
- **사유**: reference 폴더는 레거시 백업이므로 함께 삭제 가능
- **삭제 안전도**: ✅ reference/ 폴더와 함께 삭제

#### `src/lib/exam-results-storage.ts`
- **사용처**:
  - `src/app/exam-results/page.tsx`
  - `src/components/exam-results/recent-exams/recent-exams-list.tsx`
- **사유**: **검진결과 기능에서 활발히 사용 중**
- **삭제 안전도**: ❌ **삭제 불가** (현재 활성 코드)

#### `src/lib/storage-helpers.ts`
- **사용처**: `src/lib/patient-guide-storage.ts`, `src/lib/cartoon-storage.ts`
- **사유**: 스토리지 관련 공통 헬퍼
- **삭제 안전도**: ⚠️ cartoon-storage 삭제 후 patient-guide-storage 의존성 확인 필요

---

### 5. 테스트 페이지

#### `src/app/_test/page.tsx`
- **사유**: 개발 테스트용 페이지
- **삭제 안전도**: ⚠️ 프로덕션 배포 시 접근 불가능하지만 삭제 고려

#### `src/app/test-connection/`
- **사유**: 연결 테스트 페이지
- **삭제 안전도**: ⚠️ 프로덕션에서 필요 여부 확인

---

### 6. 문서 중복/오래된 파일들

#### docs 폴더 내 중복 가능성

##### `docs/prd/eyeshot-*.md` (6개 파일)
```
eyeshot-key-refactoring-summary.md
eyeshot-next-steps.md
eyeshot-prd.md                      (75KB - 메인)
eyeshot-progress-update-new.md
eyeshot-progress-update.md
EMR-template-eyeshot-example.md
```
- **사유**: Eyeshot 관련 진행 상황 업데이트가 여러 파일로 분산
- **추천**:
  - `eyeshot-prd.md` (메인) 유지
  - 나머지는 prd 파일에 통합 후 삭제 또는 archive로 이동

##### `docs/chatbot-plan/` (3개 버전)
```
eyebottle-chatbot-plan-v2.md
eyebottle-chatbot-plan-v3.md
eyebottle-chatbotv2-migration.md
```
- **추천**: 최신 버전(v3)만 유지, v2 및 migration 문서는 archive로 이동

##### 기타 오래된 문서
```
docs/admin.md              (343B - 매우 작음)
docs/error.md              (1.3KB)
docs/shot-pred-pre.md
```
- **추천**: 내용 검토 후 메인 문서에 통합 또는 삭제

---

## 보존해야 할 파일들

### 1. 활성 스토리지 파일
- ✅ `src/lib/patient-guide-storage.ts` - 유틸리티 함수 사용 중
- ✅ `src/lib/exam-results-storage.ts` - 검진결과 기능 사용 중
- ✅ `src/lib/storage.ts` - 공통 스토리지 로직

### 2. 활성 문서
- ✅ `README.md`
- ✅ `AGENTS.md`, `AGENT_BASELINE.md`, `CLAUDE.md`
- ✅ `docs/README.md`
- ✅ `docs/DEVELOPMENT_LOG.md`
- ✅ `docs/CODE_REVIEW_2025.md`
- ✅ `docs/QUICK_FIX_SUMMARY.md` (현재 열려있음)

### 3. 설정 파일
- ✅ `package.json`, `pnpm-lock.yaml`
- ✅ `tsconfig.json`, `next.config.ts`
- ✅ `eslint.config.mjs`, `postcss.config.mjs`
- ✅ `playwright.config.ts`
- ✅ `components.json`
- ✅ `vercel.json`

---

## 정리 후 예상 효과

### 디스크 공간 절약
- `reference/`: ~100KB
- `screenshot/`: ~335KB
- `achives/`: ~50KB
- `prompts/`: ~500KB (로컬 전용)
- `playwright-report/`: ~200KB
- 기타 스크립트/로그: ~50KB
- **총 예상**: ~1.2MB

### 코드베이스 정리 효과
- 불필요한 디렉토리/파일 제거로 프로젝트 구조 명확화
- 개발자 온보딩 시 혼란 감소
- 빌드/배포 프로세스 최적화 (불필요한 파일 제외)

---

## 정리 실행 계획

### Phase 1: 즉시 삭제 (안전)
```bash
# 1. 빈 디렉토리
rm -rf windows-to-wsl2-screenshots/

# 2. 백업 코드
rm -rf reference/

# 3. 스크린샷
rm -rf screenshot/

# 4. 테스트 리포트
rm -rf playwright-report/

# 5. 임시 스크립트 및 로그
rm claude-auto-greet.js claude-auto-greet.out claude-greet.log claude-greet.pid test-greet.js README-auto-greet.md nohup.out

# 6. npm 락 파일
rm package-lock.json
```

### Phase 2: 검토 후 삭제 (주의)
```bash
# 1. 아카이브 정리
mkdir -p docs/archive supabase/migrations/archive
mv achives/PROJECT_HISTORY.md docs/archive/
mv achives/*.sql supabase/migrations/archive/
rm -rf achives/

# 2. 테스트 스크립트 검토
# (내용 확인 후)
rm create-timeline-test-data.js test-emr-template.js

# 3. 마이그레이션 완료 확인 후
# (patient-guides 마이그레이션 완전 종료 확인)
rm src/app/patient-guides/migrate/page.tsx
rm src/lib/patient-guide-migration.ts
rm -rf src/app/api/migrate-data/

# 4. 챗봇 마이그레이션 확인 후
# (챗봇 마이그레이션 완료 여부 확인)
rm -rf src/lib/chatbot/migration/
rm -rf src/app/api/test-migration/

# 5. cartoon-storage 삭제
rm src/lib/cartoon-storage.ts
```

### Phase 3: .gitignore 업데이트
```bash
# .gitignore에 추가
echo "" >> .gitignore
echo "# Generated test reports" >> .gitignore
echo "playwright-report/" >> .gitignore
echo "" >> .gitignore
echo "# npm lock file (use pnpm)" >> .gitignore
echo "package-lock.json" >> .gitignore
echo "" >> .gitignore
echo "# Development screenshots" >> .gitignore
echo "screenshot/" >> .gitignore
echo "" >> .gitignore
echo "# Temporary logs and outputs" >> .gitignore
echo "*.out" >> .gitignore
echo "*.log" >> .gitignore
echo "*.pid" >> .gitignore
```

---

## 체크리스트

### 삭제 전 확인사항
- [ ] 마이그레이션 완전 종료 확인 (patient-guides, chatbot)
- [ ] 테스트 스크립트 내용 검토
- [ ] 팀원들과 삭제 계획 공유
- [ ] 중요 파일 백업 (prompts, achives 일부)

### 삭제 후 확인사항
- [ ] 빌드 성공: `pnpm build`
- [ ] 테스트 통과: `pnpm test`
- [ ] 린트 통과: `pnpm lint`
- [ ] 로컬 개발 서버 정상 작동: `pnpm dev`
- [ ] Vercel 배포 정상 작동

---

## 참고사항

- 모든 삭제된 파일은 git history에서 복구 가능
- 삭제 전 반드시 현재 브랜치 커밋 및 푸시 권장
- 의심스러운 파일은 삭제하지 말고 팀원과 상의

**작성자**: Claude Code
**검토자**: (팀원 이름)
**승인일**: (날짜)
