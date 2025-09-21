-- 모든 RLS 정책 제거 및 RLS 비활성화

-- comments 테이블 RLS 정책 제거
DROP POLICY IF EXISTS "comments_select_policy" ON public.comments;
DROP POLICY IF EXISTS "comments_insert_policy" ON public.comments;
DROP POLICY IF EXISTS "comments_update_policy" ON public.comments;
DROP POLICY IF EXISTS "comments_delete_policy" ON public.comments;

-- eye_cartoons 테이블 RLS 정책 제거
DROP POLICY IF EXISTS "eye_cartoons_select_policy" ON public.eye_cartoons;
DROP POLICY IF EXISTS "eye_cartoons_insert_policy" ON public.eye_cartoons;
DROP POLICY IF EXISTS "eye_cartoons_update_policy" ON public.eye_cartoons;
DROP POLICY IF EXISTS "eye_cartoons_delete_policy" ON public.eye_cartoons;

-- chatbot_config 테이블 RLS 정책 제거
DROP POLICY IF EXISTS "chatbot_config_select_policy" ON public.chatbot_config;

-- user_chatbot_config 테이블 RLS 정책 제거
DROP POLICY IF EXISTS "user_chatbot_config_select_policy" ON public.user_chatbot_config;
DROP POLICY IF EXISTS "user_chatbot_config_insert_policy" ON public.user_chatbot_config;
DROP POLICY IF EXISTS "user_chatbot_config_update_policy" ON public.user_chatbot_config;

-- RLS 비활성화
ALTER TABLE public.comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.eye_cartoons DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_config DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_chatbot_config DISABLE ROW LEVEL SECURITY;