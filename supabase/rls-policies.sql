-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================
-- 이 파일은 현재 비활성화 상태로 유지됩니다.
-- 추후 RLS를 활성화할 때 사용하세요.
-- 
-- 활성화 방법:
-- 1. 각 테이블에 대해 RLS 활성화: ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
-- 2. 아래 정책들을 실행
-- ============================================

-- ============================================
-- Users 테이블 정책
-- ============================================
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 프로필만 조회 가능
CREATE POLICY "Users can view own profile" ON public.users
FOR SELECT TO authenticated
USING (id = auth.uid()::uuid OR clerk_user_id = auth.jwt()->>'sub');

-- 사용자는 자신의 프로필만 수정 가능
CREATE POLICY "Users can update own profile" ON public.users
FOR UPDATE TO authenticated
USING (id = auth.uid()::uuid OR clerk_user_id = auth.jwt()->>'sub')
WITH CHECK (id = auth.uid()::uuid OR clerk_user_id = auth.jwt()->>'sub');

-- ============================================
-- User Profiles 테이블 정책
-- ============================================
-- ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 프로필만 조회 가능
CREATE POLICY "Users can view own user profile" ON public.user_profiles
FOR SELECT TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 프로필만 추가 가능
CREATE POLICY "Users can insert own user profile" ON public.user_profiles
FOR INSERT TO authenticated
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 프로필만 수정 가능
CREATE POLICY "Users can update own user profile" ON public.user_profiles
FOR UPDATE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Patients 테이블 정책
-- ============================================
-- ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신이 등록한 환자만 조회 가능
CREATE POLICY "Users can view own patients" ON public.patients
FOR SELECT TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 환자만 추가 가능
CREATE POLICY "Users can insert own patients" ON public.patients
FOR INSERT TO authenticated
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 환자만 수정 가능
CREATE POLICY "Users can update own patients" ON public.patients
FOR UPDATE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 환자만 삭제 가능
CREATE POLICY "Users can delete own patients" ON public.patients
FOR DELETE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Myopia Records 테이블 정책
-- ============================================
-- ALTER TABLE public.myopia_records ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신이 생성한 기록만 조회 가능
CREATE POLICY "Users can view own myopia records" ON public.myopia_records
FOR SELECT TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 기록만 추가 가능
CREATE POLICY "Users can insert own myopia records" ON public.myopia_records
FOR INSERT TO authenticated
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 기록만 수정 가능
CREATE POLICY "Users can update own myopia records" ON public.myopia_records
FOR UPDATE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 기록만 삭제 가능
CREATE POLICY "Users can delete own myopia records" ON public.myopia_records
FOR DELETE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Myopia Eye Data 테이블 정책
-- ============================================
-- ALTER TABLE public.myopia_eye_data ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 검사 기록과 연관된 눈 데이터만 조회 가능
CREATE POLICY "Users can view own myopia eye data" ON public.myopia_eye_data
FOR SELECT TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 눈 데이터만 추가 가능
CREATE POLICY "Users can insert own myopia eye data" ON public.myopia_eye_data
FOR INSERT TO authenticated
WITH CHECK (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 눈 데이터만 수정 가능
CREATE POLICY "Users can update own myopia eye data" ON public.myopia_eye_data
FOR UPDATE TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
))
WITH CHECK (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 눈 데이터만 삭제 가능
CREATE POLICY "Users can delete own myopia eye data" ON public.myopia_eye_data
FOR DELETE TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- ============================================
-- Myopia Treatments 테이블 정책
-- ============================================
-- ALTER TABLE public.myopia_treatments ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 검사 기록과 연관된 치료 정보만 조회 가능
CREATE POLICY "Users can view own myopia treatments" ON public.myopia_treatments
FOR SELECT TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 치료 정보만 추가 가능
CREATE POLICY "Users can insert own myopia treatments" ON public.myopia_treatments
FOR INSERT TO authenticated
WITH CHECK (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 치료 정보만 수정 가능
CREATE POLICY "Users can update own myopia treatments" ON public.myopia_treatments
FOR UPDATE TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
))
WITH CHECK (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검사 기록과 연관된 치료 정보만 삭제 가능
CREATE POLICY "Users can delete own myopia treatments" ON public.myopia_treatments
FOR DELETE TO authenticated
USING (exam_id IN (
  SELECT id FROM public.myopia_records 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- ============================================
-- Exam Common 테이블 정책
-- ============================================
-- ALTER TABLE public.exam_common ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신이 생성한 검진 정보만 조회 가능
CREATE POLICY "Users can view own exam common" ON public.exam_common
FOR SELECT TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 검진 정보만 추가 가능
CREATE POLICY "Users can insert own exam common" ON public.exam_common
FOR INSERT TO authenticated
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 검진 정보만 수정 가능
CREATE POLICY "Users can update own exam common" ON public.exam_common
FOR UPDATE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 검진 정보만 삭제 가능
CREATE POLICY "Users can delete own exam common" ON public.exam_common
FOR DELETE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Diabetic Retinopathy Exam 테이블 정책
-- ============================================
-- ALTER TABLE public.diabetic_retinopathy_exam ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 검진과 연관된 당뇨망막병증 검사만 조회 가능
CREATE POLICY "Users can view own diabetic retinopathy exam" ON public.diabetic_retinopathy_exam
FOR SELECT TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 당뇨망막병증 검사만 추가 가능
CREATE POLICY "Users can insert own diabetic retinopathy exam" ON public.diabetic_retinopathy_exam
FOR INSERT TO authenticated
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 당뇨망막병증 검사만 수정 가능
CREATE POLICY "Users can update own diabetic retinopathy exam" ON public.diabetic_retinopathy_exam
FOR UPDATE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
))
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 당뇨망막병증 검사만 삭제 가능
CREATE POLICY "Users can delete own diabetic retinopathy exam" ON public.diabetic_retinopathy_exam
FOR DELETE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- ============================================
-- Hypertension Retinopathy Exam 테이블 정책
-- ============================================
-- ALTER TABLE public.hypertension_retinopathy_exam ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 검진과 연관된 고혈압망막병증 검사만 조회 가능
CREATE POLICY "Users can view own hypertension retinopathy exam" ON public.hypertension_retinopathy_exam
FOR SELECT TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 고혈압망막병증 검사만 추가 가능
CREATE POLICY "Users can insert own hypertension retinopathy exam" ON public.hypertension_retinopathy_exam
FOR INSERT TO authenticated
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 고혈압망막병증 검사만 수정 가능
CREATE POLICY "Users can update own hypertension retinopathy exam" ON public.hypertension_retinopathy_exam
FOR UPDATE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
))
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 고혈압망막병증 검사만 삭제 가능
CREATE POLICY "Users can delete own hypertension retinopathy exam" ON public.hypertension_retinopathy_exam
FOR DELETE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- ============================================
-- Comprehensive Eye Exam 테이블 정책
-- ============================================
-- ALTER TABLE public.comprehensive_eye_exam ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 검진과 연관된 눈종합검진만 조회 가능
CREATE POLICY "Users can view own comprehensive eye exam" ON public.comprehensive_eye_exam
FOR SELECT TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 눈종합검진만 추가 가능
CREATE POLICY "Users can insert own comprehensive eye exam" ON public.comprehensive_eye_exam
FOR INSERT TO authenticated
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 눈종합검진만 수정 가능
CREATE POLICY "Users can update own comprehensive eye exam" ON public.comprehensive_eye_exam
FOR UPDATE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
))
WITH CHECK (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- 사용자는 자신의 검진과 연관된 눈종합검진만 삭제 가능
CREATE POLICY "Users can delete own comprehensive eye exam" ON public.comprehensive_eye_exam
FOR DELETE TO authenticated
USING (exam_common_id IN (
  SELECT id FROM public.exam_common 
  WHERE created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
));

-- ============================================
-- Settings 테이블 정책들
-- ============================================

-- Myopia Threshold Settings
-- ALTER TABLE public.myopia_threshold_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own myopia threshold settings" ON public.myopia_threshold_settings
FOR SELECT TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can insert own myopia threshold settings" ON public.myopia_threshold_settings
FOR INSERT TO authenticated
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can update own myopia threshold settings" ON public.myopia_threshold_settings
FOR UPDATE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can delete own myopia threshold settings" ON public.myopia_threshold_settings
FOR DELETE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- Myopia Display Settings
-- ALTER TABLE public.myopia_display_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own myopia display settings" ON public.myopia_display_settings
FOR SELECT TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can insert own myopia display settings" ON public.myopia_display_settings
FOR INSERT TO authenticated
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can update own myopia display settings" ON public.myopia_display_settings
FOR UPDATE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can delete own myopia display settings" ON public.myopia_display_settings
FOR DELETE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- EMR Template Settings
-- ALTER TABLE public.emr_template_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own emr template settings" ON public.emr_template_settings
FOR SELECT TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can insert own emr template settings" ON public.emr_template_settings
FOR INSERT TO authenticated
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can update own emr template settings" ON public.emr_template_settings
FOR UPDATE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

CREATE POLICY "Users can delete own emr template settings" ON public.emr_template_settings
FOR DELETE TO authenticated
USING (user_id IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Treatment Records 테이블 정책
-- ============================================
-- ALTER TABLE public.treatment_records ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신이 생성한 치료 기록만 조회 가능
CREATE POLICY "Users can view own treatment records" ON public.treatment_records
FOR SELECT TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 치료 기록만 추가 가능
CREATE POLICY "Users can insert own treatment records" ON public.treatment_records
FOR INSERT TO authenticated
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 치료 기록만 수정 가능
CREATE POLICY "Users can update own treatment records" ON public.treatment_records
FOR UPDATE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 치료 기록만 삭제 가능
CREATE POLICY "Users can delete own treatment records" ON public.treatment_records
FOR DELETE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- Eye Cartoons 테이블 정책
-- ============================================
-- ALTER TABLE public.eye_cartoons ENABLE ROW LEVEL SECURITY;

-- 공개된 만화는 모든 인증된 사용자가 조회 가능
-- 비공개 만화는 작성자만 조회 가능
CREATE POLICY "Users can view public or own eye cartoons" ON public.eye_cartoons
FOR SELECT TO authenticated
USING (
  is_public = true OR
  created_by IN (
    SELECT id FROM public.users 
    WHERE clerk_user_id = auth.jwt()->>'sub'
  )
);

-- 사용자는 자신의 만화만 추가 가능
CREATE POLICY "Users can insert own eye cartoons" ON public.eye_cartoons
FOR INSERT TO authenticated
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 만화만 수정 가능
CREATE POLICY "Users can update own eye cartoons" ON public.eye_cartoons
FOR UPDATE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
))
WITH CHECK (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- 사용자는 자신의 만화만 삭제 가능
CREATE POLICY "Users can delete own eye cartoons" ON public.eye_cartoons
FOR DELETE TO authenticated
USING (created_by IN (
  SELECT id FROM public.users 
  WHERE clerk_user_id = auth.jwt()->>'sub'
));

-- ============================================
-- 주의사항
-- ============================================
-- 1. 이 정책들은 Clerk 인증 시스템과 연동되도록 설계되었습니다.
-- 2. auth.jwt()->>'sub'는 Clerk의 사용자 ID를 참조합니다.
-- 3. RLS를 활성화하기 전에 기존 데이터의 user_id와 created_by가 올바르게 설정되어 있는지 확인하세요.
-- 4. 테스트 환경에서 충분히 검증한 후 프로덕션에 적용하세요.