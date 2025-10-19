-- 환자 안내자료 시스템을 위한 테이블 생성

-- 1. 환자 안내자료 메인 테이블
CREATE TABLE patient_guides (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT '',
    category VARCHAR(50) NOT NULL CHECK (
        category IN ('pre_surgery', 'post_surgery', 'medication', 'disease_info', 'lifestyle', 'examination')
    ),
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_published BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    order_number INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0 CHECK (view_count >= 0),
    download_count INTEGER DEFAULT 0 CHECK (download_count >= 0),
    youtube_url TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. 환자 안내자료 파일 관리 테이블 (인쇄용 파일들)
CREATE TABLE patient_guide_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    guide_id UUID NOT NULL REFERENCES patient_guides(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_size BIGINT DEFAULT 0 CHECK (file_size >= 0),
    file_type VARCHAR(10) NOT NULL CHECK (file_type IN ('pdf', 'image')),
    mime_type VARCHAR(100),
    thumbnail_url TEXT,
    is_primary BOOLEAN DEFAULT false,
    uploaded_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. 환자 안내자료 조회 기록 테이블
CREATE TABLE patient_guide_views (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    guide_id UUID NOT NULL REFERENCES patient_guides(id) ON DELETE CASCADE,
    user_id UUID,
    ip_address INET,
    viewed_at TIMESTAMPTZ DEFAULT now()
);

-- 인덱스 생성
CREATE INDEX idx_patient_guides_category ON patient_guides(category);
CREATE INDEX idx_patient_guides_published ON patient_guides(is_published);
CREATE INDEX idx_patient_guides_featured ON patient_guides(is_featured);
CREATE INDEX idx_patient_guides_created_by ON patient_guides(created_by);
CREATE INDEX idx_patient_guides_tags ON patient_guides USING GIN(tags);
CREATE INDEX idx_patient_guide_files_guide_id ON patient_guide_files(guide_id);
CREATE INDEX idx_patient_guide_views_guide_id ON patient_guide_views(guide_id);
CREATE INDEX idx_patient_guide_views_viewed_at ON patient_guide_views(viewed_at);

-- updated_at 자동 업데이트 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_patient_guides_updated_at
    BEFORE UPDATE ON patient_guides
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS 비활성화 (다른 테이블과 동일하게 설정)
ALTER TABLE patient_guides DISABLE ROW LEVEL SECURITY;
ALTER TABLE patient_guide_files DISABLE ROW LEVEL SECURITY;
ALTER TABLE patient_guide_views DISABLE ROW LEVEL SECURITY;

-- 샘플 데이터는 제거 (LocalStorage에서 마이그레이션할 예정)
-- 필요시 별도의 seed 파일로 관리

-- 테이블 코멘트
COMMENT ON TABLE patient_guides IS '환자 안내자료 메인 정보';
COMMENT ON TABLE patient_guide_files IS '환자 안내자료 첨부 파일';
COMMENT ON TABLE patient_guide_views IS '환자 안내자료 조회 기록';

COMMENT ON COLUMN patient_guides.category IS '안내자료 카테고리 (용도별 분류)';
COMMENT ON COLUMN patient_guides.tags IS '안내자료 태그 (질환, 검색용 태그 등 통합)';
COMMENT ON COLUMN patient_guides.order_number IS '정렬 순서';
COMMENT ON COLUMN patient_guides.created_by IS '작성자 ID (users 테이블 참조 없이 저장)';