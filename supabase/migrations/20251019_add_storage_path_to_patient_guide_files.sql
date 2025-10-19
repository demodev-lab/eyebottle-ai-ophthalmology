-- 환자 안내자료 파일에 Supabase Storage 경로 저장을 위한 컬럼 추가

ALTER TABLE patient_guide_files
ADD COLUMN IF NOT EXISTS storage_path TEXT;

COMMENT ON COLUMN patient_guide_files.storage_path IS 'Supabase Storage 내 파일 경로 (버킷/파일 경로)';

