# 프로젝트 개선 계획 (2025)

> **작성일**: 2025년 11월 19일
> **대상 프로젝트**: Eyebottle AI Ophthalmology
> **목표**: 코드 품질 향상, 테스트 커버리지 확대, API 문서화, 데이터베이스 마이그레이션 완료

## 📊 현황 요약

| 항목 | 현재 상태 | 목표 상태 | 우선순위 |
|------|----------|----------|---------|
| ESLint 경고 | 308개 (14 에러, 294 경고) | 0개 | 🔴 높음 |
| 테스트 커버리지 | ~10% (E2E만) | ~60% | 🟡 중간 |
| API 문서화 | 없음 | OpenAPI/Swagger | 🟢 낮음 |
| Eyeshot Supabase | 로컬 스토리지 | 완전 마이그레이션 | 🟡 중간 |

---

## 1️⃣ ESLint 경고 해결

### 📌 현황 분석

**총 308개 문제 발견**:
- **14개 에러** (빌드 차단 가능성)
- **294개 경고** (코드 품질 저하)

#### 경고 유형별 분류

| 유형 | 개수 | 주요 파일 |
|------|------|----------|
| `@typescript-eslint/no-explicit-any` | ~200+ | `src/lib/**/*.ts`, `src/app/api/**/*.ts` |
| `@typescript-eslint/no-unused-vars` | ~80+ | 전역 |
| `react-hooks/exhaustive-deps` | ~10+ | `src/app/**/page.tsx` |
| 기타 | ~4 | - |

#### 심각도별 우선순위

**🔴 P0 (즉시 해결 필요 - 14개 에러)**
- 빌드 실패 가능성이 있는 에러
- 타입 안전성 치명적 위반

**🟠 P1 (2주 내 해결 - ~100개)**
- `any` 타입 사용 (핵심 비즈니스 로직)
  - `src/lib/http.ts` (7개)
  - `src/lib/supabase/patients-context.ts` (5개)
  - `src/lib/eyeshot/utils.ts` (6개)
  - `src/types/chatbot.ts` (4개)
  - API 라우트 핸들러

**🟡 P2 (1개월 내 해결 - ~100개)**
- 미사용 변수/import
- React Hook 의존성 배열 경고

**🟢 P3 (2개월 내 해결 - 나머지)**
- 컴포넌트 파일의 경미한 경고
- 테스트 파일 경고

### 🎯 해결 전략

#### Phase 1: 에러 해결 (1주)

```bash
# 에러만 추출하여 우선 처리
pnpm lint 2>&1 | grep "error"
```

**작업 항목**:
1. 타입 에러 해결
2. 문법 에러 수정
3. 빌드 검증: `pnpm build`

#### Phase 2: any 타입 제거 (2주)

**접근 방법**:
```typescript
// Before
function processData(data: any) { }

// After - 제네릭 사용
function processData<T>(data: T) { }

// After - 유니온 타입 사용
function processData(data: string | number | Patient) { }

// After - unknown + 타입 가드
function processData(data: unknown) {
  if (typeof data === 'string') { }
}
```

**우선 처리 파일**:
1. `src/lib/http.ts` - HTTP 유틸리티
2. `src/lib/supabase/patients-context.ts` - 환자 데이터 컨텍스트
3. `src/lib/eyeshot/utils.ts` - Eyeshot 유틸리티
4. `src/types/chatbot.ts` - 챗봇 타입 정의
5. API 라우트 (`src/app/api/**/route.ts`)

#### Phase 3: 미사용 코드 정리 (1주)

```bash
# 미사용 변수 검출
pnpm lint 2>&1 | grep "no-unused-vars"
```

**자동화 도구**:
```bash
# VS Code: Organize Imports
# ESLint --fix로 자동 수정 가능한 항목 처리
pnpm lint --fix
```

#### Phase 4: React Hook 의존성 수정 (1주)

**주요 파일**:
- `src/app/cartoons/page.tsx:74` - `applyFiltersAndSort` 의존성 추가
- `src/app/chatbot/admin/page.tsx:114` - `checkProviderHealth` 의존성 추가

**패턴**:
```typescript
// Before
useEffect(() => {
  applyFiltersAndSort();
}, [filters]); // 의존성 누락

// After
useEffect(() => {
  applyFiltersAndSort();
}, [filters, applyFiltersAndSort]); // 또는 useCallback 사용
```

