-- 검진 전용 환자 테이블 생성
-- 검진결과 작성 기능에서만 사용되는 환자 정보를 저장
-- 근시케어차트의 patients 테이블과 완전히 분리하여 관리

-- exam_patients 테이블 생성
CREATE TABLE IF NOT EXISTS public.exam_patients (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    patient_name VARCHAR(255) NOT NULL,
    birth_date DATE NOT NULL,
    phone VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    -- 사용자별 환자 이름 중복 방지 (동일 사용자는 같은 이름+생년월일 조합 불가)
    UNIQUE(user_id, patient_name, birth_date)
);

-- 인덱스 생성
CREATE INDEX idx_exam_patients_user_id ON public.exam_patients(user_id);
CREATE INDEX idx_exam_patients_name ON public.exam_patients(patient_name);
CREATE INDEX idx_exam_patients_birth_date ON public.exam_patients(birth_date);

-- RLS 활성화
ALTER TABLE public.exam_patients ENABLE ROW LEVEL SECURITY;

-- RLS 정책 생성 (사용자는 자신의 환자만 조회/수정 가능)
CREATE POLICY "Users can view own exam patients" ON public.exam_patients
    FOR SELECT USING (auth.uid()::text = (
        SELECT clerk_user_id FROM public.users WHERE id = user_id
    ));

CREATE POLICY "Users can create own exam patients" ON public.exam_patients
    FOR INSERT WITH CHECK (auth.uid()::text = (
        SELECT clerk_user_id FROM public.users WHERE id = user_id
    ));

CREATE POLICY "Users can update own exam patients" ON public.exam_patients
    FOR UPDATE USING (auth.uid()::text = (
        SELECT clerk_user_id FROM public.users WHERE id = user_id
    ));

CREATE POLICY "Users can delete own exam patients" ON public.exam_patients
    FOR DELETE USING (auth.uid()::text = (
        SELECT clerk_user_id FROM public.users WHERE id = user_id
    ));

-- exam_common 테이블의 patient_id 외래키를 exam_patients로 변경
-- 기존 데이터가 있을 수 있으므로 단계적으로 처리

-- 1. 새로운 컬럼 추가
ALTER TABLE public.exam_common 
ADD COLUMN IF NOT EXISTS exam_patient_id UUID REFERENCES public.exam_patients(id) ON DELETE CASCADE;

-- 2. 기존 데이터 마이그레이션 (필요시)
-- 기존 patients 테이블의 데이터를 exam_patients로 복사
INSERT INTO public.exam_patients (user_id, patient_name, birth_date, phone, created_at, updated_at)
SELECT DISTINCT 
    p.user_id,
    p.patient_name,
    p.birth_date,
    p.phone,
    p.created_at,
    p.updated_at
FROM public.patients p
INNER JOIN public.exam_common ec ON ec.patient_id = p.id
ON CONFLICT (user_id, patient_name, birth_date) DO NOTHING;

-- 3. exam_common의 exam_patient_id 업데이트
UPDATE public.exam_common ec
SET exam_patient_id = ep.id
FROM public.exam_patients ep
INNER JOIN public.patients p ON p.user_id = ep.user_id 
    AND p.patient_name = ep.patient_name 
    AND p.birth_date = ep.birth_date
WHERE ec.patient_id = p.id;

-- 4. 인덱스 추가
CREATE INDEX IF NOT EXISTS idx_exam_common_exam_patient_id ON public.exam_common(exam_patient_id);

-- 코멘트 추가
COMMENT ON TABLE public.exam_patients IS '검진 전용 환자 정보 테이블 (근시케어차트와 분리)';
COMMENT ON COLUMN public.exam_common.exam_patient_id IS '검진 전용 환자 ID (exam_patients 테이블 참조)';

-- 추후 작업: 모든 데이터 마이그레이션 확인 후 
-- ALTER TABLE public.exam_common DROP COLUMN patient_id;
-- 를 실행하여 기존 컬럼 제거