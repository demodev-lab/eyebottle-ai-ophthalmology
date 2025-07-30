# Vercel 배포 가이드

## 🚨 중요: Supabase URL 문제 해결

### 문제 상황
프로덕션 환경에서 잘못된 Supabase URL이 사용되는 경우가 있습니다. 이는 Next.js의 `NEXT_PUBLIC_` 환경변수가 빌드 시점에 번들에 포함되기 때문입니다.

### 해결 방법

#### 1. 환경변수 확인
Vercel 대시보드에서 환경변수를 확인합니다:

1. Vercel 대시보드 접속
2. 프로젝트 선택
3. Settings → Environment Variables
4. 다음 환경변수가 올바르게 설정되어 있는지 확인:
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://qcwczjxopjlbaeufcatn.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: (올바른 키)
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: (프로덕션 키)
   - `CLERK_SECRET_KEY`: (프로덕션 키)
   - `RESEND_API_KEY`: (API 키)

#### 2. 캐시 없는 재배포

**방법 1: Vercel 대시보드 사용**
1. Deployments 탭으로 이동
2. 최신 배포의 ⋮ 메뉴 클릭
3. "Redeploy" 선택
4. **"Use existing Build Cache" 체크 해제** ⚠️ 중요!
5. "Redeploy" 버튼 클릭

**방법 2: Vercel CLI 사용**
```bash
# Vercel CLI 설치 (이미 설치되어 있다면 생략)
npm install -g vercel

# 캐시 없이 강제 배포
vercel --force

# 또는 프로덕션 배포
vercel --prod --force
```

**방법 3: Git Push로 트리거**
```bash
# 빈 커밋으로 재배포 트리거
git commit --allow-empty -m "Force rebuild without cache"
git push
```

#### 3. 빌드 로그 확인
빌드 시 환경변수가 올바르게 설정되었는지 확인:

1. Vercel 대시보드 → Deployments
2. 배포 항목 클릭
3. "Building" 또는 "Build Logs" 확인
4. 다음과 같은 로그 확인:
   ```
   === Build Environment Check ===
   NEXT_PUBLIC_SUPABASE_URL: https://qcwczjxopjlbaeufcatn.supabase.co
   ✅ Correct Supabase URL is being used
   ```

#### 4. 런타임 검증
배포 후 브라우저 개발자 콘솔에서 확인:

1. 배포된 사이트 접속
2. F12로 개발자 도구 열기
3. Console 탭에서 다음 로그 확인:
   ```
   🔍 Runtime Environment Check
   NEXT_PUBLIC_SUPABASE_URL: https://qcwczjxopjlbaeufcatn.supabase.co
   ✅ Correct Supabase URL is being used in runtime
   ```

### 문제가 지속될 경우

1. **Vercel 캐시 완전 삭제**
   - Settings → Advanced → Delete Project Data
   - "Clear Build Cache" 실행

2. **환경변수 재설정**
   - 모든 환경변수 삭제 후 다시 추가
   - 각 변수 추가 후 "Save" 확인

3. **빌드 설정 확인**
   - Build & Development Settings
   - Build Command: `npm run build` 또는 비어있음
   - Output Directory: `.next` 또는 비어있음

### 예방 조치

1. **환경변수 변경 시**
   - 항상 캐시 없는 재배포 수행
   - 빌드 로그에서 변경사항 확인

2. **정기적인 확인**
   - 배포 후 런타임 환경변수 로그 확인
   - /test-connection 페이지로 DB 연결 테스트

3. **문서화**
   - 환경변수 변경사항 기록
   - 배포 이슈 및 해결방법 기록

## 📋 체크리스트

배포 전 확인사항:
- [ ] 모든 환경변수가 Vercel에 설정되어 있는가?
- [ ] 프로덕션용 API 키를 사용하고 있는가?
- [ ] 로컬에서 빌드가 성공하는가? (`npm run build`)
- [ ] TypeScript 에러가 없는가? (`npm run lint`)

배포 후 확인사항:
- [ ] 빌드 로그에 올바른 환경변수가 표시되는가?
- [ ] 브라우저 콘솔에 환경변수 에러가 없는가?
- [ ] 로그인이 정상적으로 작동하는가?
- [ ] DB 연결이 정상적으로 작동하는가?

## 🔗 유용한 링크

- [Vercel 환경변수 문서](https://vercel.com/docs/environment-variables)
- [Next.js 환경변수 문서](https://nextjs.org/docs/basic-features/environment-variables)
- [Supabase 프로젝트 설정](https://supabase.com/dashboard/project/qcwczjxopjlbaeufcatn/settings/general)