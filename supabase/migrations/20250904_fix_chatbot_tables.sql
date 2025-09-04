-- =============================================
-- Eyebottle - 챗봇 테이블 수정 스크립트 (2025-09-04)
-- 문제 해결:
--  1) user_id 컬럼 타입 UUID → TEXT 변경 (Clerk user ID는 텍스트)
--  2) RLS 정책 제거 및 퍼블릭 액세스 허용
--  3) 데이터베이스 함수 재생성
--  4) 의료 기준 컬럼 추가
-- =============================================

-- 1. user_chatbot_config 테이블의 user_id 컬럼 타입 변경
-- UUID에서 TEXT로 변경 (Clerk user ID 형식에 맞춤)
ALTER TABLE public.user_chatbot_config 
ALTER COLUMN user_id TYPE TEXT USING user_id::TEXT;

-- 2. chatbot_config 테이블에 medical_criteria 컬럼 추가 (없는 경우)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'chatbot_config' 
    AND column_name = 'medical_criteria'
  ) THEN
    ALTER TABLE public.chatbot_config 
    ADD COLUMN medical_criteria JSONB DEFAULT '{}'::JSONB;
  END IF;
END $$;

-- 3. RLS 정책 제거 및 퍼블릭 액세스 권한 설정
-- chatbot_config 테이블
ALTER TABLE public.chatbot_config DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "chatbot_config_select_policy" ON public.chatbot_config;
DROP POLICY IF EXISTS "chatbot_config_insert_policy" ON public.chatbot_config;
DROP POLICY IF EXISTS "chatbot_config_update_policy" ON public.chatbot_config;
DROP POLICY IF EXISTS "chatbot_config_delete_policy" ON public.chatbot_config;

-- user_chatbot_config 테이블
ALTER TABLE public.user_chatbot_config DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "user_chatbot_config_select_policy" ON public.user_chatbot_config;
DROP POLICY IF EXISTS "user_chatbot_config_insert_policy" ON public.user_chatbot_config;
DROP POLICY IF EXISTS "user_chatbot_config_update_policy" ON public.user_chatbot_config;
DROP POLICY IF EXISTS "user_chatbot_config_delete_policy" ON public.user_chatbot_config;

-- 4. 퍼블릭 권한 부여 (anon 및 authenticated 롤 모두 접근 가능)
GRANT ALL ON public.chatbot_config TO anon, authenticated;
GRANT ALL ON public.user_chatbot_config TO anon, authenticated;

-- 시퀀스 권한도 부여 (ID 생성 관련)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 5. increment_user_chatbot_usage 함수 재생성 (TEXT 타입 파라미터)
CREATE OR REPLACE FUNCTION public.increment_user_chatbot_usage(p_user_id TEXT)
RETURNS TABLE (allowed BOOLEAN, usage_count INTEGER, daily_limit INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_limit INTEGER;
  v_count INTEGER;
BEGIN
  -- 사용자 레코드가 없으면 생성
  INSERT INTO public.user_chatbot_config (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  -- 현재 사용량과 한도 조회
  SELECT daily_limit, daily_usage_count
    INTO v_limit, v_count
  FROM public.user_chatbot_config
  WHERE user_id = p_user_id;

  -- 사용 가능한 경우 카운트 증가
  IF v_count < v_limit THEN
    UPDATE public.user_chatbot_config
       SET daily_usage_count = daily_usage_count + 1,
           updated_at = NOW()
     WHERE user_id = p_user_id;

    -- 업데이트된 값 조회
    SELECT daily_limit, daily_usage_count
      INTO v_limit, v_count
    FROM public.user_chatbot_config
    WHERE user_id = p_user_id;

    RETURN QUERY SELECT TRUE, v_count, v_limit;
  ELSE
    RETURN QUERY SELECT FALSE, v_count, v_limit;
  END IF;
END;
$$;

-- 함수 실행 권한 부여
GRANT EXECUTE ON FUNCTION public.increment_user_chatbot_usage(TEXT) TO anon, authenticated;

-- 6. reset_user_chatbot_usage 함수 재생성 (안전성 개선)
CREATE OR REPLACE FUNCTION public.reset_user_chatbot_usage()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_updated INTEGER := 0;
BEGIN
  UPDATE public.user_chatbot_config
     SET daily_usage_count = 0,
         last_reset_at = NOW(),
         updated_at = NOW()
   WHERE daily_usage_count > 0;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated;
EXCEPTION 
  WHEN OTHERS THEN
    RAISE NOTICE 'Error resetting usage: %', SQLERRM;
    RETURN 0;
END;
$$;

-- 함수 실행 권한 부여
GRANT EXECUTE ON FUNCTION public.reset_user_chatbot_usage() TO anon, authenticated;

-- 7. 기본 시스템 설정 확인 및 업데이트
-- medical_criteria 필드가 있는 경우 기본값 설정
UPDATE public.chatbot_config
SET medical_criteria = jsonb_build_object(
  'disability', '장애진단 기준: 시력, 시야, 안구운동 등의 장애 정도를 평가합니다.',
  'military', '병역판정 기준: 시력 0.6 이하 또는 기타 안과 질환에 따른 병역 판정 기준을 적용합니다.',
  'driving', '운전면허 기준: 양안 시력 0.5 이상, 한눈 시력 0.6 이상 등의 기준을 적용합니다.',
  'injury', '외상진단 기준: 안구 외상, 안와 골절 등의 진단 기준을 적용합니다.'
)
WHERE name = 'default' 
  AND (medical_criteria IS NULL OR medical_criteria = '{}'::JSONB);

-- 8. 테스트 데이터 생성 (개발 환경용)
-- 테스트 사용자 설정 생성
INSERT INTO public.user_chatbot_config (
  user_id, 
  few_shots, 
  daily_usage_count, 
  daily_limit
)
VALUES (
  'test-user-001',
  '[{"input_example": "테스트 입력", "output_example": "테스트 출력"}]'::JSONB,
  0,
  100
)
ON CONFLICT (user_id) DO NOTHING;

-- 9. 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_user_chatbot_config_user_id 
  ON public.user_chatbot_config(user_id);

CREATE INDEX IF NOT EXISTS idx_chatbot_config_name 
  ON public.chatbot_config(name);

-- 10. 통계 정보 업데이트
ANALYZE public.chatbot_config;
ANALYZE public.user_chatbot_config;

-- 11. 현재 상태 확인 쿼리
DO $$
BEGIN
  RAISE NOTICE '=== 챗봇 테이블 수정 완료 ===';
  RAISE NOTICE '';
  RAISE NOTICE '✅ user_id 타입 변경: UUID → TEXT';
  RAISE NOTICE '✅ RLS 정책 제거 및 퍼블릭 권한 설정';
  RAISE NOTICE '✅ 데이터베이스 함수 재생성 완료';
  RAISE NOTICE '✅ medical_criteria 컬럼 추가 및 기본값 설정';
  RAISE NOTICE '';
  RAISE NOTICE '📊 테이블 상태:';
  RAISE NOTICE '  - chatbot_config: %행', (SELECT COUNT(*) FROM public.chatbot_config);
  RAISE NOTICE '  - user_chatbot_config: %행', (SELECT COUNT(*) FROM public.user_chatbot_config);
END $$;

-- 실행 확인 메시지
SELECT 
  'Migration completed successfully!' AS status,
  NOW() AS executed_at,
  (SELECT COUNT(*) FROM public.chatbot_config) AS chatbot_config_rows,
  (SELECT COUNT(*) FROM public.user_chatbot_config) AS user_chatbot_config_rows;