-- 환자 삭제 시 관련 데이터도 함께 삭제되도록 외래 키 제약 조건을 CASCADE로 변경
-- 이전에는 RESTRICT로 설정되어 있어 관련 데이터가 있으면 환자를 삭제할 수 없었음

-- 1. exam_common 테이블의 외래 키 변경
ALTER TABLE exam_common 
DROP CONSTRAINT IF EXISTS exam_common_patient_id_fkey;

ALTER TABLE exam_common 
ADD CONSTRAINT exam_common_patient_id_fkey 
FOREIGN KEY (patient_id) REFERENCES patients(id) 
ON DELETE CASCADE;

-- 2. myopia_records 테이블의 외래 키 변경
ALTER TABLE myopia_records 
DROP CONSTRAINT IF EXISTS myopia_records_patient_id_fkey;

ALTER TABLE myopia_records 
ADD CONSTRAINT myopia_records_patient_id_fkey 
FOREIGN KEY (patient_id) REFERENCES patients(id) 
ON DELETE CASCADE;

-- 3. treatment_records 테이블의 외래 키 변경
ALTER TABLE treatment_records 
DROP CONSTRAINT IF EXISTS treatment_records_patient_id_fkey;

ALTER TABLE treatment_records 
ADD CONSTRAINT treatment_records_patient_id_fkey 
FOREIGN KEY (patient_id) REFERENCES patients(id) 
ON DELETE CASCADE;