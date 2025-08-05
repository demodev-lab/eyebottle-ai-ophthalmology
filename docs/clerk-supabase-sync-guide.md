# Clerk-Supabase 사용자 동기화 구현 가이드

## 📋 개요
Clerk로 회원가입한 사용자를 자동으로 Supabase 데이터베이스에 동기화하는 방법을 설명합니다.

## 🔧 구현 순서

### 1단계: 환경 변수 준비
**위치**: 프로젝트의 `.env.local` 파일

```env
# 기존 환경 변수에 추가
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxx  # Clerk 대시보드에서 생성 후 복사
```

### 2단계: Webhook 엔드포인트 코드 작성
**위치**: 프로젝트 내 `/src/app/api/clerk-webhook/route.ts`

```typescript
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { WebhookEvent } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(req: Request) {
  console.log('[Clerk Webhook] Received webhook request');
  
  try {
    // Get the headers
    const headerPayload = await headers();
    const svixId = headerPayload.get('svix-id');
    const svixTimestamp = headerPayload.get('svix-timestamp');
    const svixSignature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Clerk Webhook] Missing svix headers');
      return new Response('Error occurred -- no svix headers', {
        status: 400,
      });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Get the webhook secret from environment variables
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Clerk Webhook] CLERK_WEBHOOK_SECRET not set');
      return new Response('Error occurred -- webhook secret not configured', {
        status: 500,
      });
    }

    // Create a new Svix instance with your secret
    const wh = new Webhook(webhookSecret);

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
      evt = wh.verify(body, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as WebhookEvent;
    } catch (err) {
      console.error('[Clerk Webhook] Verification error:', err);
      return new Response('Error occurred during verification', {
        status: 400,
      });
    }

    // Get event type
    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`[Clerk Webhook] Processing ${eventType} event for user ${id}`);

    // Create Supabase client
    const supabase = await createClient();

    // Handle the webhook events
    switch (eventType) {
      case 'user.created': {
        console.log('[Clerk Webhook] Processing user.created event');
        
        const userData = evt.data;
        
        // Extract user information
        const userEmail = userData.email_addresses?.[0]?.email_address || '';
        const userName = userData.first_name 
          ? `${userData.first_name}${userData.last_name ? ' ' + userData.last_name : ''}`
          : userData.username || '사용자';

        console.log(`[Clerk Webhook] Creating user: ${userName} (${userEmail})`);

        // Insert user into Supabase
        const { data, error } = await supabase
          .from('users')
          .insert({
            clerk_user_id: userData.id,
            email: userEmail,
            user_name: userName,
            is_approved: false, // 기본값은 미승인
            created_at: new Date(userData.created_at).toISOString(),
            updated_at: new Date(userData.updated_at).toISOString(),
          })
          .select()
          .single();

        if (error) {
          console.error('[Clerk Webhook] Error creating user in Supabase:', error);
          // 이미 존재하는 사용자인 경우 업데이트 시도
          if (error.code === '23505') { // unique violation
            console.log('[Clerk Webhook] User already exists, attempting update');
            const { data: updateData, error: updateError } = await supabase
              .from('users')
              .update({
                email: userEmail,
                user_name: userName,
                updated_at: new Date().toISOString(),
              })
              .eq('clerk_user_id', userData.id)
              .select()
              .single();

            if (updateError) {
              console.error('[Clerk Webhook] Error updating existing user:', updateError);
            } else {
              console.log('[Clerk Webhook] Successfully updated existing user');
            }
          }
        } else {
          console.log('[Clerk Webhook] Successfully created user in Supabase:', data.id);
        }
        break;
      }

      case 'user.updated': {
        console.log('[Clerk Webhook] Processing user.updated event');
        
        const userData = evt.data;
        
        // Extract updated user information
        const userEmail = userData.email_addresses?.[0]?.email_address || '';
        const userName = userData.first_name 
          ? `${userData.first_name}${userData.last_name ? ' ' + userData.last_name : ''}`
          : userData.username || '사용자';

        console.log(`[Clerk Webhook] Updating user: ${userName} (${userEmail})`);

        // Update user in Supabase
        const { data, error } = await supabase
          .from('users')
          .update({
            email: userEmail,
            user_name: userName,
            updated_at: new Date(userData.updated_at).toISOString(),
          })
          .eq('clerk_user_id', userData.id)
          .select()
          .single();

        if (error) {
          console.error('[Clerk Webhook] Error updating user in Supabase:', error);
          // 사용자가 없는 경우 생성 시도
          if (error.code === 'PGRST116') { // not found
            console.log('[Clerk Webhook] User not found, attempting to create');
            const { data: createData, error: createError } = await supabase
              .from('users')
              .insert({
                clerk_user_id: userData.id,
                email: userEmail,
                user_name: userName,
                is_approved: false,
                created_at: new Date(userData.created_at).toISOString(),
                updated_at: new Date(userData.updated_at).toISOString(),
              })
              .select()
              .single();

            if (createError) {
              console.error('[Clerk Webhook] Error creating user:', createError);
            } else {
              console.log('[Clerk Webhook] Successfully created user');
            }
          }
        } else {
          console.log('[Clerk Webhook] Successfully updated user in Supabase');
        }
        break;
      }

      case 'user.deleted': {
        console.log('[Clerk Webhook] Processing user.deleted event');
        
        // Soft delete or handle user deletion
        // 실제로는 사용자를 삭제하지 않고 is_active 같은 플래그를 사용하는 것이 좋습니다
        console.log(`[Clerk Webhook] User ${id} deleted event received`);
        // 필요한 경우 여기에 삭제 로직 추가
        break;
      }

      default: {
        console.log(`[Clerk Webhook] Unhandled webhook event type: ${eventType}`);
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error('[Clerk Webhook] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### 3단계: 필요한 패키지 설치
**위치**: 프로젝트 터미널에서 실행

```bash
pnpm install svix
```

### 4단계: Clerk 대시보드 설정
**위치**: [Clerk 대시보드](https://dashboard.clerk.com)

1. **Webhooks 메뉴 접속**
   - 좌측 메뉴에서 "Webhooks" 클릭
   - "Add Endpoint" 버튼 클릭

2. **Webhook 엔드포인트 설정**
   ```
   Endpoint URL: https://eyebottle.kr/api/clerk-webhook
   ```

3. **이벤트 선택**
   다음 이벤트들을 체크:
   - ✅ `user.created`
   - ✅ `user.updated`
   - ✅ `user.deleted` (선택사항)

4. **Webhook 생성 및 시크릿 복사**
   - "Create" 버튼 클릭
   - 생성된 Webhook의 "Signing Secret" 복사
   - 복사한 시크릿을 `.env.local`의 `CLERK_WEBHOOK_SECRET`에 붙여넣기

### 5단계: Supabase 데이터베이스 확인
**위치**: [Supabase 대시보드](https://supabase.com/dashboard)

현재 `users` 테이블 구조 확인:
```sql
-- 이미 존재하는 테이블 구조
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id VARCHAR NOT NULL UNIQUE,
  email VARCHAR UNIQUE,
  user_name VARCHAR NOT NULL,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 6단계: 배포 및 테스트

