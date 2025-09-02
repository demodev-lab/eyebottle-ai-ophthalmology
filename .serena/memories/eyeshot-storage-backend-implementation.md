# EyeShot Storage & Backend Implementation 완료

## 구현 완료 (2025-08-31)

### 데이터 타입 (`/src/types/eyeshot.ts`)
- DrugType: 9개 약물 종류 정의
- DiseaseType: 6개 질환 종류 정의
- Patient, InjectionRecord 인터페이스
- InsuranceRule, InsuranceValidation 타입
- UserSettings, DashboardSettings 설정 타입
- 헬퍼 타입 (Create*, Update*, PageInfo 등)

### Base Storage (`/src/lib/eyeshot/storage/base-storage.ts`)
- LocalStorage 추상화 레이어
- CRUD 기본 기능 (create, read, update, delete)
- 페이지네이션, 정렬, 필터링 지원
- 캐싱 메커니즘
- UUID 생성, 타임스탬프 관리
- StorageManager 싱글톤 (전체 스토리지 관리)
- Supabase 마이그레이션 대비 인터페이스 설계

### Patient Storage (`/src/lib/eyeshot/storage/patient-storage.ts`)
- 환자 CRUD 작업
- 사용자별 데이터 격리
- 검색 및 필터링 (성별, 나이, 보호환자)
- 페이지네이션 지원
- 환자 통계 계산
- CSV/JSON 내보내기/가져오기
- 샘플 데이터 생성 기능

### Injection Storage (`/src/lib/eyeshot/storage/injection-storage.ts`)
- 주사 기록 CRUD 작업
- **자동 회차 계산** (같은 눈, 같은 약물 기준)
- **주사 간격 자동 계산** (일 단위)
- 다중 필터링 (기간, 보험, 약물, 질환, 눈)
- 회차 재계산 (삭제 시)
- 다음 주사 예상일 계산
- 통계 계산 (눈별, 약물별, 질환별, 보험별)
- 샘플 데이터 생성

### Insurance Validator (`/src/lib/eyeshot/validators/insurance-validator.ts`)
- **2025년 보험 급여 기준 구현**
- 질환-약물별 상세 규칙 정의
  - AMD: 아일리아, 루센티스, 바비스모 (급여/특례)
  - DME: 아일리아, 바비스모, 오저덱스 (급여/특례)
  - BRVO: 아일리아, 루센티스, 오저덱스 (급여)
  - CRVO: 모두 비급여
  - mCNV: 아일리아 (급여)
- 조건 검증:
  - CMT 최소값 체크
  - 시력 범위 체크
  - 횟수 제한 체크 (단안/양안)
  - 주사 간격 체크 (OZURDEX 90일)
- 비용 계산 (급여/특례/비급여/보호환자)
- 잔여 횟수 계산

## 주요 기능
1. **LocalStorage 기반** - 브라우저 저장소 사용
2. **사용자 격리** - Clerk userId로 데이터 분리
3. **자동 계산** - 회차, 간격, 비용 자동 계산
4. **보험 검증** - 실시간 급여 가능 여부 판단
5. **Supabase 대비** - 추후 마이그레이션 고려한 설계

## 디렉토리 구조
```
src/
├── types/
│   └── eyeshot.ts              # 데이터 타입 정의
└── lib/
    └── eyeshot/
        ├── storage/
        │   ├── base-storage.ts     # 기본 스토리지
        │   ├── patient-storage.ts  # 환자 스토리지
        │   └── injection-storage.ts # 주사 스토리지
        └── validators/
            └── insurance-validator.ts # 보험 검증

## 다음 단계
- UI 컴포넌트와 스토리지 연동
- 실제 데이터 테스트
- 에러 처리 강화
- Supabase 마이그레이션 준비