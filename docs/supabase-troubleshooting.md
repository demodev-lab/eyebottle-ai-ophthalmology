# Supabase 문제 해결 가이드

## 1. 현재 상황
- Clerk user ID (예: 'user_2zuWioQeIEMOyd8xCsWDD9eb6GN')가 UUID 타입 컬럼에 저장되려고 함
- PostgreSQL 에러: "invalid input syntax for type uuid"

## 2. Supabase 대시보드에서 확인할 사항

### A. 테이블 스키마 확인
1. [Supabase 대시보드](https://app.supabase.com) 로그인
2. Table Editor 메뉴 클릭
3. 다음 테이블들의 user_id 컬럼 타입 확인:
   - `patients`
   - `myopia_threshold_settings`
   - `myopia_display_settings`
   - `emr_template_settings`
   - `user_profiles`

### B. SQL Editor에서 스키마 확인
```sql
-- 컬럼 타입 확인
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name IN (
    'patients', 
    'myopia_threshold_settings', 
    'myopia_display_settings', 
    'emr_template_settings', 
    'user_profiles'
)
AND column_name = 'user_id'
ORDER BY table_name;
```

## 3. 해결 방법

### 옵션 1: 마이그레이션 적용 (권장)
SQL Editor에서 다음 쿼리 실행:

```sql
-- 외래 키 제약 조건 삭제
ALTER TABLE patients DROP CONSTRAINT IF EXISTS patients_user_id_fkey;
ALTER TABLE myopia_threshold_settings DROP CONSTRAINT IF EXISTS myopia_threshold_settings_user_id_fkey;
ALTER TABLE myopia_display_settings DROP CONSTRAINT IF EXISTS myopia_display_settings_user_id_fkey;
ALTER TABLE emr_template_settings DROP CONSTRAINT IF EXISTS emr_template_settings_user_id_fkey;
ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_user_id_fkey;

-- user_id 컬럼 타입을 text로 변경
ALTER TABLE patients ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE myopia_threshold_settings ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE myopia_display_settings ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE emr_template_settings ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE user_profiles ALTER COLUMN user_id TYPE text USING user_id::text;

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_myopia_threshold_settings_user_id ON myopia_threshold_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_myopia_display_settings_user_id ON myopia_display_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_emr_template_settings_user_id ON emr_template_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
```

### 옵션 2: 임시 해결책 (즉시 적용 가능)
`supabase-storage.ts` 파일에서 다음 코드 사용:

```typescript
// Helper function to ensure user exists in database and get UUID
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
      email: '',
      user_name: 'User',
      is_approved: false
    })
    .select('id')
    .single();
    
  if (error) throw error;
  return newUser.id;
}
```

## 4. Third Party Auth 설정 확인

### Supabase 대시보드에서:
1. Authentication > Providers 메뉴
2. Third Party Auth 설정 확인
3. JWT 설정에서 `sub` claim이 올바르게 매핑되어 있는지 확인

### 환경변수 확인:
```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## 5. 디버깅 팁

### 브라우저 콘솔에서 확인:
1. `window.Clerk.user` - Clerk user 객체 확인
2. Network 탭에서 Supabase API 요청 확인
3. 400 에러 응답의 상세 내용 확인

### 로그 확인:
- `[getCurrentUserId] Using Clerk user ID:` - 실제 사용되는 ID
- `[getMyopiaThresholdSettings] Querying with user_id:` - 쿼리에 사용되는 ID
- Supabase 에러의 상세 정보