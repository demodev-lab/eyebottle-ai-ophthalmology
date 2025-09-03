-- =============================================
-- Eyebottle - Chatbot Minimal Schema (2025-09-03)
-- 요구사항:
--  1) 시스템 스키마는 chatbot_config 하나로 관리 (시스템 프롬프트, 의료 기준, 우선 제공자)
--  2) 사용자 퓨샷 + 사용량(횟수만)도 user_chatbot_config 하나로 관리
--  3) 모든 RLS 비활성화
--  4) 로컬 스토리지는 사용하지 않음. pg_cron으로 매일 00:00 KST에 사용량 초기화
--  5) 인덱스는 불필요 (생략)
-- =============================================

-- 안전한 UUID 생성용 (gen_random_uuid)
create extension if not exists pgcrypto;

-- (가능한 경우) 크론 설치 시도. Supabase 대시보드에서 활성화되어 있지 않으면 NOTICE만 출력
do $$
begin
  begin
    create extension if not exists pg_cron with schema pg_catalog;
  exception when others then
    raise notice 'pg_cron extension is not available in this environment. Skip installing.';
  end;
end $$;

-- ---------------------------------------------
-- 1) 시스템 전역 설정: chatbot_config
--    - system_prompt: 시스템 프롬프트 원문
--    - medical_standards: 의료 기준 정보(JSON 배열, {title, description, reference_url})
--    - primary_provider: 'openai' | 'gemini'
--    - provider_order: 우선순위 배열 (예: {'gemini','openai'})
-- ---------------------------------------------
create table if not exists public.chatbot_config (
  id uuid default gen_random_uuid() primary key,
  name text not null unique default 'default',
  system_prompt text not null,
  medical_standards jsonb not null default '[]'::jsonb,
  primary_provider text not null check (primary_provider in ('openai','gemini')),
  provider_order text[] not null default array['gemini','openai'],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 명시적으로 RLS 비활성화
alter table public.chatbot_config disable row level security;

-- ---------------------------------------------
-- 2) 사용자별 설정: user_chatbot_config
--    - user_id: Clerk 사용자 ID 등 식별자(텍스트)
--    - few_shots: [{input: text, output: text}] 형태의 JSONB 배열
--    - daily_usage_count: 일일 사용 횟수(정수)
--    - daily_limit: 일일 한도(기본 50)
--    - last_reset_at: 마지막 초기화 시각
-- ---------------------------------------------
create table if not exists public.user_chatbot_config (
  id uuid default gen_random_uuid() primary key,
  user_id text not null unique,
  few_shots jsonb not null default '[]'::jsonb,
  daily_usage_count integer not null default 0 check (daily_usage_count >= 0),
  daily_limit integer not null default 50 check (daily_limit > 0),
  last_reset_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 명시적으로 RLS 비활성화
alter table public.user_chatbot_config disable row level security;

-- ---------------------------------------------
-- 공통: updated_at 자동 갱신 트리거
-- ---------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_set_updated_at_chatbot_config on public.chatbot_config;
create trigger trg_set_updated_at_chatbot_config
  before update on public.chatbot_config
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_set_updated_at_user_chatbot_config on public.user_chatbot_config;
create trigger trg_set_updated_at_user_chatbot_config
  before update on public.user_chatbot_config
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------
-- 기능: 일일 사용량 증가 (앱에서 호출하여 사용)
-- 입력: p_user_id text
-- 출력: allowed boolean, count integer, limit integer
-- 예외: 없음(오류 발생 시에도 트랜잭션 규칙에 따름)
-- ---------------------------------------------
create or replace function public.increment_user_chatbot_usage(p_user_id text)
returns table (allowed boolean, usage_count integer, daily_limit integer)
language plpgsql
as $$
declare
  v_limit integer;
  v_count integer;
begin
  -- 사용자 레코드가 없으면 생성
  insert into public.user_chatbot_config (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select daily_limit, daily_usage_count
    into v_limit, v_count
  from public.user_chatbot_config
  where user_id = p_user_id;

  if v_count < v_limit then
    update public.user_chatbot_config
       set daily_usage_count = daily_usage_count + 1,
           updated_at = now()
     where user_id = p_user_id;

    select daily_limit, daily_usage_count
      into v_limit, v_count
    from public.user_chatbot_config
    where user_id = p_user_id;

    return query select true, v_count, v_limit;
  else
    return query select false, v_count, v_limit;
  end if;
end;
$$;

-- ---------------------------------------------
-- 기능: 일일 사용량 초기화 (KST 자정 기준으로 매일 실행)
-- 입력: 없음
-- 출력: 업데이트된 행 수(integer)
-- 예외: 없음(오류 시 0 반환)
-- ---------------------------------------------
create or replace function public.reset_user_chatbot_usage()
returns integer
language plpgsql
as $$
declare
  v_updated integer := 0;
begin
  update public.user_chatbot_config
     set daily_usage_count = 0,
         last_reset_at = now(),
         updated_at = now();

  get diagnostics v_updated = row_count;
  return v_updated;
exception when others then
  return 0;
end;
$$;

-- ---------------------------------------------
-- 기본 시스템 설정 1건 시드(중복 방지)
-- 필요 시 앱에서 수정하여 사용
-- ---------------------------------------------
insert into public.chatbot_config (name, system_prompt, medical_standards, primary_provider, provider_order)
select 'default',
       '당신은 안과 진료 보조 챗봇입니다. 의사의 설명을 명확하고 안전하게 정리합니다.',
       '[]'::jsonb,
       'gemini',
       array['gemini','openai']
where not exists (
  select 1 from public.chatbot_config where name = 'default'
);

-- ---------------------------------------------
-- pg_cron 잡 등록: 매일 00:00 KST(= 매일 15:00 UTC)에 사용량 초기화
--   - 서버 타임존은 UTC이므로 15:00에 실행되도록 스케줄
--   - 잡 중복 등록 방지 로직 포함
-- ---------------------------------------------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    -- 권한 부여 (존재 시에만)
    begin
      grant usage on schema cron to postgres;
      grant all privileges on all tables in schema cron to postgres;
    exception when others then
      -- 권한 부여 실패는 무시(호스티드 환경 권한 차이 가능)
      null;
    end;

    if not exists (
      select 1 from cron.job where jobname = 'reset-user-chatbot-usage-kst-midnight'
    ) then
      perform cron.schedule(
        'reset-user-chatbot-usage-kst-midnight',
        '0 15 * * *',
        'select public.reset_user_chatbot_usage();'
      );
    end if;
  else
    raise notice 'pg_cron not installed; skipping job scheduling.';
  end if;
end $$;


