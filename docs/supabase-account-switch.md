# Supabase 계정 전환 가이드

## 개요
이 문서는 현재 개인 계정으로 연동된 Supabase를 대표님 계정으로 전환하는 방법을 안내합니다.

## 전환 단계

### 1. 현재 설정 백업
현재 `.env.local` 파일의 설정을 안전한 곳에 백업해두세요:
```
NEXT_PUBLIC_SUPABASE_URL=현재_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=현재_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=현재_SERVICE_ROLE_KEY
```

### 2. 대표님 Supabase 프로젝트 정보 확인
대표님의 Supabase 대시보드에서 다음 정보를 확인합니다:
1. [Supabase Dashboard](https://app.supabase.com) 접속
2. 프로젝트 선택
3. Settings > API 메뉴에서:
   - Project URL
   - anon public key
   - service_role key (secret)

### 3. 환경 변수 업데이트
`.env.local` 파일을 열어 Supabase 관련 변수를 업데이트합니다:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=대표님_프로젝트_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=대표님_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=대표님_SERVICE_ROLE_KEY
```

### 4. 데이터베이스 마이그레이션
대표님의 Supabase 프로젝트에 필요한 테이블이 없다면 마이그레이션이 필요합니다.

#### 자동 마이그레이션 (권장)
1. Supabase CLI 설치:
```bash
npm install -g supabase
```

2. 프로젝트 연결:
```bash
supabase login
supabase link --project-ref 대표님_프로젝트_ID
```

3. 마이그레이션 실행:
```bash
supabase db push
```

#### 수동 마이그레이션
`/docs/DB-project/` 폴더의 SQL 파일들을 순서대로 실행:
1. Supabase Dashboard > SQL Editor
2. 각 SQL 파일의 내용을 복사하여 실행

### 5. 애플리케이션 재시작
```bash
npm run dev
```

### 6. 확인사항
- [ ] 로그인이 정상적으로 작동하는지 확인
- [ ] 기존 데이터가 표시되는지 확인 (있는 경우)
- [ ] 새 데이터 생성이 가능한지 확인
- [ ] 콘솔에 에러가 없는지 확인

## 주의사항

1. **API 키 보안**:
   - `.env.local` 파일은 절대 Git에 커밋하지 마세요
   - Service Role Key는 특히 중요하므로 안전하게 관리하세요

2. **데이터 백업**:
   - 기존 데이터가 있다면 전환 전 반드시 백업하세요
   - Supabase Dashboard > Settings > Backups에서 백업 가능

3. **권한 설정**:
   - RLS (Row Level Security) 정책이 올바르게 설정되었는지 확인
   - 대표님 계정의 user_id로 데이터 접근이 가능한지 확인

## 문제 해결

### 인증 오류 발생 시
1. Clerk와 Supabase 간 사용자 동기화 확인
2. `supabase_auth_provider.tsx`의 로그 확인
3. Supabase Dashboard에서 users 테이블 확인

### 데이터 접근 오류 발생 시
1. RLS 정책 확인
2. 테이블 권한 설정 확인
3. Service Role Key가 올바른지 확인

## 롤백 방법
문제 발생 시 백업한 환경 변수로 원복:
1. `.env.local` 파일을 백업한 값으로 복원
2. 애플리케이션 재시작

## 추가 리소스
- [Supabase 공식 문서](https://supabase.com/docs)
- [환경 변수 관리 가이드](https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables)
