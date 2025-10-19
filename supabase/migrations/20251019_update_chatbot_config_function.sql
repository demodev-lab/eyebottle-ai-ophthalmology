-- user_chatbot_config.few_shots 컬럼 제거에 따른 RPC 함수 갱신
-- 기존 함수는 user_chatbot_config.few_shots 컬럼을 직접 참조하고 있었음
-- 새 구조에서는 user_chatbot_few_shots 테이블로 분리되었으므로 설정 정보만 반환하도록 수정

DROP FUNCTION IF EXISTS get_user_chatbot_config_by_clerk_id(TEXT);

CREATE OR REPLACE FUNCTION get_user_chatbot_config_by_clerk_id(
  p_clerk_user_id TEXT
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  daily_usage_count INTEGER,
  daily_limit INTEGER,
  last_reset_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Clerk User ID로 users 테이블에서 내부 ID 조회
  SELECT users.id
    INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    -- 사용자가 없으면 빈 결과 반환
    RETURN;
  END IF;

  -- 사용자별 챗봇 설정 반환
  RETURN QUERY
  SELECT
    ucc.id,
    ucc.user_id,
    ucc.daily_usage_count,
    ucc.daily_limit,
    ucc.last_reset_at,
    ucc.created_at,
    ucc.updated_at
  FROM user_chatbot_config ucc
  WHERE ucc.user_id = v_user_id;
END;
$$;

