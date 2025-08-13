-- 챗봇 사용량 추적 테이블 생성
-- 2025-01-13 생성

-- 1. 챗봇 사용 로그 테이블 (모든 API 호출 기록)
create table if not exists public.chatbot_usage_logs (
  id bigint generated always as identity primary key,
  user_id text not null,
  user_name text,
  message_content text not null,
  response_content text not null,
  provider text not null check (provider in ('gemini', 'anthropic', 'openai')),
  prompt_tokens integer,
  completion_tokens integer,
  total_tokens integer,
  processing_time_ms integer,
  created_at timestamptz not null default now(),
  
  -- 인덱스를 위한 날짜 컬럼 (한국 시간 기준)
  created_date date generated always as (date(created_at at time zone 'Asia/Seoul')) stored
);

-- 2. 일별 집계 테이블 (성능 최적화)
create table if not exists public.chatbot_usage_daily (
  id bigint generated always as identity primary key,
  date date not null,
  total_requests integer not null default 0,
  unique_users integer not null default 0,
  total_tokens integer not null default 0,
  avg_processing_time_ms integer,
  provider_breakdown jsonb default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  constraint chatbot_usage_daily_date_unique unique (date)
);

-- 3. 인기 검색어/질문 테이블
create table if not exists public.chatbot_popular_queries (
  id bigint generated always as identity primary key,
  query_pattern text not null,
  query_count integer not null default 1,
  last_asked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  constraint chatbot_popular_queries_pattern_unique unique (query_pattern)
);

-- 인덱스 생성
create index if not exists idx_chatbot_usage_logs_user_id on public.chatbot_usage_logs(user_id);
create index if not exists idx_chatbot_usage_logs_created_date on public.chatbot_usage_logs(created_date);
create index if not exists idx_chatbot_usage_logs_provider on public.chatbot_usage_logs(provider);
create index if not exists idx_chatbot_usage_daily_date on public.chatbot_usage_daily(date desc);
create index if not exists idx_chatbot_popular_queries_count on public.chatbot_popular_queries(query_count desc);

-- RLS 정책 활성화
alter table public.chatbot_usage_logs enable row level security;
alter table public.chatbot_usage_daily enable row level security;
alter table public.chatbot_popular_queries enable row level security;

-- RLS 정책 생성 (서비스 역할만 전체 접근 가능)
-- 일반 사용자는 자신의 로그만 볼 수 있음
create policy "Users can view their own logs"
  on public.chatbot_usage_logs
  for select
  to authenticated
  using (auth.uid()::text = user_id);

-- 서비스 역할은 모든 작업 가능
create policy "Service role can manage all logs"
  on public.chatbot_usage_logs
  for all
  to service_role
  using (true)
  with check (true);

-- 일별 집계는 모든 인증된 사용자가 읽기 가능
create policy "Anyone can view daily stats"
  on public.chatbot_usage_daily
  for select
  to authenticated, anon
  using (true);

create policy "Service role can manage daily stats"
  on public.chatbot_usage_daily
  for all
  to service_role
  using (true)
  with check (true);

-- 인기 검색어는 모든 사용자가 읽기 가능
create policy "Anyone can view popular queries"
  on public.chatbot_popular_queries
  for select
  to authenticated, anon
  using (true);

create policy "Service role can manage popular queries"
  on public.chatbot_popular_queries
  for all
  to service_role
  using (true)
  with check (true);

-- 일별 집계 자동 업데이트를 위한 함수
create or replace function public.update_chatbot_daily_stats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_date date;
  v_provider text;
begin
  -- 한국 시간 기준 날짜 계산
  v_date := date(new.created_at at time zone 'Asia/Seoul');
  v_provider := new.provider;
  
  -- 일별 통계 업데이트 또는 삽입
  insert into public.chatbot_usage_daily (
    date,
    total_requests,
    unique_users,
    total_tokens,
    avg_processing_time_ms,
    provider_breakdown,
    updated_at
  )
  values (
    v_date,
    1,
    1,
    coalesce(new.total_tokens, 0),
    new.processing_time_ms,
    jsonb_build_object(v_provider, 1),
    now()
  )
  on conflict (date) do update set
    total_requests = public.chatbot_usage_daily.total_requests + 1,
    unique_users = (
      select count(distinct user_id)
      from public.chatbot_usage_logs
      where created_date = v_date
    ),
    total_tokens = public.chatbot_usage_daily.total_tokens + coalesce(new.total_tokens, 0),
    avg_processing_time_ms = (
      select avg(processing_time_ms)::integer
      from public.chatbot_usage_logs
      where created_date = v_date
    ),
    provider_breakdown = public.chatbot_usage_daily.provider_breakdown || 
      jsonb_build_object(
        v_provider, 
        coalesce((public.chatbot_usage_daily.provider_breakdown->v_provider)::integer, 0) + 1
      ),
    updated_at = now();
  
  return new;
end;
$$;

-- 트리거 생성
create trigger update_daily_stats_trigger
  after insert on public.chatbot_usage_logs
  for each row
  execute function public.update_chatbot_daily_stats();

-- 인기 검색어 업데이트 함수
create or replace function public.update_popular_queries(
  p_query text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pattern text;
begin
  -- 간단한 패턴 추출 (향후 개선 가능)
  v_pattern := lower(trim(p_query));
  
  -- 너무 짧거나 긴 쿼리는 무시
  if length(v_pattern) < 3 or length(v_pattern) > 200 then
    return;
  end if;
  
  -- 카운트 업데이트 또는 삽입
  insert into public.chatbot_popular_queries (
    query_pattern,
    query_count,
    last_asked_at,
    updated_at
  )
  values (
    v_pattern,
    1,
    now(),
    now()
  )
  on conflict (query_pattern) do update set
    query_count = public.chatbot_popular_queries.query_count + 1,
    last_asked_at = now(),
    updated_at = now();
end;
$$;

-- 테이블 설명 추가
comment on table public.chatbot_usage_logs is '챗봇 API 호출 상세 로그';
comment on table public.chatbot_usage_daily is '일별 챗봇 사용량 집계 데이터';
comment on table public.chatbot_popular_queries is '자주 묻는 질문 및 인기 검색어';

comment on column public.chatbot_usage_logs.user_id is 'Clerk 사용자 ID';
comment on column public.chatbot_usage_logs.provider is 'AI 제공자 (gemini, anthropic, openai)';
comment on column public.chatbot_usage_logs.created_date is '한국 시간 기준 생성 날짜';
comment on column public.chatbot_usage_daily.provider_breakdown is 'AI 제공자별 사용 횟수 JSON';