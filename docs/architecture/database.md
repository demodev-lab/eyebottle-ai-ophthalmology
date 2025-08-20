# 데이터베이스 아키텍처

## Supabase 설정

### 인증 시스템
- **Supabase Auth**: 사용자 인증
- **Clerk**: 프로덕션 환경 (Google OAuth)
- **Third Party Auth**: PostgreSQL 연동

### 데이터베이스 구조
- **스키마**: `public`
- **RLS**: 모든 테이블에 Row Level Security 활성화
- **타입**: PostgreSQL 기반 TypeScript 타입 자동 생성

## 마이그레이션 규칙

### 파일명 형식
```
YYYYMMDDHHmmss_description.sql
예: 20240906123045_create_profiles.sql
```

### 마이그레이션 생성
```bash
# 로컬 개발 환경 중지
supabase stop

# 스키마 차이점으로 마이그레이션 생성
supabase db diff -f migration_name
```

### 스키마 선언적 관리
- `supabase/schemas/` 디렉토리에 `.sql` 파일로 스키마 정의
- 마이그레이션은 자동 생성 (`supabase/migrations/` 직접 수정 금지)

## SQL 스타일 가이드

### 네이밍 규칙
- **테이블**: `snake_case` 복수형 (`users`, `exam_results`)
- **컬럼**: `snake_case` 단수형
- **FK**: `테이블명_id` 형식 (`user_id`)

### 테이블 생성 예시
```sql
create table books (
  id bigint generated always as identity primary key,
  title text not null,
  author_id bigint references authors (id)
);

comment on table books is '도서관의 모든 도서 목록';
```

### RLS 정책
```sql
-- 사용자별 데이터 접근
create policy "사용자 본인 데이터만 접근 가능"
  on profiles
  for select
  to authenticated
  using ( (select auth.uid()) = user_id );
```

## 환경별 설정

### 개발 환경
- 로컬 Supabase: `supabase start`
- 환경 변수: `.env.local`

### 프로덕션 환경
- Supabase 호스팅
- Vercel 환경 변수 설정

## 데이터 마이그레이션

### LocalStorage → Supabase 전환
**마이그레이션 프로세스**:
1. `/migrate` 페이지 접속
2. "마이그레이션 시작" 클릭
3. 진행률 100% 완료 확인
4. MyoCare로 자동 이동

**마이그레이션된 데이터**:
- ✅ MyoCare 전체 (환자, 검사, 차트, 설정)
- ✅ 검진 결과 (당뇨, 고혈압, 종합검진)
- ✅ 최근 검진 목록

### 성능 비교
| 항목 | LocalStorage | Supabase |
|------|-------------|----------|
| 로딩 속도 | 즉시 | ~100ms |
| 데이터 용량 | 5MB 제한 | 무제한 |
| 동기화 | 불가능 | 실시간 |
| 백업 | 수동 | 자동 |
| 보안 | 낮음 | 높음 |

## 백업 및 복구

### 정기 백업
- Supabase 자동 백업 활성화
- 중요 데이터 별도 백업 스크립트

### 긴급 상황 대응
1. **마이그레이션 실패 시**: LocalStorage 데이터 유지, 재시도 가능
2. **데이터 누락 시**: Supabase Dashboard에서 확인, 수동 입력 가능
3. **로그인 문제**: Clerk 로그인 확인 후 캐시 삭제

### 복구 절차
1. 스키마 롤백: 해당 `.sql` 파일 수정
2. 마이그레이션 생성: `supabase db diff -f rollback_name`
3. 적용 및 검증