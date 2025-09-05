## 아이보틀 챗봇 V2 마이그레이션 - MCP 자동화 가이드 (권장)

### 목적
- Supabase 스키마(테이블/인덱스/RLS/트리거)를 MCP가 스스로 생성/보강하고, 백엔드 연결까지 자동화합니다.
- 실패 시 손실 없이 중단·복구 가능한 안전한 절차와 검증 기준을 제공합니다.

### 사전 체크 (KST 기준)
- 현재 시간 확인: `TZ='Asia/Seoul' date '+%Y-%m-%d %H:%M:%S %Z'`
- 환경 변수 준비:
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - `GEMINI_API_KEY`, `OPENAI_API_KEY`
  - Feature Flags: `NEXT_PUBLIC_USE_SUPABASE`, `NEXT_PUBLIC_MIGRATION_MODE`

---

## 1) 스키마 명세 (권위 버전)
MCP는 아래 스키마를 기준으로 생성/보강합니다. 모든 DDL은 반드시 다음 원칙을 준수합니다.

- 원칙:
  - idempotent: `create .. if not exists`, `alter table .. add column if not exists`
  - 명시적 스키마: `public.` 접두사 고정
  - RLS 기본 on, 최소 권한 원칙: `authenticated`는 자신 데이터만, `service_role`은 전체
  - 타임존: 한국 시간 지표 필드 필요 시 `AT TIME ZONE 'Asia/Seoul'` 명시
  - 업데이트 추적: `updated_at` 자동 갱신 트리거 사용

### 1-1. 시스템 설정: `public.chatbot_system_config`
```sql
create table if not exists public.chatbot_system_config (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  is_active boolean default false,

  -- 파일 또는 직접 텍스트 병행 지원
  system_prompt_path text default 'docs/chatbot-prompts/system-prompts/main-prompt.md',
  medical_criteria_paths jsonb default '[]'::jsonb,

  -- 마이그레이션 중 텍스트 직접 저장 필드 (있으면 우선)
  system_prompt_text text,
  medical_criteria_json jsonb,

  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chatbot_system_config_name_unique unique (name)
);

create index if not exists idx_chatbot_system_config_active
  on public.chatbot_system_config(is_active desc);

alter table public.chatbot_system_config enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_system_config'
      and policyname = 'Anyone can view active system config'
  ) then
    create policy "Anyone can view active system config"
      on public.chatbot_system_config
      for select
      to authenticated, anon
      using (is_active = true);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_system_config'
      and policyname = 'Service role can manage system config'
  ) then
    create policy "Service role can manage system config"
      on public.chatbot_system_config
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;
```

### 1-2. 사용자 예시: `public.chatbot_user_examples`
```sql
create table if not exists public.chatbot_user_examples (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  category text not null default 'general',
  title text not null default '제목 없음',
  tags text[] default '{}',

  input_example text not null,
  output_example text not null,

  is_active boolean default true,
  order_index integer default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chatbot_user_examples_input_not_empty check (length(trim(input_example)) > 0),
  constraint chatbot_user_examples_output_not_empty check (length(trim(output_example)) > 0)
);

create index if not exists idx_chatbot_user_examples_user_id
  on public.chatbot_user_examples(user_id);
create index if not exists idx_chatbot_user_examples_active
  on public.chatbot_user_examples(is_active, order_index);
create index if not exists idx_chatbot_user_examples_category
  on public.chatbot_user_examples(category);

alter table public.chatbot_user_examples enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_user_examples'
      and policyname = 'Users can view their own examples'
  ) then
    create policy "Users can view their own examples"
      on public.chatbot_user_examples for select
      to authenticated using (auth.uid()::text = user_id);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_user_examples'
      and policyname = 'Users can insert their own examples'
  ) then
    create policy "Users can insert their own examples"
      on public.chatbot_user_examples for insert
      to authenticated with check (auth.uid()::text = user_id);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_user_examples'
      and policyname = 'Users can update their own examples'
  ) then
    create policy "Users can update their own examples"
      on public.chatbot_user_examples for update
      to authenticated using (auth.uid()::text = user_id)
      with check (auth.uid()::text = user_id);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_user_examples'
      and policyname = 'Users can delete their own examples'
  ) then
    create policy "Users can delete their own examples"
      on public.chatbot_user_examples for delete
      to authenticated using (auth.uid()::text = user_id);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_user_examples'
      and policyname = 'Service role can manage all examples'
  ) then
    create policy "Service role can manage all examples"
      on public.chatbot_user_examples for all
      to service_role using (true) with check (true);
  end if;
end $$;
```

