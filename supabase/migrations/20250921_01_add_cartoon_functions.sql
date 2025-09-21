-- 만화 조회수 증가 함수 생성
CREATE OR REPLACE FUNCTION public.increment_cartoon_view_count(cartoon_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.eye_cartoons
  SET view_count = COALESCE(view_count, 0) + 1,
      updated_at = now()
  WHERE id = cartoon_id;
END;
$$;

-- comments 테이블에 대한 RLS 비활성화
ALTER TABLE public.comments DISABLE ROW LEVEL SECURITY;

-- eye_cartoons 테이블에 대한 RLS 비활성화
ALTER TABLE public.eye_cartoons DISABLE ROW LEVEL SECURITY;

-- chatbot_config 테이블 RLS 비활성화
ALTER TABLE public.chatbot_config DISABLE ROW LEVEL SECURITY;

-- user_chatbot_config 테이블 RLS 비활성화
ALTER TABLE public.user_chatbot_config DISABLE ROW LEVEL SECURITY;

-- 함수에 대한 권한 부여
GRANT EXECUTE ON FUNCTION public.increment_cartoon_view_count(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.increment_cartoon_view_count(uuid) TO authenticated;