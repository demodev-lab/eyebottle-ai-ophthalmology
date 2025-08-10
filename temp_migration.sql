-- 환자 컨텍스트 분리를 위한 마이그레이션
-- MyoCare와 Exam-results 시스템의 환자를 완전히 분리하여 관리

-- 기존 테스트 데이터 모두 삭제 (종속 테이블부터 삭제)
DELETE FROM myopia_treatments;
DELETE FROM myopia_eye_data;
DELETE FROM myopia_records;
DELETE FROM comprehensive_eye_exam;
DELETE FROM hypertension_retinopathy_exam;
DELETE FROM diabetic_retinopathy_exam;
DELETE FROM exam_common;
DELETE FROM treatment_records;
DELETE FROM patients;

-- patients 테이블에 context 컬럼 추가
-- 환자가 어느 시스템(MyoCare 또는 Exam-results)에 속하는지 구분
ALTER TABLE patients 
ADD COLUMN context VARCHAR(20) NOT NULL DEFAULT 'myopia'
CHECK (context IN ('myopia', 'exam'));

-- 기본값 제거 (환자 등록 시 명시적으로 context를 설정하도록 강제)
ALTER TABLE patients 
ALTER COLUMN context DROP DEFAULT;

-- 인덱스 추가 (context별 조회 성능 향상)
CREATE INDEX idx_patients_context ON patients(context);
CREATE INDEX idx_patients_user_context ON patients(user_id, context);