### 1-3. 제공자 설정: `public.chatbot_providers`
```sql
create table if not exists public.chatbot_providers (
  id uuid default gen_random_uuid() primary key,
  provider_name text not null,
  priority integer not null default 1,
  is_active boolean default true,
  api_key_env text not null,
  model_name text not null,
  max_tokens integer default 4000,
  temperature numeric(3,2) default 0.70,
  max_retries integer default 3,
  timeout_ms integer default 30000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chatbot_providers_name_check check (provider_name in ('gemini','openai','anthropic')),
  constraint chatbot_providers_priority_positive check (priority > 0),
  constraint chatbot_providers_max_tokens_positive check (max_tokens > 0),
  constraint chatbot_providers_temperature_range check (temperature >= 0 and temperature <= 2),
  constraint chatbot_providers_name_unique unique (provider_name)
);

create index if not exists idx_chatbot_providers_priority
  on public.chatbot_providers(priority asc, is_active desc);

alter table public.chatbot_providers enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_providers'
      and policyname = 'Anyone can view active providers'
  ) then
    create policy "Anyone can view active providers"
      on public.chatbot_providers for select
      to authenticated, anon using (is_active = true);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_providers'
      and policyname = 'Service role can manage providers'
  ) then
    create policy "Service role can manage providers"
      on public.chatbot_providers for all
      to service_role using (true) with check (true);
  end if;
end $$;
```

### 1-4. 사용량 로그: `public.chatbot_usage_logs` (+ 집계/인기 쿼리)
```sql
create table if not exists public.chatbot_usage_logs (
  id bigint generated always as identity primary key,
  user_id text not null,
  action_type text not null default 'chat_request',
  message_content text,
  response_content text,
  provider text check (provider in ('gemini','anthropic','openai')),
  prompt_tokens integer,
  completion_tokens integer,
  total_tokens integer,
  processing_time_ms integer,
  success boolean default true,
  error_message text,
  created_at timestamptz not null default now(),
  created_date date generated always as (date(created_at at time zone 'Asia/Seoul')) stored
);

create index if not exists idx_chatbot_usage_logs_user_id on public.chatbot_usage_logs(user_id);
create index if not exists idx_chatbot_usage_logs_created_date on public.chatbot_usage_logs(created_date);
create index if not exists idx_chatbot_usage_logs_provider on public.chatbot_usage_logs(provider);

alter table public.chatbot_usage_logs enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_usage_logs'
      and policyname = 'Users can view their own logs'
  ) then
    create policy "Users can view their own logs"
      on public.chatbot_usage_logs for select
      to authenticated using (auth.uid()::text = user_id);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'chatbot_usage_logs'
      and policyname = 'Service role can manage all logs'
  ) then
    create policy "Service role can manage all logs"
      on public.chatbot_usage_logs for all
      to service_role using (true) with check (true);
  end if;
end $$;
```

선택(집계/인기 쿼리): 필요 시 `chatbot_usage_daily`, `chatbot_popular_queries`를 생성하고 트리거를 통해 자동 집계를 구성합니다. (성능 최적화 단계)

### 1-5. 공통 트리거: `updated_at` 자동 갱신
```sql
create or replace function public.update_updated_at_column()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_chatbot_system_config_updated_at
  before update on public.chatbot_system_config
  for each row execute function public.update_updated_at_column();

create trigger update_chatbot_user_examples_updated_at
  before update on public.chatbot_user_examples
  for each row execute function public.update_updated_at_column();

create trigger update_chatbot_providers_updated_at
  before update on public.chatbot_providers
  for each row execute function public.update_updated_at_column();
```

---

## 2) MCP 수행 원칙 (context7 MCP 권고 반영)
- 결정성: 동일 입력→동일 출력. 계획(Plan)→검증(Validate)→적용(Apply) 3단계 고정.
- 건별 트랜잭션: DDL 묶음은 논리 단위로 트랜잭션 처리, 실패 시 전체 롤백.
- 안전성 레일: 삭제/파괴적 연산 금지(`drop` 금지), 변경은 `alter .. if not exists` 우선.
- 권한 분리: 읽기 `anon/authenticated`, 쓰기/DDL `service_role` 키 전용. RLS 필수.
- 타임존 명시: KST 파생 컬럼은 `created_date = date(created_at at time zone 'Asia/Seoul')`로 고정.
- 로그/가시성: 적용 전/후 Diff, 영향 요약(생성/변경/건수)을 출력.
- 재시도: 네트워크/일시 오류는 지수 백오프로 3회 이내 재시도.
- 드라이런: Apply 전 반드시 Dry-run 결과와 합의(자동검증 기준 충족 여부) 확인.

예시(MCP Prompt 템플릿)
```text
System: 당신은 Supabase 스키마 관리 MCP입니다. 결정적이고 안전한 변경만 수행합니다.

Goals:
1) docs/chatbot-plan/migration/mig-mcp.md의 스키마를 기준으로 DB를 생성/보강한다.
2) 모든 DDL은 idempotent 하게 작성하고, RLS/인덱스/트리거를 포함한다.
3) Dry-run→Apply→Validate 순서로 실행하고, 각 단계 결과를 보고한다.

Inputs:
- SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- 실행 시각: KST

Constraints:
- DROP 금지, ALTER는 IF NOT EXISTS 우선
- 트랜잭션 사용, 실패 시 롤백
- RLS 활성화 필수

Validation:
- 각 테이블 존재/컬럼/인덱스/RLS/트리거 여부 검사 쿼리 결과가 기대값과 일치해야 함
```

