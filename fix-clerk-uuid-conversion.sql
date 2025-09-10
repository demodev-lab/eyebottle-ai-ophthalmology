-- Clerk ID to UUID 변환 문제 해결 SQL
-- 핵심 문제: Clerk User ID (string)를 UUID 필드에 직접 삽입 시도
-- 해결: Clerk ID를 internal UUID로 변환하는 함수들 생성

-- =================
-- 0. 기존 함수들 완전 삭제
-- =================

DO $$ 
BEGIN
    -- 기존 함수들 모두 삭제
    DROP FUNCTION IF EXISTS get_internal_user_id(text);
    DROP FUNCTION IF EXISTS get_internal_user_id(clerk_id text);
    DROP FUNCTION IF EXISTS get_internal_user_id(p_clerk_user_id text);
    DROP FUNCTION IF EXISTS increment_user_chatbot_usage(text);
    DROP FUNCTION IF EXISTS increment_user_chatbot_usage(p_clerk_user_id text);
    DROP FUNCTION IF EXISTS get_user_chatbot_config_by_clerk_id(text);
    DROP FUNCTION IF EXISTS get_user_chatbot_config_by_clerk_id(p_clerk_user_id text);
    DROP FUNCTION IF EXISTS upsert_user_chatbot_config_by_clerk_id(text, jsonb, integer, integer);
    DROP FUNCTION IF EXISTS add_user_few_shot_by_clerk_id(text, jsonb);
EXCEPTION 
    WHEN others THEN 
        NULL; -- 에러 무시
END $$;

-- =================
-- 1. 권한 부여 (이전에 실행했다면 생략 가능)
-- =================

-- anon 및 authenticated 역할에 테이블 권한 부여
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_chatbot_config TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chatbot_config TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_chatbot_config TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chatbot_config TO authenticated;

-- =================
-- 2. 핵심 헬퍼 함수: get_internal_user_id
-- =================

