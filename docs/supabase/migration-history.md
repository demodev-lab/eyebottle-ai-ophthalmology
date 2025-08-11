# 📋 Supabase 마이그레이션 히스토리

## 2025년 마이그레이션 기록

### 2025-07-30: LocalStorage → Supabase 초기 마이그레이션
- **목적**: 클라우드 기반 데이터 저장소로 전환
- **범위**: MyoCare 환자 데이터, 검사 기록
- **상태**: ✅ 완료

#### 생성된 테이블
- `user_profiles` - 사용자 프로필 (Clerk 연동)
- `patients` - 환자 정보
- `myopia_records` - 근시 검사 기록
- `myopia_treatments` - 치료 방법
- `exam_results` - 검진 결과

### 2025-07-27: user_id 타입 변경
- **문제**: UUID vs TEXT 타입 불일치
- **해결**: 모든 user_id 컬럼을 TEXT로 통일
- **영향 테이블**: patients, myopia_records, exam_results

### 2025-08-06: 치료방법 테이블 FK 수정
- **문제**: `myopia_treatments.myopia_record_id` → `exam_id` 컬럼명 불일치
- **해결**: 코드에서 올바른 컬럼명 사용하도록 수정
- **파일**: `/src/lib/supabase-storage.ts`

---

## 마이그레이션 체크리스트

### Phase 1: 스키마 마이그레이션 ✅
- [x] 기본 테이블 생성
- [x] RLS 정책 설정
- [x] 인덱스 생성
- [x] FK 관계 설정

### Phase 2: 데이터 마이그레이션 🔄
- [x] 사용자 프로필
- [x] 환자 정보
- [x] 근시 검사 기록
- [ ] 검진 결과 (진행 중)
- [ ] 병원 정보

### Phase 3: 기능 마이그레이션 📋
- [x] 환자 CRUD
- [x] 검사 기록 관리
- [x] 대시보드 통계
- [ ] 이메일 알림
- [ ] 파일 업로드

---

## 미적용 마이그레이션

### 대기 중
1. **검진결과 클라우드 저장**
   - 현재: LocalStorage
   - 계획: exam_results 테이블 활용
   - 예상 일정: 2025 Q3

2. **병원 정보 중앙 관리**
   - 현재: user_profiles 일부
   - 계획: hospitals 테이블 생성
   - 예상 일정: 2025 Q3

3. **파일 스토리지**
   - 현재: Base64 인라인
   - 계획: Supabase Storage 활용
   - 예상 일정: 2025 Q4

---

## 롤백 절차

### 긴급 롤백이 필요한 경우
```bash
# 1. 특정 마이그레이션으로 롤백
supabase db reset --to-migration [migration_id]

# 2. LocalStorage 폴백 활성화
# .env.local
NEXT_PUBLIC_USE_LOCAL_STORAGE=true

# 3. 데이터 백업에서 복원
psql $DATABASE_URL < backup.sql
```

---

## 마이그레이션 명령어

### 새 마이그레이션 생성
```bash
supabase migration new [description]
# 예: supabase migration new add_hospitals_table
```

### 마이그레이션 상태 확인
```bash
supabase migration list
```

### 로컬 테스트
```bash
supabase db reset  # 주의: 모든 데이터 삭제
supabase db push   # 마이그레이션 적용
```

### 프로덕션 적용
```bash
supabase db push --db-url $PROD_DATABASE_URL
```

---

## 주의사항

⚠️ **프로덕션 마이그레이션 전 필수 확인**
1. 백업 생성 완료
2. 다운타임 공지
3. 롤백 계획 수립
4. 로컬/스테이징 테스트 완료

⚠️ **데이터 무결성**
- FK 제약 조건 확인
- NULL 허용 여부 검토
- 기본값 설정 확인
- 유니크 제약 검증