---

## 3) 백엔드 연결(자동화 범위)
MCP는 스키마 생성 후, 다음 연결 작업까지 시도합니다. (코드 생성은 스텁 수준 권장)

- 환경 변수 확인: `SUPABASE_URL`, `SUPABASE_ANON_KEY`(클라), `SUPABASE_SERVICE_ROLE_KEY`(서버)
- Feature Flag 제어: `NEXT_PUBLIC_MIGRATION_MODE=true` → HYBRID 모드 안내 로그 출력
- 저장소 스텁 생성(선언부만):
  - `src/lib/chatbot-v2/storage/supabase/system-config-storage.ts`
  - `src/lib/chatbot-v2/storage/supabase/examples-storage.ts`
  - `src/lib/chatbot-v2/storage/supabase/usage-manager.ts`
  - `src/lib/chatbot-v2/storage/storage-factory.ts` (LOCAL/SUPABASE/HYBRID 선택)
- 주석 포함 가이드라인:
  - 서버사이드: Supabase 우선, 클라이언트: HYBRID 시 로컬 동시 업데이트
  - 실패 시 localStorage 폴백 허용(로그 남김)

---

## 4) 검증 절차 (자동)
다음 쿼리/시나리오를 MCP가 수행·요약 보고합니다.

### 4-1. 구조 검증
```sql
-- 테이블 존재
select table_name from information_schema.tables 
where table_schema='public' and table_name in (
  'chatbot_system_config','chatbot_user_examples','chatbot_providers','chatbot_usage_logs'
);

-- 필수 컬럼 존재 (예: chatbot_user_examples)
select column_name,data_type,is_nullable
from information_schema.columns
where table_schema='public' and table_name='chatbot_user_examples';

-- 인덱스 존재
select indexname, indexdef 
from pg_indexes 
where schemaname='public' and tablename in ('chatbot_user_examples','chatbot_usage_logs');

-- RLS 활성화
select relname, relrowsecurity from pg_class 
join pg_namespace n on n.oid=pg_class.relnamespace
where n.nspname='public' and relname in ('chatbot_user_examples','chatbot_usage_logs');
```

### 4-2. RLS 동작 검증
```sql
-- 세션 가정: role=authenticated, jwt.claims.sub = 'user-123'
-- 본인 데이터 읽기 가능
select count(*) from public.chatbot_user_examples where user_id='user-123';

-- 타인 데이터 읽기 불가 기대 (0)
select count(*) from public.chatbot_user_examples where user_id='someone-else';
```

### 4-3. 성능/인덱스 검증(샘플)
```sql
explain analyze
select * from public.chatbot_usage_logs 
where user_id='user-123' and created_date between current_date-7 and current_date
order by created_at desc limit 50;
```

### 4-4. 일일 사용량 집계 가능성
```sql
-- KST 기준 하루치 호출 수
select count(*) from public.chatbot_usage_logs 
where user_id='user-123' and created_date=current_date;
```

---

## 5) 마이그레이션 실행(자동)
- 백업: localStorage 풀백업(JSON) 생성 및 다운로드(클라이언트), 서버 메모리 상태 스냅샷
- 이관:
  - `chatbot_user_examples`: 사용자별 활성 예시 upsert(batch)
  - `chatbot_system_config`: 활성 1건 보장, 텍스트/파일 경로 동시 보관
  - `chatbot_usage_logs`: 일일 카운트→로그 변환(간단 형태) 삽입
- 검증: 로컬 vs DB 건수/샘플 일치 비교, 불일치 시 상세 리포트
- HYBRID on: `NEXT_PUBLIC_MIGRATION_MODE=true` 안내

---

## 6) 롤백 원칙(자동)
- Feature Flag 비활성화: `NEXT_PUBLIC_USE_SUPABASE=false`, `NEXT_PUBLIC_MIGRATION_MODE=false`
- 백업 복원: localStorage JSON 복원, 서버 메모리 리셋
- DB는 유지(읽기 전용), 필요 시 별도 백업 파일로 덤프 안내

---

## 7) 체크리스트
- 스키마
  - [ ] 모든 테이블/컬럼/인덱스/트리거/RLS 존재
- 마이그레이션
  - [ ] 예시/설정/사용량 데이터 이관 완료
  - [ ] 검증 통과(건수/샘플/성능)
- 런타임
  - [ ] HYBRID 모드에서 정상 동작(로컬·DB 동시 업데이트)
  - [ ] 에러 시 로컬 폴백 로그 확인
- 운영
  - [ ] Canary 사용자 10% 전환 → 점진 확대
  - [ ] 대시보드/알림 임계치 설정

---

## 참고
- Supabase JS Client: https://supabase.com/docs/reference/javascript
- Supabase RLS Guide: https://supabase.com/docs/guides/auth/row-level-security
- context7 MCP 실행 원칙(요약): 계획-검증-적용, 결정성, 논리 트랜잭션, 안전레일, 드라이런




