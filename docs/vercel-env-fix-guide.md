# Vercel 환경변수 긴급 수정 가이드

## 🚨 현재 상황
- **문제**: Vercel에 설정된 `NEXT_PUBLIC_SUPABASE_URL`이 잘못된 값을 가지고 있음
- **잘못된 값**: `https://iuacabgctbotwykvykqb.supabase.co`
- **올바른 값**: `https://qcwczjxopjlbaeufcatn.supabase.co`

## 📝 즉시 실행할 단계

### 1단계: Vercel 환경변수 수정
1. [Vercel 대시보드](https://vercel.com/dashboard) 접속
2. **eyebottle** 프로젝트 선택
3. **Settings** 탭 클릭
4. 왼쪽 메뉴에서 **Environment Variables** 클릭

### 2단계: NEXT_PUBLIC_SUPABASE_URL 수정
1. 환경변수 목록에서 `NEXT_PUBLIC_SUPABASE_URL` 찾기
2. 오른쪽의 **⋮** 메뉴 클릭 → **Edit** 선택
3. Value 필드를 다음으로 변경:
   ```
   https://qcwczjxopjlbaeufcatn.supabase.co
   ```
4. **Save** 버튼 클릭

### 3단계: 다른 환경변수도 확인
다음 환경변수들이 올바르게 설정되어 있는지 확인:
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase 대시보드에서 확인
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk 대시보드에서 확인
- `CLERK_SECRET_KEY`: Clerk 대시보드에서 확인
- `RESEND_API_KEY`: `re_5NrZ7dZ2_Nf8zgtycC533HGuyiPJmM1TP`

### 4단계: 캐시 없는 재배포
1. **Deployments** 탭으로 이동
2. 최신 배포의 **⋮** 메뉴 클릭
3. **"Redeploy"** 선택
4. ⚠️ **"Use existing Build Cache" 체크 해제** (매우 중요!)
5. **"Redeploy"** 버튼 클릭

### 5단계: 빌드 로그 확인
새로운 배포의 빌드 로그에서 다음 내용 확인:
```
📌 Supabase Configuration:
NEXT_PUBLIC_SUPABASE_URL: https://qcwczjxopjlbaeufcatn.supabase.co
✅ Correct Supabase URL is being used
```

### 6단계: 배포 완료 후 확인
1. https://www.eyebottle.kr 접속
2. F12로 개발자 도구 열기
3. Console에서 다음 확인:
   ```
   🔍 Runtime Environment Check
   NEXT_PUBLIC_SUPABASE_URL: https://qcwczjxopjlbaeufcatn.supabase.co
   ✅ Correct Supabase URL is being used in runtime
   ```

## ⚠️ 주의사항
- 환경변수 수정 후 반드시 캐시 없는 재배포를 해야 함
- `NEXT_PUBLIC_` 환경변수는 빌드 시점에 번들에 포함되므로, 변경 후 재빌드 필수

## 🔗 참고 링크
- [Supabase 프로젝트 설정](https://supabase.com/dashboard/project/qcwczjxopjlbaeufcatn/settings/general)
- [Vercel 환경변수 문서](https://vercel.com/docs/environment-variables)