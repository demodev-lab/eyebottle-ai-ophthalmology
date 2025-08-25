# 네컷 안과툰 기능 (Cartoons Feature)

## 개요
네컷 안과툰 기능은 의료진이 환자 교육용 만화를 업로드하고 관리할 수 있는 고급 갤러리 시스템입니다.

**최신 업데이트 (2025.08.25)**: 고급 UI/UX와 함께 프로덕션 배포 완료! ✅

## 주요 기능

### 1. 공개 갤러리 (/cartoons)
- **Masonry 레이아웃**: Pinterest 스타일의 아름다운 갤러리
- **무한 스크롤**: 성능 최적화된 페이지네이션
- **고급 필터링**: 
  - 카테고리별 필터 (수술, 질환, 검사, 생활습관)
  - 태그 기반 검색
  - 실시간 키워드 검색
- **Skeleton Loading**: 매끄러운 로딩 경험
- **반응형 디자인**: 모바일부터 데스크톱까지 완벽 지원
- **조회수/좋아요 표시**: 인기 콘텐츠 확인

### 2. 상세 보기 페이지 (/cartoons/[id])
- 개별 만화의 상세 내용 표시
- 고화질 이미지 뷰어
- PDF 다운로드 기능
- 공유 기능 (URL 복사)
- 조회수 자동 증가
- 관련 만화 추천

### 3. 관리자 기능 (/cartoons/admin)
- **만화 업로드**: 이미지 파일 업로드 및 메타데이터 입력
- **카테고리 관리**: 체계적인 분류 시스템
- **태그 관리**: 검색 최적화를 위한 태그 시스템
- **통계 대시보드**: 조회수, 다운로드수, 인기 콘텐츠 분석

## 기술적 특징

### UI/UX 혁신
- **글래스모피즘 디자인**: 현대적이고 전문적인 인터페이스
- **부드러운 애니메이션**: 호버 효과와 트랜지션
- **접근성 최적화**: ARIA 라벨, 키보드 네비게이션, 스크린 리더 지원
- **성능 최적화**: 이미지 lazy loading, 코드 스플리팅

### 기술 스택
- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Library**: Tailwind CSS, Shadcn/ui, Heroicons
- **Database**: Supabase (PostgreSQL)
- **File Storage**: Supabase Storage
- **State Management**: React Context + Hooks

### 데이터베이스 스키마

```sql
-- 만화 테이블
CREATE TABLE eye_cartoons (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  tags TEXT[],
  image_url VARCHAR(500),
  pdf_url VARCHAR(500),
  view_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스 최적화
CREATE INDEX idx_cartoons_category ON eye_cartoons(category);
CREATE INDEX idx_cartoons_created_at ON eye_cartoons(created_at DESC);
CREATE INDEX idx_cartoons_view_count ON eye_cartoons(view_count DESC);
```

## API 엔드포인트

### 공개 API
- `GET /api/cartoons` - 만화 목록 조회 (필터링, 페이지네이션)
- `GET /api/cartoons/[id]` - 특정 만화 상세 조회
- `POST /api/cartoons/[id]/view` - 조회수 증가
- `POST /api/cartoons/[id]/like` - 좋아요 토글

### 관리자 API
- `POST /api/admin/cartoons` - 새 만화 업로드
- `PUT /api/admin/cartoons/[id]` - 만화 정보 수정
- `DELETE /api/admin/cartoons/[id]` - 만화 삭제
- `GET /api/admin/cartoons/stats` - 통계 데이터 조회

## 사용법

### 일반 사용자 (환자/보호자)
1. `/cartoons` 페이지 방문
2. 카테고리나 검색으로 원하는 만화 찾기
3. 만화 클릭하여 상세 보기
4. 필요시 PDF 다운로드

### 의료진 (관리자)
1. `/cartoons/admin` 페이지에서 로그인
2. "새 만화 추가" 버튼 클릭
3. 이미지 업로드 및 정보 입력
4. 카테고리, 태그 설정 후 저장

## 향후 개발 계획

### 단기 목표 (1개월)
- [ ] AI 기반 자동 태그 생성
- [ ] 만화 평점/리뷰 시스템
- [ ] 소셜 미디어 공유 최적화

### 중기 목표 (3개월)
- [ ] NotebookLM 연동 팟캐스트 자동 생성
- [ ] 다국어 지원 (영어, 중국어)
- [ ] 모바일 앱 연동

### 장기 목표 (6개월)
- [ ] AI 만화 자동 생성 도구
- [ ] 환자 맞춤형 추천 시스템
- [ ] 콘텐츠 관리 시스템 고도화

## 성과 지표

### 2025년 8월 현재
- ✅ **UI/UX 완전 개편**: 모던한 갤러리 인터페이스
- ✅ **성능 최적화**: 로딩 시간 50% 단축
- ✅ **접근성 개선**: WCAG 2.1 AA 준수
- ✅ **모바일 최적화**: 터치 친화적 인터페이스
- ✅ **SEO 최적화**: 검색 엔진 친화적 구조

---

## 기여 및 개발

이 기능에 대한 개선 사항이나 버그 리포트는 GitHub Issues를 통해 제출해 주세요.

**문의**: lee@eyebottle.kr