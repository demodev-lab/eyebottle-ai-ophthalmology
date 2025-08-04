# Clerk + Supabase 연동 가이드

## 필수 환경변수

### .env.local
```bash
# Clerk (Development)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key...
CLERK_SECRET_KEY=sk_your-stripe-secret-key...

# Clerk (Production - Vercel에 설정)
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key...
# CLERK_SECRET_KEY=sk_your-stripe-secret-key...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ... # 서버 사이드용
```

## Supabase 설정

### 1. Third Party Auth 설정

1. [Supabase Dashboard](https://app.supabase.com) 접속
2. Authentication → Providers 메뉴
3. "Add provider" 클릭 → "Clerk" 선택
4. Clerk 대시보드에서 복사한 도메인 입력 (예: `https://your-app.clerk.accounts.dev`)

### 2. JWT 설정 확인

Supabase는 Clerk의 JWT 토큰을 자동으로 신뢰합니다. 다음 claim이 포함되어 있는지 확인:
- `sub`: Clerk user ID
- `role`: "authenticated" (Clerk integration에서 자동 추가)

### 3. 데이터베이스 마이그레이션 실행

```bash
# RLS 정책 업데이트
supabase db push
```

## Clerk 설정

### 1. Supabase Integration 활성화

1. [Clerk Dashboard](https://dashboard.clerk.com) 접속
2. Integrations → Supabase 선택
3. "Activate Supabase integration" 클릭
4. 설정 옵션 확인 후 활성화

### 2. Session Token Claims

Clerk는 자동으로 다음 claims를 추가합니다:
- `role`: "authenticated"
- 기타 사용자 정보

## 사용 방법

### 1. 클라이언트 컴포넌트에서

```typescript
'use client';

import { useUser } from '@clerk/nextjs';
import { useSupabaseClient } from '@/utils/supabase/client-with-clerk';
import { getCurrentUserIdWithClerkInfo } from '@/lib/supabase-storage';

export function MyComponent() {
  const { user, isLoaded } = useUser();
  const supabase = useSupabaseClient();
  
  useEffect(() => {
    if (isLoaded && user) {
      // Supabase에 사용자 등록 및 UUID 가져오기
      getCurrentUserIdWithClerkInfo(user).then(uuid => {
        console.log('User UUID:', uuid);
      });
    }
  }, [isLoaded, user]);
  
  // Supabase 쿼리 사용
  const fetchData = async () => {
    const { data, error } = await supabase
      .from('your_table')
      .select('*');
  };
}
```

### 2. 서버 컴포넌트에서

```typescript
import { currentUser } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';
import { getCurrentUserIdServer } from '@/lib/supabase-server';

export default async function ServerComponent() {
  const user = await currentUser();
  const supabase = await createClient();
  const uuid = await getCurrentUserIdServer();
  
  if (!uuid) {
    return <div>Not authenticated</div>;
  }
  
  // Supabase 쿼리
  const { data } = await supabase
    .from('your_table')
    .select('*')
    .eq('user_id', uuid);
    
  return <div>{/* ... */}</div>;
}
```

## 문제 해결

### 406 Not Acceptable 에러
- Supabase Third Party Auth가 제대로 설정되지 않음
- Clerk domain이 올바르게 등록되었는지 확인

### 이메일 중복 에러
- users 테이블의 email unique constraint 확인
- ensureUserExists 함수가 이메일 중복을 처리하도록 구현됨

### UUID vs Text 타입 에러
- 모든 user_id 컬럼이 TEXT 타입인지 확인
- 마이그레이션이 올바르게 적용되었는지 확인

## Production 환경 설정 가이드

### 1. Clerk Production 인스턴스 설정

#### Development vs Production 차이점
- **Development (pk_your-stripe-publishable-key)**: Clerk가 제공하는 공유 OAuth credentials 사용
- **Production (pk_your-stripe-publishable-key)**: 커스텀 OAuth credentials 필수

#### Production 키 발급
1. [Clerk Dashboard](https://dashboard.clerk.com)에서 Production 인스턴스 선택
2. **API Keys**에서 Production 키 복사
3. Vercel 환경변수에 설정

### 2. Google OAuth Production 설정

#### Google Cloud Console
1. OAuth 2.0 클라이언트 ID 생성
2. 승인된 JavaScript 원본 추가:
   - `https://yourdomain.kr`
   - `https://clerk.yourdomain.kr`
3. 승인된 리디렉션 URI:
   - `https://clerk.yourdomain.kr/v1/oauth_callback`

#### Clerk Dashboard
1. Production 인스턴스 → **SSO Connections**
2. **Google** → **Use custom credentials**
3. Google Cloud Console에서 복사한 Client ID/Secret 입력

### 3. DNS 설정 (커스텀 도메인 사용 시)

도메인 제공업체에서 CNAME 레코드 추가:
```
clerk.yourdomain.kr → clerk.accounts.dev
accounts.yourdomain.kr → accounts.clerk.accounts.dev
```

## 보안 고려사항

1. **RLS 정책**: 모든 테이블에 Row Level Security 활성화
2. **JWT 검증**: Supabase가 자동으로 Clerk JWT 검증
3. **승인 시스템**: is_approved 필드로 추가 보안 계층 구현
4. **환경 분리**: Development와 Production 환경 완전 분리
5. **OAuth 보안**: Production에서는 반드시 커스텀 credentials 사용