### 📈 진행 추적

**목표 마일스톤**:

| 주차 | 목표 | 경고 수 목표 |
|------|------|-------------|
| Week 1 | 에러 0개 | 308 → 294 |
| Week 2-3 | P1 any 타입 해결 | 294 → 194 |
| Week 4 | 미사용 코드 정리 | 194 → 114 |
| Week 5 | React Hook 의존성 | 114 → 100 |
| Week 6-8 | P2-P3 점진적 해결 | 100 → 0 |

**추적 방법**:
```bash
# 주간 리포트 생성
pnpm lint 2>&1 | tee lint-report-$(date +%Y%m%d).txt

# 경고 수 카운트
pnpm lint 2>&1 | grep -c "warning"
```

### ✅ 완료 조건

- [ ] ESLint 에러 0개
- [ ] ESLint 경고 0개
- [ ] `pnpm build` 성공
- [ ] `pnpm lint` 통과

---

## 2️⃣ 테스트 커버리지 확대

### 📌 현황 분석

**기존 테스트 현황**:
- **E2E 테스트**: 4개 (Playwright)
  - `chatbot-v2-api.spec.ts` - 챗봇 API 테스트
  - `exam-results-printing.spec.ts` - 검진결과 인쇄
  - `exam-results-print-debug.spec.ts` - 인쇄 디버그
  - `printing-bug.spec.ts` - 인쇄 버그 검증
- **단위 테스트**: 0개
- **통합 테스트**: 0개
- **예상 커버리지**: ~10% (E2E만)

**문제점**:
- 단위 테스트 부재로 리팩토링 리스크 높음
- API 엔드포인트 테스트 부족
- 유틸리티 함수 검증 불가
- CI/CD 파이프라인 신뢰도 낮음

### 🎯 목표

**60% 이상 코드 커버리지 달성**:
- 핵심 비즈니스 로직: 80%+
- API 라우트: 70%+
- 유틸리티 함수: 90%+
- UI 컴포넌트: 40%+

### 🛠️ 테스트 프레임워크 선택

#### 권장 스택

```json
{
  "devDependencies": {
    "vitest": "^2.0.0",
    "@vitest/ui": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.5.0",
    "@testing-library/user-event": "^14.5.0",
    "msw": "^2.0.0"
  }
}
```

**선택 이유**:
- ✅ Vitest: Vite/Next.js 호환, 빠른 실행 속도
- ✅ Testing Library: React 19 공식 권장
- ✅ MSW: API 모킹 (Supabase, OpenAI, Gemini)

#### 설정 파일

**`vitest.config.ts`**:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.spec.ts',
        '**/*.test.tsx',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**`vitest.setup.ts`**:
```typescript
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
```

### 📝 테스트 작성 계획

#### Phase 1: 유틸리티 함수 (1주)

**우선순위 높은 파일**:
1. `src/lib/utils.ts` - 공통 유틸리티
2. `src/lib/myocare/risk-calculator.ts` - 위험도 계산
3. `src/lib/eyeshot/calculations.ts` - 주사 계산
4. `src/lib/chatbot/token-counter.ts` - 토큰 카운팅

**예제**:
```typescript
// src/lib/utils.test.ts
import { describe, it, expect } from 'vitest';
import { formatFileSize, calculateAge } from './utils';

describe('formatFileSize', () => {
  it('1024 바이트를 1 KB로 변환', () => {
    expect(formatFileSize(1024)).toBe('1.0 KB');
  });

  it('0 바이트를 0 Bytes로 변환', () => {
    expect(formatFileSize(0)).toBe('0 Bytes');
  });
});

describe('calculateAge', () => {
  it('정확한 나이 계산', () => {
    const birthDate = new Date('1990-01-01');
    const age = calculateAge(birthDate.toISOString());
    expect(age).toBeGreaterThan(30);
  });
});
```

#### Phase 2: API 라우트 (2주)

**MSW 모킹 설정**:
```typescript
// src/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/patient-guides', () => {
    return HttpResponse.json([
      { id: '1', title: '백내장 수술 안내' },
    ]);
  }),

  http.post('/api/chatbot', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      response: '테스트 응답',
      provider: 'gemini',
    });
  }),
];
```

