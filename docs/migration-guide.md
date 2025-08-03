# Supabase 마이그레이션 가이드: user_id 컬럼 타입 변경

## 문제 상황
- Clerk 인증을 사용 중이며, Clerk의 user ID 형식은 'user_XXXXX' (예: 'user_2zuWioQeIEMOyd8xCsWDD9eb6GN')
- Supabase 테이블의 user_id 컬럼이 UUID 타입으로 정의되어 있어 Clerk ID를 저장할 수 없음
- PostgreSQL 에러: "invalid input syntax for type uuid"

## 해결 방법

### 1. 로컬 환경에서 마이그레이션 적용

```bash
# Docker Desktop이 실행 중인지 확인
docker ps

# Supabase 로컬 환경 시작
npx supabase start

# 마이그레이션 적용
npx supabase db push
```

### 2. 프로덕션 환경에서 마이그레이션 적용

#### 옵션 A: Supabase 대시보드 사용
1. https://app.supabase.com 에서 프로젝트 대시보드 접속
2. SQL Editor 메뉴로 이동
3. `supabase/migrations/20250802160730_change_user_id_columns_to_text.sql` 파일 내용 복사
4. SQL Editor에 붙여넣고 실행

#### 옵션 B: Supabase CLI 사용
```bash
# Supabase 프로젝트에 연결
npx supabase link --project-ref [your-project-ref]

# 프로덕션 데이터베이스에 마이그레이션 적용
npx supabase db push --linked
```

### 3. 마이그레이션 적용 전 확인사항

⚠️ **중요**: 마이그레이션 적용 전 반드시 데이터베이스 백업을 수행하세요!

```sql
-- 현재 데이터 확인
select count(*) from patients;
select count(*) from myopia_threshold_settings;
select count(*) from myopia_display_settings;
select count(*) from emr_template_settings;
select count(*) from user_profiles;
```

### 4. 마이그레이션 후 확인

```sql
-- 컬럼 타입 변경 확인
select column_name, data_type 
from information_schema.columns 
where table_name in ('patients', 'myopia_threshold_settings', 'myopia_display_settings', 'emr_template_settings', 'user_profiles')
and column_name = 'user_id';
```

## 임시 해결 방법 (마이그레이션 전)

마이그레이션을 즉시 적용할 수 없는 경우, 다음과 같은 임시 방법을 사용할 수 있습니다:

### 1. users 테이블 활용
현재 users 테이블에는 이미 `clerk_user_id` 컬럼이 varchar 타입으로 존재합니다. 
이를 활용하여 Clerk user를 먼저 users 테이블에 등록하고, 해당 UUID를 사용하는 방법입니다.

### 2. 애플리케이션 코드 수정
`src/lib/supabase-storage.ts` 파일에서 user 생성/조회 로직 추가:

```typescript
async function ensureUserExists(clerkUserId: string): Promise<string> {
  const supabase = createClient();
  
  // clerk_user_id로 user 조회
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .single();
    
  if (existingUser) {
    return existingUser.id;
  }
  
  // user가 없으면 생성
  const { data: newUser, error } = await supabase
    .from('users')
    .insert({
      clerk_user_id: clerkUserId,
      email: '', // Clerk에서 가져올 수 있으면 설정
      user_name: '', // Clerk에서 가져올 수 있으면 설정
      is_approved: false
    })
    .select('id')
    .single();
    
  if (error) throw error;
  return newUser.id;
}
```

## 참고사항
- 마이그레이션 파일 위치: `/supabase/migrations/20250802160730_change_user_id_columns_to_text.sql`
- 영향받는 테이블: patients, myopia_threshold_settings, myopia_display_settings, emr_template_settings, user_profiles
- 변경사항: user_id 컬럼이 UUID에서 text 타입으로 변경되며, users.clerk_user_id를 참조하도록 외래키가 재설정됨