# 📋 페이지 접근 권한 관리 가이드

## 1. 개요

아이보틀 프로젝트의 페이지 접근 권한을 정의하고 관리하는 문서입니다.
Clerk 인증을 사용하여 사용자 인증 및 권한 관리를 수행합니다.

## 2. 페이지 접근 권한 체계

### 2.1 공개 페이지 (Public Pages)
로그인 없이 누구나 접근 가능한 페이지:

| 페이지 | 경로 | 설명 |
|--------|------|------|
| 홈/랜딩 | `/` | 메인 랜딩 페이지 |
| 소개 | `/about` | 서비스 소개 |
| 컨택트 | `/contact` | 문의하기 |
| 개인정보 처리방침 | `/privacy` | 개인정보 처리방침 |
| 이용약관 | `/terms` | 서비스 이용약관 |
| 안과 만화 | `/eye-comics` | 교육용 만화 콘텐츠 |
| 환자 안내자료 | `/patient-info` | 환자용 교육 자료 |
| 가격 | `/pricing` | 요금제 안내 |
| 로그인 | `/sign-in` | Clerk 로그인 페이지 |
| 회원가입 | `/sign-up` | Clerk 회원가입 페이지 |

### 2.2 인증 필요 페이지 (Protected Pages)
로그인한 사용자만 접근 가능한 페이지:

| 페이지 | 경로 | 설명 | 보호 방식 |
|--------|------|------|-----------|
| 근시케어 차트 | `/myocare/*` | 근시 진행 관리 | ProtectedLink |
| 검진결과 작성 | `/exam-results/*` | 검진 결과 입력/관리 | ProtectedLink |
| AI 챗봇 | `/chatbot` | AI 진료보조 챗봇 | ProtectedLink |
| 병원 설정 | `/settings/hospital` | 병원 정보 설정 | 미들웨어 보호 |
| 계정 설정 | `/account/*` | 사용자 계정 관리 | 미들웨어 보호 |

### 2.3 관리자 전용 페이지 (Admin Pages)
관리자 권한을 가진 사용자만 접근 가능:

| 페이지 | 경로 | 설명 | 권한 확인 방법 |
|--------|------|------|---------------|
| 챗봇 관리 | `/chatbot/admin` | 프롬프트 편집, API 설정 | useAdmin 훅 + privateMetadata.role === 'admin' |
| 만화 관리 | `/cartoons/admin` | 안과 만화 업로드 및 관리 | useAdmin 훅 + privateMetadata.role === 'admin' |
| 환자 가이드 관리 | `/patient-guides/admin` | 환자 안내자료 관리 | useAdmin 훅 + privateMetadata.role === 'admin' |
| 사용량 추적 | `/admin/usage` | 전체 사용량 통계 | useAdmin 훅 + privateMetadata.role === 'admin' |
| 사용자 관리 | `/admin/users` | 사용자 권한 관리 | useAdmin 훅 + privateMetadata.role === 'admin' |

## 3. 권한 구현 방법

### 3.1 ProtectedLink 컴포넌트
```typescript
// 사용 예시
import { ProtectedLink } from '@/components/common/protected-link';

<ProtectedLink href="/myocare/dashboard">
  근시케어 차트 열기
</ProtectedLink>
```

**동작 방식:**
- 로그인하지 않은 사용자가 클릭 시 자동으로 로그인 페이지로 리다이렉트
- 로그인 후 원래 목적지로 자동 이동

### 3.2 useAdmin 훅 사용
```typescript
// 사용 예시
import { useAdmin } from '@/hooks/use-admin';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const { isAdmin, isLoaded } = useAdmin();
  const router = useRouter();
  
  useEffect(() => {
    if (isLoaded && !isAdmin) {
      router.push('/');
    }
  }, [isLoaded, isAdmin]);
  
  if (!isLoaded) return <LoadingSpinner />;
  if (!isAdmin) return null;
  
  return <AdminDashboard />;
}
```

**동작 방식:**
- API 호출로 privateMetadata.role 확인
- 'admin' 역할이 없으면 홈페이지로 리다이렉트
- 서버 사이드에서만 접근 가능한 privateMetadata 사용으로 보안 강화

### 3.3 미들웨어 보호
```typescript
// middleware.ts에서 자동 처리
const protectedRoutes = [
  '/settings/*',
  '/account/*',
  '/admin/*'
];
```

## 4. 권한 설정 방법

### 4.1 관리자 권한 부여
1. Clerk Dashboard 접속
2. Users 메뉴 선택
3. 해당 사용자 선택
4. **Private metadata** 편집 (⚠️ 중요: Public이 아닌 Private!)
5. 다음 JSON 추가:
```json
{
  "role": "admin"
}
```

### 4.2 권한 확인 코드
```typescript
// 권한 확인 (useAdmin 훅 사용 - 권장)
import { useAdmin } from '@/hooks/use-admin';

const { isAdmin, isLoaded } = useAdmin();

// API 라우트에서 직접 확인
import { clerkClient, auth } from '@clerk/nextjs/server';

const { userId } = await auth();
const user = await clerkClient.users.getUser(userId);
const isAdmin = user.privateMetadata?.role === 'admin';
```

## 5. 보안 고려사항

### 5.1 권한 검증 원칙
- **서버 사이드 검증 우선**: 클라이언트 검증은 UX용, 실제 보안은 서버에서
- **최소 권한 원칙**: 필요한 최소한의 권한만 부여
- **권한 캐싱 금지**: 항상 최신 권한 정보 확인

### 5.2 민감한 작업 보호
다음 작업은 반드시 관리자 권한 필요:
- AI API 키 변경
- 프롬프트 템플릿 수정
- 사용자 권한 변경
- 시스템 설정 변경

## 6. 트러블슈팅

### 문제: 로그인했는데도 접근이 안 됨
**해결:**
1. 브라우저 캐시 삭제
2. 로그아웃 후 재로그인
3. Clerk Dashboard에서 사용자 상태 확인

### 문제: 관리자 권한이 적용되지 않음
**해결:**
1. **Private metadata** 형식 확인 (정확히 `{"role": "admin"}`)
   - ⚠️ 주의: Public이 아닌 Private metadata에 설정
2. 세션 토큰 새로고침 (재로그인)
3. 브라우저 개발자 도구 콘솔에서 확인:
   - `🔐 useAdmin Hook - API 응답:` 로그 확인
   - isAdmin이 true인지 확인
4. `/api/check-admin` API 엔드포인트 정상 동작 확인

## 7. 참고 자료

- [Clerk 공식 문서 - Role Based Access Control](https://clerk.com/docs/guides/basic-rbac)
- [Next.js Middleware 문서](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- 프로젝트 내부 문서: `/docs/admin.md`

---

*최종 업데이트: 2025-01-11*
*작성자: AI 진료보조 개발팀*