**테스트 예제**:
```typescript
// src/app/api/patient-guides/route.test.ts
import { describe, it, expect } from 'vitest';
import { GET } from './route';

describe('GET /api/patient-guides', () => {
  it('모든 환자 안내자료 반환', async () => {
    const request = new Request('http://localhost:3000/api/patient-guides');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
  });
});
```

#### Phase 3: 컴포넌트 테스트 (2주)

**우선순위**:
1. 공통 컴포넌트 (`src/components/common/**`)
2. 폼 컴포넌트 (`src/components/exam-results/common/**`)
3. 차트 컴포넌트 (`src/components/myocare/charts/**`)

**예제**:
```typescript
// src/components/common/demo-video-button.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DemoVideoButton } from './demo-video-button';

describe('DemoVideoButton', () => {
  it('버튼이 렌더링됨', () => {
    render(<DemoVideoButton videoId="test123" />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('클릭 시 모달 열림', async () => {
    const { user } = render(<DemoVideoButton videoId="test123" />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
```

#### Phase 4: 통합 테스트 (1주)

**시나리오 기반 테스트**:
```typescript
// tests/integration/exam-results-flow.test.ts
describe('검진결과 작성 플로우', () => {
  it('환자 정보 입력 → 검사 결과 입력 → 저장 → 인쇄', async () => {
    // 환자 정보 입력
    // 검사 결과 입력
    // Supabase 저장 검증
    // 인쇄 미리보기 검증
  });
});
```

### 📊 커버리지 목표

| 모듈 | 현재 | 목표 | 우선순위 |
|------|------|------|---------|
| `src/lib/utils.ts` | 0% | 90%+ | P0 |
| `src/lib/myocare/**` | 0% | 80%+ | P1 |
| `src/lib/eyeshot/**` | 0% | 80%+ | P1 |
| `src/lib/chatbot/**` | 0% | 80%+ | P1 |
| `src/app/api/**` | 0% | 70%+ | P1 |
| `src/components/common/**` | 0% | 60%+ | P2 |
| `src/components/ui/**` | 0% | 30%+ | P3 |
| **전체** | ~10% | **60%+** | - |

### 🚀 실행 스크립트 추가

**`package.json`**:
```json
{
  "scripts": {
    "test:unit": "vitest",
    "test:unit:ui": "vitest --ui",
    "test:unit:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:all": "pnpm test:unit && pnpm test:e2e"
  }
}
```

### ✅ 완료 조건

- [ ] Vitest 설정 완료
- [ ] 유틸리티 함수 테스트 (90%+ 커버리지)
- [ ] API 라우트 테스트 (70%+ 커버리지)
- [ ] 주요 컴포넌트 테스트 (40%+ 커버리지)
- [ ] 전체 코드 커버리지 60% 이상
- [ ] CI/CD 파이프라인 통합

---

## 3️⃣ API 문서화

### 📌 현황 분석

**기존 API 엔드포인트** (7개):
```
POST   /api/admin/usage-stats
GET    /api/chatbot
POST   /api/chatbot
GET    /api/check-admin
GET    /api/patient-guides
POST   /api/patient-guides
PUT    /api/patient-guides/[id]
DELETE /api/patient-guides/[id]
POST   /api/send-email
POST   /api/setup-database
POST   /api/upload
```

**문제점**:
- API 스펙 문서 없음
- 요청/응답 형식 불명확
- 에러 코드 정의 없음
- 클라이언트 SDK 부재

### 🎯 목표

**OpenAPI 3.1 기반 API 문서 생성**:
- Swagger UI 통합
- TypeScript 타입 자동 생성
- Postman 컬렉션 내보내기
- 클라이언트 SDK 자동 생성 (선택)

### 🛠️ 도구 선택

#### 권장 스택

```json
{
  "devDependencies": {
    "swagger-jsdoc": "^6.2.8",
    "swagger-ui-react": "^5.18.2",
    "openapi-typescript": "^7.0.0"
  }
}
```

**대안**:
- **tRPC**: TypeScript 타입 안전 RPC (리팩토링 필요)
- **Stoplight Studio**: 시각적 API 디자인 도구

### 📝 구현 계획

#### Phase 1: OpenAPI 스키마 정의 (1주)

