-- 아이보틀 챗봇 V2 데이터베이스 스키마 생성
-- 2025-01-14 생성 - 파일 기반 프롬프트 시스템

-- 1. 시스템 설정 테이블 (관리자 전용)
-- 시스템 프롬프트 파일 경로와 의료 기준 파일들을 관리
create table if not exists public.chatbot_system_config (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  is_active boolean default false,
  
  -- 파일 기반 프롬프트 시스템
  system_prompt_path text default 'docs/chatbot-prompts/system-prompts/main-prompt.md',
  medical_criteria_paths jsonb default '["disability.md", "driving-license.md", "injury-diagnosis.md", "military-service.md"]'::jsonb,
  
  -- 메타데이터
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  -- 제약 조건
  constraint chatbot_system_config_name_unique unique (name)
);

-- 2. 사용자 Few-shot 예시 테이블
-- 사용자별 맞춤 학습 예시 저장
create table if not exists public.chatbot_user_examples (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  category text not null default 'general',
  
  -- Few-shot 학습용 입출력 쌍
  input_example text not null,
  output_example text not null,
  
  -- 정렬 및 활성화
  is_active boolean default true,
  order_index integer default 0,
  
  -- 메타데이터
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  -- 제약 조건
  constraint chatbot_user_examples_input_not_empty check (length(trim(input_example)) > 0),
  constraint chatbot_user_examples_output_not_empty check (length(trim(output_example)) > 0)
);

-- 3. API 제공자 설정 테이블
-- Multi-provider 시스템을 위한 설정
create table if not exists public.chatbot_providers (
  id uuid default gen_random_uuid() primary key,
  provider_name text not null,
  
  -- 우선순위 (1이 최우선)
  priority integer not null default 1,
  is_active boolean default true,
  
  -- API 설정
  api_key_env text not null, -- 환경변수명
  model_name text not null,
  max_tokens integer default 4000,
  temperature numeric(3,2) default 0.7,
  
  -- 에러 처리 설정
  max_retries integer default 3,
  timeout_ms integer default 30000,
  
  -- 메타데이터
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  -- 제약 조건
  constraint chatbot_providers_name_check check (provider_name in ('gemini', 'openai', 'anthropic')),
  constraint chatbot_providers_priority_positive check (priority > 0),
  constraint chatbot_providers_max_tokens_positive check (max_tokens > 0),
  constraint chatbot_providers_temperature_range check (temperature >= 0 and temperature <= 2),
  constraint chatbot_providers_max_retries_positive check (max_retries >= 0),
  constraint chatbot_providers_timeout_positive check (timeout_ms > 0),
  constraint chatbot_providers_name_unique unique (provider_name)
);

-- 인덱스 생성
create index if not exists idx_chatbot_system_config_active on public.chatbot_system_config(is_active desc);
create index if not exists idx_chatbot_user_examples_user_id on public.chatbot_user_examples(user_id);
create index if not exists idx_chatbot_user_examples_category on public.chatbot_user_examples(category);
create index if not exists idx_chatbot_user_examples_active on public.chatbot_user_examples(is_active, order_index);
create index if not exists idx_chatbot_providers_priority on public.chatbot_providers(priority asc, is_active desc);

-- RLS 정책 활성화
alter table public.chatbot_system_config enable row level security;
alter table public.chatbot_user_examples enable row level security;
alter table public.chatbot_providers enable row level security;

-- RLS 정책 생성

-- 1. 시스템 설정: 인증된 사용자 읽기, 서비스 역할 전체 관리
create policy "Anyone can view active system config"
  on public.chatbot_system_config
  for select
  to authenticated, anon
  using (is_active = true);

create policy "Service role can manage system config"
  on public.chatbot_system_config
  for all
  to service_role
  using (true)
  with check (true);

-- 2. 사용자 예시: 사용자는 자신의 예시만 관리 가능
create policy "Users can view their own examples"
  on public.chatbot_user_examples
  for select
  to authenticated
  using (auth.uid()::text = user_id);

create policy "Users can insert their own examples"
  on public.chatbot_user_examples
  for insert
  to authenticated
  with check (auth.uid()::text = user_id);

create policy "Users can update their own examples"
  on public.chatbot_user_examples
  for update
  to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create policy "Users can delete their own examples"
  on public.chatbot_user_examples
  for delete
  to authenticated
  using (auth.uid()::text = user_id);

create policy "Service role can manage all examples"
  on public.chatbot_user_examples
  for all
  to service_role
  using (true)
  with check (true);

-- 3. 제공자 설정: 읽기 전용, 서비스 역할 전체 관리
create policy "Anyone can view active providers"
  on public.chatbot_providers
  for select
  to authenticated, anon
  using (is_active = true);

create policy "Service role can manage providers"
  on public.chatbot_providers
  for all
  to service_role
  using (true)
  with check (true);

-- 기본 데이터 삽입

-- 기본 시스템 설정
insert into public.chatbot_system_config (
  name,
  description,
  is_active,
  system_prompt_path,
  medical_criteria_paths,
  created_by
) values (
  'Default Configuration',
  '기본 시스템 설정 - 파일 기반 프롬프트 시스템',
  true,
  'docs/chatbot-prompts/system-prompts/main-prompt.md',
  '["disability.md", "driving-license.md", "injury-diagnosis.md", "military-service.md"]'::jsonb,
  'system'
) on conflict (name) do nothing;

-- 기본 제공자 설정 (우선순위: Gemini > OpenAI)
insert into public.chatbot_providers (
  provider_name,
  priority,
  is_active,
  api_key_env,
  model_name,
  max_tokens,
  temperature,
  max_retries,
  timeout_ms
) values 
(
  'gemini',
  1,
  true,
  'GEMINI_API_KEY',
  'gemini-2.0-flash-exp',
  4000,
  0.7,
  3,
  30000
),
(
  'openai',
  2,
  true,
  'OPENAI_API_KEY',
  'gpt-4o-mini',
  4000,
  0.7,
  3,
  30000
) on conflict (provider_name) do nothing;

-- 트리거 함수: updated_at 자동 업데이트
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 트리거 생성
create trigger update_chatbot_system_config_updated_at
  before update on public.chatbot_system_config
  for each row
  execute function public.update_updated_at_column();

create trigger update_chatbot_user_examples_updated_at
  before update on public.chatbot_user_examples
  for each row
  execute function public.update_updated_at_column();

create trigger update_chatbot_providers_updated_at
  before update on public.chatbot_providers
  for each row
  execute function public.update_updated_at_column();

-- 테이블 설명 추가
comment on table public.chatbot_system_config is '챗봇 시스템 설정 - 프롬프트 파일 경로와 의료 기준 관리';
comment on table public.chatbot_user_examples is '사용자별 Few-shot 학습 예시';
comment on table public.chatbot_providers is 'AI 제공자 설정 및 우선순위 관리';

comment on column public.chatbot_system_config.system_prompt_path is '시스템 프롬프트 마크다운 파일 경로';
comment on column public.chatbot_system_config.medical_criteria_paths is '의료 기준 파일 경로 JSON 배열';
comment on column public.chatbot_user_examples.input_example is 'Few-shot 학습용 입력 예시';
comment on column public.chatbot_user_examples.output_example is 'Few-shot 학습용 출력 예시';
comment on column public.chatbot_providers.priority is '제공자 우선순위 (1이 최우선)';
comment on column public.chatbot_providers.api_key_env is 'API 키 환경변수명';