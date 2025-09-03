-- =============================================
-- Eyebottle - Add explicit print flags to user_profiles (2025-09-03)
-- 목적: 로컬스토리지 'printOptions'와 1:1 대응하는 명시적 컬럼 추가
-- 정책: RLS 변경 없음, 자동 트리거 없음
-- =============================================

-- 기존 jsonb 컬럼 제거 (존재 시)
alter table public.user_profiles
  drop column if exists print_settings;

-- 명시적 boolean 컬럼 추가 (기본값: 화면 기본과 동일)
alter table public.user_profiles
  add column if not exists show_hospital_name boolean not null default true,
  add column if not exists show_hospital_logo boolean not null default true,
  add column if not exists show_hospital_address boolean not null default true,
  add column if not exists show_hospital_phone boolean not null default true,
  add column if not exists show_doctor_name boolean not null default true,
  add column if not exists show_license_number boolean not null default true,
  add column if not exists show_print_date boolean not null default true,
  add column if not exists show_copyright boolean not null default true;

-- 사용 예시 (참고)
-- update public.user_profiles
--    set show_hospital_name = $1::boolean,
--        show_hospital_logo = $2::boolean,
--        show_hospital_address = $3::boolean,
--        show_hospital_phone = $4::boolean,
--        show_doctor_name = $5::boolean,
--        show_license_number = $6::boolean,
--        show_print_date = $7::boolean,
--        show_copyright = $8::boolean,
--        updated_at = now()
--  where user_id = $9::uuid;