**디렉토리 구조**:
```
docs/
├── api/
│   ├── openapi.yaml          # OpenAPI 스펙 (통합)
│   ├── schemas/              # 재사용 가능한 스키마
│   │   ├── patient-guide.yaml
│   │   ├── chatbot.yaml
│   │   └── common.yaml
│   └── paths/                # 엔드포인트별 정의
│       ├── patient-guides.yaml
│       ├── chatbot.yaml
│       └── admin.yaml
```

**`openapi.yaml` 예제**:
```yaml
openapi: 3.1.0
info:
  title: Eyebottle API
  version: 0.1.1
  description: 안과 진료 워크플로우 자동화 API
  contact:
    name: Eyebottle Team
    url: https://eyebottle.kr

servers:
  - url: https://eyebottle.kr/api
    description: Production
  - url: http://localhost:3000/api
    description: Development

paths:
  /patient-guides:
    get:
      summary: 모든 환자 안내자료 조회
      tags: [Patient Guides]
      responses:
        '200':
          description: 성공
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/PatientGuide'
        '401':
          $ref: '#/components/responses/Unauthorized'

components:
  schemas:
    PatientGuide:
      type: object
      required:
        - id
        - title
        - content_type
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
        description:
          type: string
        content_type:
          type: string
          enum: [pdf, youtube]
        file_url:
          type: string
          format: uri

  responses:
    Unauthorized:
      description: 인증 실패
      content:
        application/json:
          schema:
            type: object
            properties:
              error:
                type: string
                example: "Unauthorized"
```

#### Phase 2: JSDoc 주석 추가 (2주)

**API 라우트에 JSDoc 추가**:
```typescript
// src/app/api/patient-guides/route.ts

/**
 * @swagger
 * /api/patient-guides:
 *   get:
 *     summary: 모든 환자 안내자료 조회
 *     tags: [Patient Guides]
 *     responses:
 *       200:
 *         description: 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PatientGuide'
 */
export async function GET(request: Request) {
  // ...
}

/**
 * @swagger
 * /api/patient-guides:
 *   post:
 *     summary: 새 환자 안내자료 생성
 *     tags: [Patient Guides]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PatientGuideInput'
 */
export async function POST(request: Request) {
  // ...
}
```

#### Phase 3: Swagger UI 통합 (3일)

**Swagger UI 페이지 생성**:
```typescript
// src/app/api-docs/page.tsx
'use client';

import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';

export default function ApiDocsPage() {
  return (
    <div className="container mx-auto py-8">
      <SwaggerUI url="/api/openapi.json" />
    </div>
  );
}
```

**OpenAPI JSON 엔드포인트**:
```typescript
// src/app/api/openapi.json/route.ts
import { NextResponse } from 'next/server';
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.1.0',
    info: {
      title: 'Eyebottle API',
      version: '0.1.1',
    },
  },
  apis: ['./src/app/api/**/route.ts'],
};

export async function GET() {
  const spec = swaggerJsdoc(options);
  return NextResponse.json(spec);
}
```

#### Phase 4: TypeScript 타입 생성 (2일)

**자동 생성 스크립트**:
```json
{
  "scripts": {
    "gen:api-types": "openapi-typescript docs/api/openapi.yaml -o src/types/api.generated.ts"
  }
}
```

**생성된 타입 사용**:
```typescript
// src/lib/api-client.ts
import type { paths } from '@/types/api.generated';

type PatientGuidesResponse =
  paths['/api/patient-guides']['get']['responses']['200']['content']['application/json'];

async function getPatientGuides(): Promise<PatientGuidesResponse> {
  const res = await fetch('/api/patient-guides');
  return res.json();
}
```

### 📊 문서화 우선순위

| API 엔드포인트 | 우선순위 | 이유 |
|---------------|---------|------|
| `/api/patient-guides/**` | P0 | 완전 마이그레이션 완료, 사용 빈도 높음 |
| `/api/chatbot` | P1 | 핵심 기능, 복잡한 요청/응답 |
| `/api/send-email` | P1 | 외부 의존성 (Resend) |
| `/api/upload` | P1 | 파일 업로드 |
| `/api/admin/**` | P2 | 관리자 전용 |
| `/api/setup-database` | P3 | 일회성 초기화 |

### ✅ 완료 조건