1. **코드 배포**
   ```bash
   git add .
   git commit -m "feat: Clerk webhook을 통한 사용자 자동 동기화 구현"
   git push
   ```

2. **Vercel 환경 변수 설정**
   - Vercel 대시보드 → Settings → Environment Variables
   - `CLERK_WEBHOOK_SECRET` 추가

3. **테스트 방법**
   - Clerk 대시보드 → Webhooks → 생성한 웹훅 클릭
   - "Testing" 탭에서 `user.created` 이벤트 선택
   - "Send test" 버튼 클릭
   - Supabase 대시보드에서 users 테이블 확인

## 🔍 문제 해결

### Webhook이 작동하지 않을 때
1. Vercel 로그에서 에러 확인
2. Clerk 대시보드의 Webhook 로그 확인
3. 환경 변수가 올바르게 설정되었는지 확인

### 기존 사용자 동기화
기존에 Clerk에만 있고 Supabase에 없는 사용자들을 동기화하려면:

1. Clerk 대시보드에서 모든 사용자 목록 확인
2. 각 사용자에 대해 수동으로 webhook 테스트 전송
3. 또는 일회성 마이그레이션 스크립트 작성 (선택사항)

## ✅ 완료 후 확인사항
- [ ] 새로운 회원가입 시 자동으로 Supabase users 테이블에 추가되는지 확인
- [ ] 사용자 정보 업데이트 시 Supabase에도 반영되는지 확인
- [ ] 에러 로그가 없는지 확인
- [ ] Production 환경에서 정상 작동하는지 확인