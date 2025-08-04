-- RLS 정책 업데이트: Clerk JWT의 sub claim과 clerk_user_id 매칭
-- 이 마이그레이션은 Third Party Auth (Clerk)와 함께 작동하도록 RLS 정책을 업데이트합니다

-- 기존 정책 삭제 (있는 경우)
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;

DROP POLICY IF EXISTS "Users can view their own patients" ON patients;
DROP POLICY IF EXISTS "Users can create their own patients" ON patients;
DROP POLICY IF EXISTS "Users can update their own patients" ON patients;
DROP POLICY IF EXISTS "Users can delete their own patients" ON patients;

DROP POLICY IF EXISTS "Users can view their own visits" ON myopia_visits;
DROP POLICY IF EXISTS "Users can create visits for their patients" ON myopia_visits;
DROP POLICY IF EXISTS "Users can update visits for their patients" ON myopia_visits;
DROP POLICY IF EXISTS "Users can delete visits for their patients" ON myopia_visits;

-- user_profiles 테이블 정책
CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

-- patients 테이블 정책
CREATE POLICY "Users can view their own patients" ON patients
  FOR SELECT TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can create their own patients" ON patients
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can update their own patients" ON patients
  FOR UPDATE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can delete their own patients" ON patients
  FOR DELETE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

-- myopia_visits 테이블 정책
CREATE POLICY "Users can view their own visits" ON myopia_visits
  FOR SELECT TO authenticated
  USING (
    patient_id IN (
      SELECT id FROM patients 
      WHERE user_id IN (
        SELECT id FROM users 
        WHERE clerk_user_id = (auth.jwt()->>'sub')::text
      )
    )
  );

CREATE POLICY "Users can create visits for their patients" ON myopia_visits
  FOR INSERT TO authenticated
  WITH CHECK (
    patient_id IN (
      SELECT id FROM patients 
      WHERE user_id IN (
        SELECT id FROM users 
        WHERE clerk_user_id = (auth.jwt()->>'sub')::text
      )
    )
  );

CREATE POLICY "Users can update visits for their patients" ON myopia_visits
  FOR UPDATE TO authenticated
  USING (
    patient_id IN (
      SELECT id FROM patients 
      WHERE user_id IN (
        SELECT id FROM users 
        WHERE clerk_user_id = (auth.jwt()->>'sub')::text
      )
    )
  );

CREATE POLICY "Users can delete visits for their patients" ON myopia_visits
  FOR DELETE TO authenticated
  USING (
    patient_id IN (
      SELECT id FROM patients 
      WHERE user_id IN (
        SELECT id FROM users 
        WHERE clerk_user_id = (auth.jwt()->>'sub')::text
      )
    )
  );

-- 다른 테이블들도 비슷하게 업데이트
-- myopia_threshold_settings, myopia_display_settings, emr_template_settings

DROP POLICY IF EXISTS "Users can view their own settings" ON myopia_threshold_settings;
DROP POLICY IF EXISTS "Users can update their own settings" ON myopia_threshold_settings;
DROP POLICY IF EXISTS "Users can insert their own settings" ON myopia_threshold_settings;

CREATE POLICY "Users can view their own settings" ON myopia_threshold_settings
  FOR SELECT TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can update their own settings" ON myopia_threshold_settings
  FOR UPDATE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can insert their own settings" ON myopia_threshold_settings
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

-- myopia_display_settings도 동일하게
DROP POLICY IF EXISTS "Users can view their own display settings" ON myopia_display_settings;
DROP POLICY IF EXISTS "Users can update their own display settings" ON myopia_display_settings;
DROP POLICY IF EXISTS "Users can insert their own display settings" ON myopia_display_settings;

CREATE POLICY "Users can view their own display settings" ON myopia_display_settings
  FOR SELECT TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can update their own display settings" ON myopia_display_settings
  FOR UPDATE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can insert their own display settings" ON myopia_display_settings
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

-- emr_template_settings도 동일하게
DROP POLICY IF EXISTS "Users can view their own emr settings" ON emr_template_settings;
DROP POLICY IF EXISTS "Users can update their own emr settings" ON emr_template_settings;
DROP POLICY IF EXISTS "Users can insert their own emr settings" ON emr_template_settings;

CREATE POLICY "Users can view their own emr settings" ON emr_template_settings
  FOR SELECT TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can update their own emr settings" ON emr_template_settings
  FOR UPDATE TO authenticated
  USING (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

CREATE POLICY "Users can insert their own emr settings" ON emr_template_settings
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id IN (
      SELECT id FROM users 
      WHERE clerk_user_id = (auth.jwt()->>'sub')::text
    )
  );

-- users 테이블 자체에 대한 정책 추가
DROP POLICY IF EXISTS "Users can view their own user record" ON users;
DROP POLICY IF EXISTS "Users can update their own user record" ON users;

CREATE POLICY "Users can view their own user record" ON users
  FOR SELECT TO authenticated
  USING (clerk_user_id = (auth.jwt()->>'sub')::text);

CREATE POLICY "Users can update their own user record" ON users
  FOR UPDATE TO authenticated
  USING (clerk_user_id = (auth.jwt()->>'sub')::text)
  WITH CHECK (clerk_user_id = (auth.jwt()->>'sub')::text);

-- 참고: INSERT는 ensureUserExists 함수에서 처리하므로 정책 없음