- [ ] OpenAPI 3.1 스펙 파일 작성
- [ ] 모든 API 라우트에 JSDoc 주석 추가
- [ ] `/api-docs` 페이지에서 Swagger UI 접근 가능
- [ ] TypeScript 타입 자동 생성 스크립트 동작
- [ ] Postman 컬렉션 내보내기 가능

---

## 4️⃣ Eyeshot Supabase 마이그레이션

### 📌 현황 분석

**Eyeshot 모듈 구성**:
- **페이지**: 12개 (dashboard, patients, injections, timeline, settings)
- **라이브러리**: 18개 파일
  - 로컬 스토리지: `storage.ts`, `patient-storage.ts`, `injection-storage.ts`, `settings-storage.ts`
  - Supabase 어댑터: `adapters/supabase.ts` (이미 존재!)
  - 데이터 어댑터: `data-adapter.ts`

**발견 사항**:
✅ Supabase 어댑터 이미 구현됨 (`src/lib/eyeshot/adapters/supabase.ts`)
✅ 추상화 레이어 존재 (`data-adapter.ts`)
⚠️ 현재 로컬 스토리지만 사용 중

**데이터 모델**:
1. **Patients** (환자)
2. **Injections** (주사 기록)
3. **Settings** (설정)
4. **Documents** (문서, 준비 중)

### 🎯 목표

**완전한 Supabase 마이그레이션**:
- 로컬 스토리지 → Supabase 전환
- 기존 데이터 마이그레이션 도구 제공
- 오프라인 모드 지원 (선택)
- RLS (Row Level Security) 설정

### 🗄️ 데이터베이스 스키마 설계

#### Supabase 테이블 생성

**마이그레이션 파일**: `supabase/migrations/20250119_eyeshot_tables.sql`

```sql
-- Eyeshot Patients 테이블
CREATE TABLE IF NOT EXISTS eyeshot_patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  chart_number TEXT,
  birth_date DATE,
  phone TEXT,
  diagnosis TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Eyeshot Injections 테이블
CREATE TABLE IF NOT EXISTS eyeshot_injections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  patient_id UUID NOT NULL REFERENCES eyeshot_patients(id) ON DELETE CASCADE,
  injection_date DATE NOT NULL,
  drug_name TEXT NOT NULL,
  eye TEXT CHECK (eye IN ('OD', 'OS', 'OU')),
  insurance_code TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Eyeshot Settings 테이블
CREATE TABLE IF NOT EXISTS eyeshot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  hospital_info JSONB,
  emr_templates JSONB,
  preferences JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_eyeshot_patients_user_id ON eyeshot_patients(user_id);
CREATE INDEX idx_eyeshot_injections_user_id ON eyeshot_injections(user_id);
CREATE INDEX idx_eyeshot_injections_patient_id ON eyeshot_injections(patient_id);
CREATE INDEX idx_eyeshot_settings_user_id ON eyeshot_settings(user_id);

-- RLS 활성화
ALTER TABLE eyeshot_patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE eyeshot_injections ENABLE ROW LEVEL SECURITY;
ALTER TABLE eyeshot_settings ENABLE ROW LEVEL SECURITY;

-- RLS 정책
CREATE POLICY "Users can view their own patients"
  ON eyeshot_patients FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own patients"
  ON eyeshot_patients FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own patients"
  ON eyeshot_patients FOR UPDATE
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete their own patients"
  ON eyeshot_patients FOR DELETE
  USING (auth.uid()::text = user_id);

-- Injections 정책 (동일 패턴)
CREATE POLICY "Users can view their own injections"
  ON eyeshot_injections FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own injections"
  ON eyeshot_injections FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own injections"
  ON eyeshot_injections FOR UPDATE
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete their own injections"
  ON eyeshot_injections FOR DELETE
  USING (auth.uid()::text = user_id);

-- Settings 정책
CREATE POLICY "Users can view their own settings"
  ON eyeshot_settings FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own settings"
  ON eyeshot_settings FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own settings"
  ON eyeshot_settings FOR UPDATE
  USING (auth.uid()::text = user_id);
```

#### TypeScript 타입 재생성

```bash
pnpm run gen:types
```

### 📝 구현 계획

#### Phase 1: 데이터베이스 준비 (3일)

