-- Supabase anon 역할에 테이블 접근 권한 부여
-- 이 스크립트는 Supabase Dashboard의 SQL Editor에서 실행해야 합니다

-- anon 사용자가 모든 테이블을 읽고 쓸 수 있도록 권한 부여
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;

-- 기본 테이블들에 대한 권한 부여
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.user_profiles TO anon, authenticated;
GRANT ALL ON public.patients TO anon, authenticated;
GRANT ALL ON public.myopia_records TO anon, authenticated;
GRANT ALL ON public.myopia_eye_data TO anon, authenticated;
GRANT ALL ON public.myopia_treatments TO anon, authenticated;
GRANT ALL ON public.exam_common TO anon, authenticated;
GRANT ALL ON public.diabetic_retinopathy_exam TO anon, authenticated;
GRANT ALL ON public.hypertension_retinopathy_exam TO anon, authenticated;
GRANT ALL ON public.comprehensive_eye_exam TO anon, authenticated;
GRANT ALL ON public.myopia_threshold_settings TO anon, authenticated;
GRANT ALL ON public.myopia_display_settings TO anon, authenticated;
GRANT ALL ON public.emr_template_settings TO anon, authenticated;
GRANT ALL ON public.treatment_records TO anon, authenticated;
GRANT ALL ON public.eye_cartoons TO anon, authenticated;

-- 시퀀스에 대한 권한도 부여 (INSERT 시 필요)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 향후 생성될 테이블에 대한 기본 권한 설정
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated;

-- 확인용 쿼리
SELECT grantee, privilege_type, table_name 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee;