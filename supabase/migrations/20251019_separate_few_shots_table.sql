-- Few-Shot 예시를 별도 테이블로 분리
-- user_chatbot_config의 jsonb few_shots 컬럼을 user_chatbot_few_shots 테이블로 이관

-- 1. user_chatbot_few_shots 테이블 생성
CREATE TABLE IF NOT EXISTS user_chatbot_few_shots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  input TEXT NOT NULL,
  output TEXT NOT NULL,
  category VARCHAR(50),
  title VARCHAR(255),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 인덱스 생성
CREATE INDEX idx_user_chatbot_few_shots_user_id ON user_chatbot_few_shots(user_id);
CREATE INDEX idx_user_chatbot_few_shots_category ON user_chatbot_few_shots(category);

-- 테이블 코멘트
COMMENT ON TABLE user_chatbot_few_shots IS '챗봇 Few-Shot 학습 예시 (사용자별)';

-- 2. 기존 few_shots 데이터를 새 테이블로 마이그레이션
DO $$
DECLARE
  config_record RECORD;
  shot_record JSONB;
BEGIN
  FOR config_record IN
    SELECT id, user_id, few_shots
    FROM user_chatbot_config
    WHERE few_shots IS NOT NULL AND few_shots != '[]'::jsonb
  LOOP
    FOR shot_record IN
      SELECT * FROM jsonb_array_elements(config_record.few_shots)
    LOOP
      INSERT INTO user_chatbot_few_shots (
        user_id,
        input,
        output,
        category,
        title,
        tags
      ) VALUES (
        config_record.user_id,
        shot_record->>'input',
        shot_record->>'output',
        shot_record->>'category',
        shot_record->>'title',
        CASE
          WHEN shot_record->'tags' IS NOT NULL
          THEN ARRAY(SELECT jsonb_array_elements_text(shot_record->'tags'))
          ELSE ARRAY[]::TEXT[]
        END
      );
    END LOOP;
  END LOOP;
END $$;

-- 3. user_chatbot_config 테이블에서 few_shots 컬럼 삭제
ALTER TABLE user_chatbot_config DROP COLUMN IF EXISTS few_shots;

-- 4. RPC 함수 수정 - upsert_user_chatbot_config_by_clerk_id
CREATE OR REPLACE FUNCTION upsert_user_chatbot_config_by_clerk_id(
  p_clerk_user_id TEXT,
  p_daily_usage_count INTEGER DEFAULT NULL,
  p_daily_limit INTEGER DEFAULT NULL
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
  -- Clerk User ID로 user_id 조회
  SELECT users.id INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found for clerk_user_id: %', p_clerk_user_id;
  END IF;

  -- user_chatbot_config upsert (few_shots 제거됨)
  INSERT INTO user_chatbot_config (
    user_id,
    daily_usage_count,
    daily_limit,
    updated_at
  ) VALUES (
    v_user_id,
    COALESCE(p_daily_usage_count, 0),
    COALESCE(p_daily_limit, 50),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    daily_usage_count = COALESCE(p_daily_usage_count, user_chatbot_config.daily_usage_count),
    daily_limit = COALESCE(p_daily_limit, user_chatbot_config.daily_limit),
    updated_at = now();

  -- 업데이트된 설정 반환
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

-- 5. add_user_few_shot_by_clerk_id 함수 재작성
CREATE OR REPLACE FUNCTION add_user_few_shot_by_clerk_id(
  p_clerk_user_id TEXT,
  p_input TEXT,
  p_output TEXT,
  p_category VARCHAR(50) DEFAULT NULL,
  p_title VARCHAR(255) DEFAULT NULL,
  p_tags TEXT[] DEFAULT ARRAY[]::TEXT[]
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  input TEXT,
  output TEXT,
  category VARCHAR(50),
  title VARCHAR(255),
  tags TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
  v_new_id UUID;
BEGIN
  -- Clerk User ID로 user_id 조회
  SELECT users.id INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found for clerk_user_id: %', p_clerk_user_id;
  END IF;

  -- 새 few shot 추가
  INSERT INTO user_chatbot_few_shots (
    user_id,
    input,
    output,
    category,
    title,
    tags
  ) VALUES (
    v_user_id,
    p_input,
    p_output,
    p_category,
    p_title,
    p_tags
  ) RETURNING user_chatbot_few_shots.id INTO v_new_id;

  -- 추가된 few shot 반환
  RETURN QUERY
  SELECT
    fs.id,
    fs.user_id,
    fs.input,
    fs.output,
    fs.category,
    fs.title,
    fs.tags,
    fs.created_at,
    fs.updated_at
  FROM user_chatbot_few_shots fs
  WHERE fs.id = v_new_id;
END;
$$;

-- 6. 사용자의 few shots 조회 함수 생성
CREATE OR REPLACE FUNCTION get_user_few_shots_by_clerk_id(
  p_clerk_user_id TEXT
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  input TEXT,
  output TEXT,
  category VARCHAR(50),
  title VARCHAR(255),
  tags TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Clerk User ID로 user_id 조회
  SELECT users.id INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found for clerk_user_id: %', p_clerk_user_id;
  END IF;

  -- Few shots 반환
  RETURN QUERY
  SELECT
    fs.id,
    fs.user_id,
    fs.input,
    fs.output,
    fs.category,
    fs.title,
    fs.tags,
    fs.created_at,
    fs.updated_at
  FROM user_chatbot_few_shots fs
  WHERE fs.user_id = v_user_id
  ORDER BY fs.created_at DESC;
END;
$$;

-- 7. Few shot 삭제 함수 생성
CREATE OR REPLACE FUNCTION delete_user_few_shot(
  p_few_shot_id UUID,
  p_clerk_user_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Clerk User ID로 user_id 조회
  SELECT users.id INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found for clerk_user_id: %', p_clerk_user_id;
  END IF;

  -- Few shot 삭제
  DELETE FROM user_chatbot_few_shots
  WHERE id = p_few_shot_id AND user_id = v_user_id;

  RETURN FOUND;
END;
$$;

-- 8. Few shot 업데이트 함수
CREATE OR REPLACE FUNCTION update_user_few_shot(
  p_few_shot_id UUID,
  p_clerk_user_id TEXT,
  p_input TEXT DEFAULT NULL,
  p_output TEXT DEFAULT NULL,
  p_category VARCHAR(50) DEFAULT NULL,
  p_title VARCHAR(255) DEFAULT NULL,
  p_tags TEXT[] DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  input TEXT,
  output TEXT,
  category VARCHAR(50),
  title VARCHAR(255),
  tags TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Clerk User ID로 user_id 조회
  SELECT users.id INTO v_user_id
  FROM users
  WHERE users.clerk_user_id = p_clerk_user_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found for clerk_user_id: %', p_clerk_user_id;
  END IF;

  -- Few shot 업데이트
  UPDATE user_chatbot_few_shots
  SET
    input = COALESCE(p_input, input),
    output = COALESCE(p_output, output),
    category = COALESCE(p_category, category),
    title = COALESCE(p_title, title),
    tags = COALESCE(p_tags, tags),
    updated_at = now()
  WHERE user_chatbot_few_shots.id = p_few_shot_id
    AND user_chatbot_few_shots.user_id = v_user_id;

  -- 업데이트된 few shot 반환
  RETURN QUERY
  SELECT
    fs.id,
    fs.user_id,
    fs.input,
    fs.output,
    fs.category,
    fs.title,
    fs.tags,
    fs.created_at,
    fs.updated_at
  FROM user_chatbot_few_shots fs
  WHERE fs.id = p_few_shot_id AND fs.user_id = v_user_id;
END;
$$;