1. **스키마 생성**
   ```bash
   # Supabase CLI로 마이그레이션 적용
   supabase migration new eyeshot_tables
   supabase db push
   ```

2. **타입 생성**
   ```bash
   pnpm run gen:types
   ```

3. **RLS 테스트**
   - Supabase Dashboard에서 정책 검증
   - 다른 사용자 데이터 접근 차단 확인

#### Phase 2: 어댑터 활성화 (1주)

**기존 코드 수정**:
```typescript
// src/lib/eyeshot/data-adapter.ts

// Before
import { LocalStorageAdapter } from './adapters/local';
export const dataAdapter = new LocalStorageAdapter();

// After
import { SupabaseAdapter } from './adapters/supabase';
import { createClient } from '@/utils/supabase/client';

const supabase = createClient();
export const dataAdapter = new SupabaseAdapter(supabase);
```

**어댑터 인터페이스 확인**:
```typescript
// src/lib/eyeshot/adapters/supabase.ts (기존 파일 검토 및 수정)
export class SupabaseAdapter implements DataAdapter {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getPatients(userId: string): Promise<Patient[]> {
    const { data, error } = await this.supabase
      .from('eyeshot_patients')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return data;
  }

  async savePatient(patient: Patient): Promise<void> {
    const { error } = await this.supabase
      .from('eyeshot_patients')
      .upsert(patient);

    if (error) throw error;
  }

  // ... 나머지 메서드
}
```

#### Phase 3: 데이터 마이그레이션 도구 (3일)

**마이그레이션 유틸리티**:
```typescript
// src/lib/eyeshot/migrate-to-supabase.ts

export async function migrateEyeshotData(userId: string) {
  console.log('🚀 Eyeshot 데이터 마이그레이션 시작...');

  // 1. 로컬 스토리지에서 데이터 읽기
  const localAdapter = new LocalStorageAdapter();
  const patients = await localAdapter.getPatients(userId);
  const injections = await localAdapter.getInjections(userId);
  const settings = await localAdapter.getSettings(userId);

  console.log(`📊 발견된 데이터: ${patients.length}명 환자, ${injections.length}개 주사 기록`);

  // 2. Supabase에 저장
  const supabase = createClient();
  const supabaseAdapter = new SupabaseAdapter(supabase);

  let successCount = 0;
  let errorCount = 0;

  for (const patient of patients) {
    try {
      await supabaseAdapter.savePatient(patient);
      successCount++;
    } catch (error) {
      console.error(`❌ 환자 저장 실패: ${patient.name}`, error);
      errorCount++;
    }
  }

  for (const injection of injections) {
    try {
      await supabaseAdapter.saveInjection(injection);
      successCount++;
    } catch (error) {
      console.error(`❌ 주사 기록 저장 실패`, error);
      errorCount++;
    }
  }

  try {
    await supabaseAdapter.saveSettings(settings);
    successCount++;
  } catch (error) {
    console.error(`❌ 설정 저장 실패`, error);
    errorCount++;
  }

  console.log(`✅ 마이그레이션 완료: ${successCount}개 성공, ${errorCount}개 실패`);

  return { successCount, errorCount };
}
```

**마이그레이션 UI**:
```typescript
// src/app/eyeshot/migrate/page.tsx

'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { migrateEyeshotData } from '@/lib/eyeshot/migrate-to-supabase';
import { Button } from '@/components/ui/button';

export default function EyeshotMigratePage() {
  const { user } = useUser();
  const [status, setStatus] = useState<'idle' | 'migrating' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<{ successCount: number; errorCount: number } | null>(null);

  const handleMigrate = async () => {
    if (!user?.id) return;

    setStatus('migrating');

    try {
      const result = await migrateEyeshotData(user.id);
      setResult(result);
      setStatus('success');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Eyeshot 데이터 마이그레이션</h1>

      {status === 'idle' && (
        <Button onClick={handleMigrate}>
          로컬 스토리지 → Supabase 마이그레이션 시작
        </Button>
      )}

      {status === 'migrating' && <p>마이그레이션 진행 중...</p>}

      {status === 'success' && result && (
        <div className="bg-green-100 p-4 rounded">
          <p>✅ 마이그레이션 완료!</p>
          <p>성공: {result.successCount}개</p>
          <p>실패: {result.errorCount}개</p>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-100 p-4 rounded">
          <p>❌ 마이그레이션 실패. 콘솔을 확인하세요.</p>
        </div>
      )}
    </div>
  );
}
```

