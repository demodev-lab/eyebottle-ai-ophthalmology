-- 챗봇 관련 RPC 함수에 대한 실행 권한 부여
-- 함수 재작성 후 anon/authenticated 역할에서 401이 발생하여 권한을 재할당

GRANT EXECUTE ON FUNCTION public.get_user_chatbot_config_by_clerk_id(text)
  TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_user_few_shots_by_clerk_id(text)
  TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.add_user_few_shot_by_clerk_id(
  text,
  text,
  text,
  character varying,
  character varying,
  text[]
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.delete_user_few_shot(uuid, text)
  TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.update_user_few_shot(
  uuid,
  text,
  text,
  text,
  character varying,
  character varying,
  text[]
) TO anon, authenticated;