CREATE OR REPLACE FUNCTION get_internal_user_id(p_clerk_user_id text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    internal_id uuid;
BEGIN
    -- Clerk User ID로 internal UUID 조회
    SELECT u.id 
    INTO internal_id
    FROM public.users u
    WHERE u.clerk_user_id = p_clerk_user_id;
    
    -- 사용자가 없으면 에러 발생
    IF NOT FOUND THEN
        RAISE EXCEPTION 'User with clerk_user_id % not found', p_clerk_user_id;
    END IF;
    
    RETURN internal_id;
END;
$$;

-- =================
-- 3. Clerk ID 기반 사용자 설정 조회 함수
-- =================

CREATE OR REPLACE FUNCTION get_user_chatbot_config_by_clerk_id(p_clerk_user_id text)
RETURNS TABLE(
    id uuid,
    user_id uuid,
    few_shots jsonb,
    daily_usage_count integer,
    daily_limit integer,
    last_reset_at timestamptz,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    internal_user_id uuid;
BEGIN
    -- Clerk ID를 Internal UUID로 변환
    internal_user_id := get_internal_user_id(p_clerk_user_id);
    
    -- 사용자 설정 조회
    RETURN QUERY 
    SELECT 
        ucc.id,
        ucc.user_id,
        ucc.few_shots,
        ucc.daily_usage_count,
        ucc.daily_limit,
        ucc.last_reset_at,
        ucc.created_at,
        ucc.updated_at
    FROM public.user_chatbot_config ucc
    WHERE ucc.user_id = internal_user_id;
END;
$$;

-- =================
-- 4. Clerk ID 기반 사용자 설정 업데이트 함수
-- =================

CREATE OR REPLACE FUNCTION upsert_user_chatbot_config_by_clerk_id(
    p_clerk_user_id text,
    p_few_shots jsonb DEFAULT NULL,
    p_daily_usage_count integer DEFAULT NULL,
    p_daily_limit integer DEFAULT NULL
)
RETURNS TABLE(
    id uuid,
    user_id uuid,
    few_shots jsonb,
    daily_usage_count integer,
    daily_limit integer,
    last_reset_at timestamptz,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    internal_user_id uuid;
    today_start timestamptz;
BEGIN
    -- Clerk ID를 Internal UUID로 변환
    internal_user_id := get_internal_user_id(p_clerk_user_id);
    
    -- 오늘 시작 시간 계산
    today_start := date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul';
    
    -- UPSERT 수행
    INSERT INTO public.user_chatbot_config (
        user_id,
        few_shots,
        daily_usage_count,
        daily_limit,
        last_reset_at,
        created_at,
        updated_at
    ) VALUES (
        internal_user_id,
        COALESCE(p_few_shots, '[]'::jsonb),
        COALESCE(p_daily_usage_count, 0),
        COALESCE(p_daily_limit, 50),
        today_start,
        now(),
        now()
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
        few_shots = CASE WHEN p_few_shots IS NOT NULL THEN p_few_shots ELSE user_chatbot_config.few_shots END,
        daily_usage_count = CASE WHEN p_daily_usage_count IS NOT NULL THEN p_daily_usage_count ELSE user_chatbot_config.daily_usage_count END,
        daily_limit = CASE WHEN p_daily_limit IS NOT NULL THEN p_daily_limit ELSE user_chatbot_config.daily_limit END,
        updated_at = now();
    
    -- 업데이트된 결과 반환
    RETURN QUERY
    SELECT 
        ucc.id,
        ucc.user_id,
        ucc.few_shots,
        ucc.daily_usage_count,
        ucc.daily_limit,
        ucc.last_reset_at,
        ucc.created_at,
        ucc.updated_at
    FROM public.user_chatbot_config ucc
    WHERE ucc.user_id = internal_user_id;
END;
$$;

-- =================
-- 5. Clerk ID 기반 Few-Shot 추가 함수
-- =================

CREATE OR REPLACE FUNCTION add_user_few_shot_by_clerk_id(
    p_clerk_user_id text,
    p_few_shot jsonb
)
RETURNS TABLE(
    id uuid,
    user_id uuid,
    few_shots jsonb,
    daily_usage_count integer,
    daily_limit integer,
    last_reset_at timestamptz,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    internal_user_id uuid;
    current_few_shots jsonb;
    updated_few_shots jsonb;
    today_start timestamptz;
BEGIN
    -- Clerk ID를 Internal UUID로 변환
    internal_user_id := get_internal_user_id(p_clerk_user_id);
    
    -- 오늘 시작 시간 계산
    today_start := date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul';
    
    -- 현재 few_shots 조회
    SELECT ucc.few_shots 
    INTO current_few_shots
    FROM public.user_chatbot_config ucc
    WHERE ucc.user_id = internal_user_id;
    
    -- 사용자 설정이 없으면 생성
    IF NOT FOUND THEN
        updated_few_shots := jsonb_build_array(p_few_shot);
        
        INSERT INTO public.user_chatbot_config (
            user_id,
            few_shots,
            daily_usage_count,
            daily_limit,
            last_reset_at,
            created_at,
            updated_at
        ) VALUES (
            internal_user_id,
            updated_few_shots,
            0,
            50,
            today_start,
            now(),
            now()
        );
    ELSE
        -- 기존 few_shots에 새 예시 추가
        updated_few_shots := current_few_shots || jsonb_build_array(p_few_shot);
        
        UPDATE public.user_chatbot_config 
        SET few_shots = updated_few_shots,
            updated_at = now()
        WHERE user_id = internal_user_id;
    END IF;
    
    -- 업데이트된 결과 반환
    RETURN QUERY
    SELECT 
        ucc.id,
        ucc.user_id,
        ucc.few_shots,
        ucc.daily_usage_count,
        ucc.daily_limit,
        ucc.last_reset_at,
        ucc.created_at,
        ucc.updated_at
    FROM public.user_chatbot_config ucc
    WHERE ucc.user_id = internal_user_id;
END;
$$;

-- =================
-- 6. 수정된 사용량 증가 함수
-- =================

CREATE OR REPLACE FUNCTION increment_user_chatbot_usage(p_clerk_user_id text)
RETURNS TABLE(allowed boolean, usage_count integer, daily_limit integer)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    internal_user_id uuid;
    current_count integer;
    user_limit integer;
    today_start timestamptz;
BEGIN
    -- Clerk ID를 Internal UUID로 변환
    internal_user_id := get_internal_user_id(p_clerk_user_id);
    
    -- 오늘 시작 시간 계산 (한국 시간 기준)
    today_start := date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul';
    
    -- 사용자 설정 조회 또는 생성
    SELECT ucc.daily_usage_count, ucc.daily_limit 
    INTO current_count, user_limit
    FROM public.user_chatbot_config ucc 
    WHERE ucc.user_id = internal_user_id;
    
    -- 사용자 설정이 없으면 생성
    IF NOT FOUND THEN
        INSERT INTO public.user_chatbot_config (
            user_id, 
            few_shots, 
            daily_usage_count, 
            daily_limit,
            last_reset_at,
            created_at,
            updated_at
        ) VALUES (
            internal_user_id, 
            '[]'::jsonb, 
            0, 
            50,
            today_start,
            now(),
            now()
        );
        
        current_count := 0;
        user_limit := 50;
    END IF;
    
    -- 일일 리셋 확인 (last_reset_at이 오늘보다 이전이면 리셋)
    IF EXISTS (
        SELECT 1 FROM public.user_chatbot_config ucc 
        WHERE ucc.user_id = internal_user_id 
        AND ucc.last_reset_at < today_start
    ) THEN
        UPDATE public.user_chatbot_config 
        SET daily_usage_count = 0,
            last_reset_at = today_start,
            updated_at = now()
        WHERE user_chatbot_config.user_id = internal_user_id;
        
        current_count := 0;
    END IF;
    
    -- 사용량 한도 확인
    IF current_count >= user_limit THEN
        -- 한도 초과
        RETURN QUERY SELECT false, current_count, user_limit;
    ELSE
        -- 사용량 증가
        UPDATE public.user_chatbot_config 
        SET daily_usage_count = user_chatbot_config.daily_usage_count + 1,
            updated_at = now()
        WHERE user_chatbot_config.user_id = internal_user_id;
        
        current_count := current_count + 1;
        
        RETURN QUERY SELECT true, current_count, user_limit;
    END IF;
END;
$$;

-- =================
-- 7. 테스트 및 검증
-- =================

-- 테스트용 쿼리 (실행 후 주석 처리 또는 삭제)
-- SELECT * FROM get_user_chatbot_config_by_clerk_id('user_2zuWioQeIEMOyd8xCsWDD9eb6GN');
-- SELECT * FROM upsert_user_chatbot_config_by_clerk_id('user_2zuWioQeIEMOyd8xCsWDD9eb6GN', '[]'::jsonb, 0, 50);

-- =================
-- 완료 메시지
-- =================

DO $$
BEGIN
    RAISE NOTICE '✅ Clerk ID to UUID 변환 함수들이 성공적으로 생성되었습니다.';
    RAISE NOTICE '📝 이제 chatbot-supabase.ts 파일에서 새 함수들을 사용하도록 수정해주세요.';
END $$;