#### Phase 4: 테스트 및 검증 (3일)

**테스트 체크리스트**:
- [ ] 환자 생성/조회/수정/삭제
- [ ] 주사 기록 생성/조회/수정/삭제
- [ ] 설정 저장/불러오기
- [ ] 다중 사용자 격리 (RLS 검증)
- [ ] 성능 테스트 (100+ 환자)
- [ ] 에러 핸들링

**E2E 테스트**:
```typescript
// tests/eyeshot-supabase.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Eyeshot Supabase Integration', () => {
  test('환자 생성 후 Supabase에 저장됨', async ({ page }) => {
    await page.goto('/eyeshot/patients');

    // 환자 추가
    await page.click('text=새 환자 추가');
    await page.fill('[name="name"]', '테스트 환자');
    await page.fill('[name="chartNumber"]', '12345');
    await page.click('text=저장');

    // Supabase 데이터 확인 (API 호출)
    const response = await page.request.get('/api/eyeshot/patients');
    const patients = await response.json();

    expect(patients.some((p: any) => p.name === '테스트 환자')).toBe(true);
  });
});
```

#### Phase 5: 롤백 계획 (1일)

**로컬 스토리지 백업**:
```typescript
// src/lib/eyeshot/backup.ts

export function backupToLocalStorage() {
  const backup = {
    patients: localStorage.getItem('eyeshot_patients'),
    injections: localStorage.getItem('eyeshot_injections'),
    settings: localStorage.getItem('eyeshot_settings'),
    timestamp: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eyeshot-backup-${Date.now()}.json`;
  a.click();

  URL.revokeObjectURL(url);
}
```

**피처 플래그**:
```typescript
// .env.local
NEXT_PUBLIC_EYESHOT_USE_SUPABASE=true

// src/lib/eyeshot/data-adapter.ts
const USE_SUPABASE = process.env.NEXT_PUBLIC_EYESHOT_USE_SUPABASE === 'true';

export const dataAdapter = USE_SUPABASE
  ? new SupabaseAdapter(createClient())
  : new LocalStorageAdapter();
```

### 📊 마이그레이션 타임라인

| 주차 | 작업 | 목표 |
|------|------|------|
| Week 1 | 스키마 생성 + RLS 설정 | 데이터베이스 준비 완료 |
| Week 2 | 어댑터 활성화 + 마이그레이션 도구 | 데이터 이전 가능 |
| Week 3 | 테스트 + 버그 수정 | QA 통과 |
| Week 4 | 프로덕션 배포 + 모니터링 | 완전 전환 |

### ✅ 완료 조건

- [ ] Supabase 테이블 생성 및 RLS 설정
- [ ] 어댑터 전환 완료 (로컬 → Supabase)
- [ ] 데이터 마이그레이션 도구 동작 확인
- [ ] E2E 테스트 통과
- [ ] 롤백 계획 문서화
- [ ] 프로덕션 배포 및 모니터링

---

## 📅 전체 로드맵

### 타임라인 (16주)

```
Month 1 (Week 1-4)
├─ Week 1-2: ESLint 에러 + P1 any 타입 해결
├─ Week 3: 미사용 코드 정리 + React Hook 수정
└─ Week 4: Vitest 설정 + 유틸리티 테스트

Month 2 (Week 5-8)
├─ Week 5-6: API 라우트 테스트 + MSW 모킹
├─ Week 7: OpenAPI 스펙 작성 + Swagger UI
└─ Week 8: 컴포넌트 테스트 시작

Month 3 (Week 9-12)
├─ Week 9-10: 컴포넌트 테스트 완료
├─ Week 11: Eyeshot Supabase 스키마 + 어댑터
└─ Week 12: Eyeshot 마이그레이션 도구 + 테스트

