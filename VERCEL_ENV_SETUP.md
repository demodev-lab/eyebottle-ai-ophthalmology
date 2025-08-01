# Vercel 환경변수 설정 가이드

Eyebottle 프로젝트를 Vercel에 배포할 때 필요한 환경변수 설정 가이드입니다.

## 필수 환경변수

### 1. Supabase 설정
```
NEXT_PUBLIC_SUPABASE_URL=https://qcwczjxopjlbaeufcatn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Clerk 설정 (프로덕션 키로 변경 필요)
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key... (현재 pk_your-stripe-publishable-key 사용 중)
CLERK_SECRET_KEY=sk_your-stripe-secret-key... (현재 sk_your-stripe-secret-key 사용 중)
```

⚠️ **중요**: 현재 개발 키(test)를 사용 중입니다. 프로덕션 배포 시 반드시 프로덕션 키(live)로 변경해야 합니다.

### 3. Resend (이메일 서비스)
```
RESEND_API_KEY=re_5NrZ7dZ2_...
```

## Vercel에서 환경변수 설정하기

1. Vercel 대시보드로 이동: https://vercel.com/dashboard
2. 프로젝트 선택
3. Settings → Environment Variables 탭으로 이동
4. 각 환경변수 추가:
   - Key: 환경변수 이름
   - Value: 환경변수 값
   - Environment: Production, Preview, Development 모두 선택

## 환경변수 타입별 설정

### Public 환경변수 (NEXT_PUBLIC_*)
- 클라이언트 사이드에서 접근 가능
- 빌드 시점에 번들에 포함됨
- 브라우저에서 노출되므로 민감한 정보 포함 금지

### Server-only 환경변수
- 서버 사이드에서만 접근 가능
- 클라이언트에 노출되지 않음
- API 키, 시크릿 키 등 민감한 정보 저장

## 배포 후 확인사항

1. 환경변수가 제대로 적용되었는지 확인
2. Clerk 개발 키 경고가 사라졌는지 확인
3. Supabase 연결이 정상적으로 작동하는지 확인

## 문제 해결

### "Clerk has been loaded with development keys" 경고
- Clerk 대시보드에서 프로덕션 키 발급
- Vercel 환경변수에서 CLERK 관련 키 업데이트
- 재배포

### Supabase 연결 오류
- NEXT_PUBLIC_SUPABASE_URL이 올바른지 확인
- NEXT_PUBLIC_SUPABASE_ANON_KEY가 올바른지 확인
- Supabase 대시보드에서 Third Party Auth 설정 확인