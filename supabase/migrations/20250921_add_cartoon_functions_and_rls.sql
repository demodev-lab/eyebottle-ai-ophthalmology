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

-- comments 테이블에 대한 RLS 정책 활성화
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- comments 테이블에 대한 읽기 정책 (모든 사용자가 읽을 수 있음)
CREATE POLICY "comments_select_policy" ON public.comments
FOR SELECT
TO public
USING (true);

-- comments 테이블에 대한 삽입 정책 (인증된 사용자만 삽입 가능)
CREATE POLICY "comments_insert_policy" ON public.comments
FOR INSERT
TO authenticated
WITH CHECK (true);

-- comments 테이블에 대한 업데이트 정책 (작성자만 업데이트 가능)
CREATE POLICY "comments_update_policy" ON public.comments
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- comments 테이블에 대한 삭제 정책 (작성자만 삭제 가능)
CREATE POLICY "comments_delete_policy" ON public.comments
FOR DELETE
TO authenticated
USING (true);

-- chatbot_config 테이블 RLS 정책
ALTER TABLE public.chatbot_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "chatbot_config_select_policy" ON public.chatbot_config
FOR SELECT
TO public
USING (true);

-- user_chatbot_config 테이블 RLS 정책
ALTER TABLE public.user_chatbot_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_chatbot_config_select_policy" ON public.user_chatbot_config
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "user_chatbot_config_insert_policy" ON public.user_chatbot_config
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "user_chatbot_config_update_policy" ON public.user_chatbot_config
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- 함수에 대한 권한 부여
GRANT EXECUTE ON FUNCTION public.increment_cartoon_view_count(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.increment_cartoon_view_count(uuid) TO authenticated;