Month 4 (Week 13-16)
├─ Week 13: Eyeshot 프로덕션 배포
├─ Week 14-15: ESLint P2-P3 경고 해결
└─ Week 16: 통합 테스트 + 최종 검증
```

### 우선순위 매트릭스

| 작업 | 영향도 | 난이도 | 우선순위 |
|------|--------|--------|---------|
| ESLint 에러 해결 | 높음 | 낮음 | 🔴 P0 |
| any 타입 제거 (핵심 로직) | 높음 | 중간 | 🔴 P0 |
| 유틸리티 함수 테스트 | 높음 | 낮음 | 🟠 P1 |
| API 라우트 테스트 | 중간 | 중간 | 🟠 P1 |
| OpenAPI 문서 | 중간 | 낮음 | 🟠 P1 |
| Eyeshot 마이그레이션 | 높음 | 높음 | 🟡 P2 |
| 컴포넌트 테스트 | 중간 | 중간 | 🟡 P2 |
| ESLint 경고 전부 해결 | 낮음 | 낮음 | 🟢 P3 |

---

## 🎯 성공 지표 (KPI)

### 코드 품질

| 지표 | 현재 | 목표 | 측정 방법 |
|------|------|------|----------|
| ESLint 경고 수 | 308 | 0 | `pnpm lint` |
| TypeScript any 사용 | 200+ | 0 | `grep -r "any" src/` |
| 코드 커버리지 | ~10% | 60%+ | `pnpm test:unit:coverage` |
| 빌드 성공률 | ~95% | 100% | CI/CD 로그 |

### 문서화

| 지표 | 현재 | 목표 | 측정 방법 |
|------|------|------|----------|
| API 문서화율 | 0% | 100% | OpenAPI 스펙 파일 |
| JSDoc 커버리지 | ~20% | 80%+ | 수동 검토 |
| README 업데이트 | 6개월 전 | 최신 | Git 커밋 |

### 데이터베이스

| 지표 | 현재 | 목표 | 측정 방법 |
|------|------|------|----------|
| Supabase 마이그레이션 | 60% | 100% | 모듈별 체크리스트 |
| RLS 정책 적용 | 부분 | 전체 | Supabase Dashboard |
| 데이터 손실률 | - | 0% | 마이그레이션 로그 |

---

## 🚨 리스크 관리

### 잠재적 위험

| 위험 | 영향도 | 발생 확률 | 완화 전략 |
|------|--------|----------|----------|
| 대규모 리팩토링 중 버그 발생 | 높음 | 중간 | 단계별 배포, 충분한 테스트 |
| Supabase 마이그레이션 데이터 손실 | 높음 | 낮음 | 백업 도구, 롤백 계획 |
| API 문서 스펙 불일치 | 중간 | 중간 | CI/CD에 검증 추가 |
| 일정 지연 | 중간 | 높음 | 버퍼 시간 확보 (20%) |

### 롤백 계획

1. **ESLint 수정 롤백**
   ```bash
   git revert <commit-hash>
   pnpm install
   pnpm build
   ```

2. **테스트 프레임워크 제거**
   ```bash
   pnpm remove vitest @vitest/ui @testing-library/react
   rm -rf src/**/*.test.ts* vitest.config.ts
   ```

3. **Eyeshot Supabase 롤백**
   ```bash
   # .env.local 수정
   NEXT_PUBLIC_EYESHOT_USE_SUPABASE=false

   # 배포
   vercel --prod
   ```

---

## 📚 참고 자료

### ESLint
- [TypeScript ESLint Rules](https://typescript-eslint.io/rules/)
- [React Hooks ESLint Plugin](https://www.npmjs.com/package/eslint-plugin-react-hooks)

### 테스트
- [Vitest 공식 문서](https://vitest.dev/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [MSW (Mock Service Worker)](https://mswjs.io/)

### API 문서화
- [OpenAPI 3.1 Specification](https://spec.openapis.org/oas/v3.1.0)
- [Swagger UI](https://swagger.io/tools/swagger-ui/)
- [openapi-typescript](https://github.com/drwpow/openapi-typescript)

### Supabase
- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Migrations](https://supabase.com/docs/guides/cli/local-development#database-migrations)

---

## 📞 문의 및 협업

이 계획에 대한 질문이나 수정 제안이 있으면 다음 채널로 연락주세요:
- GitHub Issues: [프로젝트 저장소]/issues
- 팀 Slack: #eyebottle-dev
- 이메일: dev@eyebottle.kr

---

**마지막 업데이트**: 2025년 11월 19일
**작성자**: Claude Code
**승인 대기 중**
