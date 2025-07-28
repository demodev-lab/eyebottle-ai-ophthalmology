# Eyebottle AI Ophthalmology - Supabase 마이그레이션 가이드

## 📋 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [아키텍처 변경사항](#아키텍처-변경사항)
3. [구현 내용](#구현-내용)
4. [설정 가이드](#설정-가이드)
5. [마이그레이션 가이드](#마이그레이션-가이드)
6. [API 참조](#api-참조)
7. [트러블슈팅](#트러블슈팅)

## 프로젝트 개요

### 목적
LocalStorage 기반의 데이터 저장 방식을 Supabase 클라우드 데이터베이스로 전환하여:
- 다중 디바이스 지원
- 실시간 데이터 동기화
- 안전한 데이터 백업
- 확장 가능한 아키텍처 구축

### 기술 스택
- **Frontend**: Next.js 15.3.3, React 19, TypeScript 5
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Clerk + Supabase 동기화
- **Styling**: Tailwind CSS 4, Shadcn/ui

## 아키텍처 변경사항

### Before (LocalStorage)
```
┌─────────────┐     ┌──────────────┐
│   Next.js   │────▶│ LocalStorage │
│     App     │     └──────────────┘
└─────────────┘
```

### After (Supabase)
```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Next.js   │────▶│   Clerk     │────▶│   Supabase   │
│     App     │     │    Auth     │     │   Database   │
└─────────────┘     └─────────────┘     └──────────────┘
```

## 구현 내용

### Phase 1: Supabase 연결 설정
- MCP (Model Context Protocol) 토큰 설정
- Supabase 클라이언트 구성 (`@supabase/ssr` 사용)
- 환경 변수 설정

### Phase 2: 데이터베이스 스키마
```sql
-- 주요 테이블
- user_profiles        # 사용자 프로필
- patients            # 환자 정보
- myopia_records      # 근시 검사 기록
- myopia_eye_data     # 눈별 상세 데이터
- myopia_treatments   # 치료 정보
- exam_common         # 검진 공통 정보
- diabetic_retinopathy_exam    # 당뇨망막병증 검진
- hypertension_retinopathy_exam # 고혈압망막병증 검진
- comprehensive_eye_exam        # 눈종합검진
- myopia_threshold_settings     # 임계값 설정
- emr_settings                  # EMR 템플릿 설정
```

### Phase 3: Storage 레이어
**핵심 파일**: `/src/lib/supabase-storage.ts`

주요 함수:
- 환자 관리: `getPatients()`, `savePatient()`, `updatePatient()`, `deletePatient()`
- 검사 기록: `getMyopiaRecords()`, `saveMyopiaRecord()`
- 설정 관리: `getMyopiaThresholdSettings()`, `saveMyopiaThresholdSettings()`
- 검진 결과: `getExamResults()`, `saveExamResult()`, `getRecentExams()`

### Phase 4: 인증 시스템
**Clerk + Supabase 동기화 전략**

1. Clerk에서 인증 처리
2. Supabase에 사용자 정보 동기화
3. RLS (Row Level Security) 정책으로 데이터 보호

**구현 파일**:
- `/src/components/auth/supabase-auth-provider.tsx`
- `/src/app/layout.tsx` (Provider 적용)

### Phase 5: 페이지별 마이그레이션

#### MyoCare 모듈
- ✅ 환자 관리 페이지
- ✅ 검사 기록 페이지
- ✅ 환자 차트 페이지
- ✅ 설정 페이지

#### 검진 결과 모듈
- ✅ 당뇨망막병증 검진
- ✅ 고혈압망막병증 검진
- ✅ 눈종합검진
- ✅ 최근 검진 목록

### Phase 6: 데이터 마이그레이션
**마이그레이션 페이지**: `/migrate`

기능:
- LocalStorage 데이터 자동 감지
- 일괄 마이그레이션
- 진행률 표시
- 선택적 LocalStorage 정리

## 설정 가이드

### 1. 환경 변수 설정
`.env.local` 파일에 추가:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Clerk (기존)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

### 2. Supabase 프로젝트 설정
1. [Supabase Dashboard](https://app.supabase.com)에서 프로젝트 생성
2. SQL Editor에서 스키마 생성 (마이그레이션 파일 참조)
3. Authentication > Policies에서 RLS 정책 확인

### 3. 타입 생성
```bash
npx supabase gen types typescript --project-id your_project_id > src/types/supabase.ts
```

## 마이그레이션 가이드

### 신규 사용자
1. Clerk로 회원가입/로그인
2. 바로 사용 시작 (마이그레이션 불필요)

### 기존 사용자
1. Clerk로 로그인
2. `/migrate` 페이지 접속
3. "마이그레이션 시작" 클릭
4. 완료 후 정상 사용

### 주의사항
- 마이그레이션은 1회만 실행
- 중요 데이터는 별도 백업 권장
- 마이그레이션 중 브라우저 종료 금지

## API 참조

### 환자 관리
```typescript
// 환자 목록 조회
const patients = await getPatients();

// 환자 추가
const newPatient = await savePatient({
  patient_name: "홍길동",
  birth_date: "1990-01-01",
  gender: "M",
  // ...
});

// 환자 정보 수정
const updated = await updatePatient(patientId, {
  phone: "010-1234-5678"
});

// 환자 삭제
await deletePatient(patientId);
```

### 검사 기록 관리
```typescript
// 검사 기록 조회
const records = await getMyopiaRecords(patientId);

// 검사 기록 추가
const newRecord = await saveMyopiaRecord({
  patient_id: patientId,
  exam_date: "2024-01-01",
  od_data: {
    sphere: -3.0,
    cylinder: -0.5,
    // ...
  },
  // ...
});
```

### 설정 관리
```typescript
// 임계값 설정 조회
const settings = await getMyopiaThresholdSettings();

// 임계값 설정 저장
await saveMyopiaThresholdSettings({
  se_yellow_threshold: 0.75,
  se_red_threshold: 1.50,
  // ...
});
```

## 트러블슈팅

### 1. "User not authenticated" 에러
**원인**: Clerk 로그인 없이 Supabase 접근
**해결**: 
- Clerk 로그인 확인
- `useSupabaseAuth` 훅의 `isLoading` 상태 확인

### 2. 데이터가 표시되지 않음
**원인**: RLS 정책 또는 사용자 ID 불일치
**해결**:
- Supabase Dashboard에서 RLS 정책 확인
- `currentUserId` LocalStorage 값 확인

### 3. 마이그레이션 실패
**원인**: 데이터 형식 불일치 또는 네트워크 오류
**해결**:
- 브라우저 콘솔 로그 확인
- 네트워크 연결 상태 확인
- 부분 마이그레이션 시도

### 4. 타입 에러
**원인**: Supabase 스키마 변경 후 타입 미갱신
**해결**:
```bash
npx supabase gen types typescript --project-id your_project_id > src/types/supabase.ts
```

## 개발 팀 체크리스트

### 코드 리뷰 포인트
- [ ] 모든 LocalStorage 참조가 Supabase로 변경되었는지
- [ ] 에러 처리가 적절히 구현되었는지
- [ ] 로딩 상태가 사용자에게 표시되는지
- [ ] 타입 안정성이 보장되는지

### 배포 전 확인사항
- [ ] 환경 변수 설정 완료
- [ ] Supabase RLS 정책 활성화
- [ ] 마이그레이션 페이지 테스트
- [ ] 성능 테스트 완료

### 모니터링
- [ ] Supabase Dashboard에서 API 사용량 확인
- [ ] 에러 로그 모니터링
- [ ] 사용자 피드백 수집

## 향후 개선사항

1. **실시간 동기화**: Supabase Realtime 기능 활용
2. **오프라인 지원**: 로컬 캐싱 전략 구현
3. **파일 업로드**: Supabase Storage 활용 (로고, 검사 이미지 등)
4. **백업 자동화**: 정기 백업 스케줄 설정
5. **성능 최적화**: 쿼리 최적화, 인덱싱

## 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js App Router 가이드](https://nextjs.org/docs/app)
- [Clerk + Supabase 통합](https://clerk.com/docs/integrations/databases/supabase)
- [프로젝트 GitHub 저장소](https://github.com/your-repo/eyebottle-ai-ophthalmology)

---

작성일: 2025-01-27
작성자: Claude AI Assistant
버전: 1.0.0