# 🗄️ Supabase 통합 가이드

## 개요
아이보틀 프로젝트의 Supabase 데이터베이스 설정, 마이그레이션, 트러블슈팅을 위한 통합 가이드입니다.

## 📚 목차

1. [초기 설정](#초기-설정)
2. [Clerk 인증 연동](#clerk-인증-연동)
3. [마이그레이션](#마이그레이션)
4. [MCP (Model Context Protocol)](#mcp-사용)
5. [트러블슈팅](#트러블슈팅)
6. [빠른 참조](#빠른-참조)

---

## 초기 설정

### 환경 변수 설정
```env
# .env.local
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Clerk (Development)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key...
CLERK_SECRET_KEY=sk_your-stripe-secret-key...
CLERK_WEBHOOK_SECRET=whsec_...
```

### 프로젝트 연결
```bash
# Supabase CLI 설치
npm install -g supabase

# 프로젝트 연결
supabase link --project-ref [PROJECT_ID]

# 로컬 개발 환경 시작
supabase start
```

---

## Clerk 인증 연동

### 1. Supabase에서 사용자 테이블 생성
```sql
-- user_profiles 테이블
CREATE TABLE user_profiles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id text UNIQUE NOT NULL,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- RLS 정책
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (clerk_user_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (clerk_user_id = auth.jwt() ->> 'sub');
```

### 2. Clerk Webhook 설정
```typescript
// app/api/webhooks/clerk/route.ts
import { headers } from 'next/headers';
import { Webhook } from 'svix';
import { WebhookEvent } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  const body = await req.text();
  const wh = new Webhook(WEBHOOK_SECRET);
  
  let evt: WebhookEvent;
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id!,
      "svix-timestamp": svix_timestamp!,
      "svix-signature": svix_signature!,
    }) as WebhookEvent;
  } catch (err) {
    return new Response('Error verifying webhook', { status: 400 });
  }

  const eventType = evt.type;
  
  if (eventType === 'user.created' || eventType === 'user.updated') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    
    await supabase.from('user_profiles').upsert({
      clerk_user_id: id,
      email: email_addresses[0]?.email_address,
      full_name: `${first_name || ''} ${last_name || ''}`.trim(),
      avatar_url: image_url,
      updated_at: new Date().toISOString(),
    });
  }

  return new Response('', { status: 200 });
}
```

### 3. Clerk Dashboard 설정
1. Clerk Dashboard → Webhooks → Add Endpoint
2. Endpoint URL: `https://your-domain.com/api/webhooks/clerk`
3. Events 선택: `user.created`, `user.updated`, `user.deleted`
4. Signing Secret 복사 → `CLERK_WEBHOOK_SECRET`에 저장

---

## 마이그레이션

### LocalStorage → Supabase 마이그레이션

#### Phase 1: 데이터베이스 스키마 생성
```sql
-- 환자 테이블
CREATE TABLE patients (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by text NOT NULL,
  name text NOT NULL,
  birth_date date,
  medical_record_number text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 근시 검사 기록
CREATE TABLE myopia_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  exam_date date NOT NULL,
  right_sphere numeric(5,2),
  right_cylinder numeric(5,2),
  right_axis integer,
  right_axial_length numeric(5,2),
  left_sphere numeric(5,2),
  left_cylinder numeric(5,2),
  left_axis integer,
  left_axial_length numeric(5,2),
  created_at timestamp with time zone DEFAULT now()
);
```

#### Phase 2: 마이그레이션 스크립트
```typescript
// utils/migration.ts
export async function migrateFromLocalStorage() {
  const localData = localStorage.getItem('patients');
  if (!localData) return;

  const patients = JSON.parse(localData);
  
  for (const patient of patients) {
    const { data: newPatient } = await supabase
      .from('patients')
      .insert({
        name: patient.name,
        birth_date: patient.birthDate,
        medical_record_number: patient.mrn,
        created_by: user.id
      })
      .select()
      .single();

    // 검사 기록 마이그레이션
    if (patient.visits) {
      for (const visit of patient.visits) {
        await supabase.from('myopia_records').insert({
          patient_id: newPatient.id,
          exam_date: visit.date,
          // ... 기타 필드
        });
      }
    }
  }
}
```

### 계정 전환 (새 Supabase 프로젝트로)
```bash
# 1. 새 프로젝트 정보로 환경변수 업데이트
# 2. 기존 프로젝트 연결 해제
supabase unlink

# 3. 새 프로젝트 연결
supabase link --project-ref [NEW_PROJECT_ID]

# 4. 마이그레이션 적용
supabase db push
```

---

## MCP 사용

### MCP 서버 설정
```json
// ~/Library/Application Support/Claude/claude_desktop_config.json (Mac)
// %APPDATA%\Claude\claude_desktop_config.json (Windows)
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "@modelcontextprotocol/server-supabase",
        "https://[PROJECT_ID].supabase.co",
        "eyJ..."  // Service Role Key
      ]
    }
  }
}
```

### MCP 명령어
```sql
-- 테이블 목록 조회
mcp_supabase.list_tables

-- SQL 실행
mcp_supabase.execute_sql --query "SELECT * FROM patients LIMIT 10"

-- 마이그레이션 적용
mcp_supabase.apply_migration --name "create_patients_table" --query "CREATE TABLE..."
```

---

## 트러블슈팅

### 일반적인 문제 해결

#### 1. CORS 에러
```typescript
// middleware.ts에 추가
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

#### 2. RLS 정책 문제
```sql
-- 모든 RLS 정책 확인
SELECT * FROM pg_policies WHERE tablename = 'your_table';

-- RLS 임시 비활성화 (개발용)
ALTER TABLE your_table DISABLE ROW LEVEL SECURITY;
```

#### 3. 타입 에러 (user_id)
```sql
-- TEXT 타입으로 마이그레이션
ALTER TABLE your_table 
ALTER COLUMN user_id TYPE TEXT USING user_id::TEXT;
```

#### 4. Webhook 실패
- Clerk Dashboard에서 Webhook 로그 확인
- Vercel Functions 로그 확인
- CLERK_WEBHOOK_SECRET 환경변수 확인

### 에러별 해결 방법

| 에러 | 원인 | 해결 |
|------|------|------|
| `relation "table" does not exist` | 테이블 미생성 | 마이그레이션 실행 |
| `permission denied for table` | RLS 정책 미설정 | RLS 정책 추가 |
| `JWT expired` | 토큰 만료 | 재로그인 |
| `Network request failed` | CORS 또는 네트워크 | CORS 설정 확인 |

---

## 빠른 참조

### 자주 사용하는 명령어
```bash
# 로컬 DB 시작/중지
supabase start
supabase stop

# 마이그레이션 생성
supabase migration new [name]

# 마이그레이션 적용
supabase db push

# 타입 생성
supabase gen types typescript --local > types/supabase.ts

# 상태 확인
supabase status
```

### 유용한 SQL 쿼리
```sql
-- 사용자별 데이터 조회
SELECT * FROM patients WHERE created_by = 'user_xxx';

-- 최근 변경사항
SELECT * FROM patients 
ORDER BY updated_at DESC 
LIMIT 10;

-- 통계
SELECT COUNT(*) as total, 
       COUNT(DISTINCT created_by) as users
FROM patients;
```

### 환경별 설정

| 환경 | Supabase URL | Clerk Key |
|------|--------------|-----------|
| 로컬 | http://localhost:54321 | pk_your-stripe-publishable-key... |
| 개발 | https://[dev].supabase.co | pk_your-stripe-publishable-key... |
| 프로덕션 | https://[prod].supabase.co | pk_your-stripe-publishable-key... |

---

## 관련 문서
- [마이그레이션 히스토리](./migration-history.md) - 모든 마이그레이션 기록
- [빌드 오류 해결](../DB-project/build-error-fixes-2025-01-27.md) - TypeScript 빌드 오류