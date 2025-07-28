# 빌드 오류 및 타입 오류 해결 기록

작성일: 2025년 1월 27일

## 개요

LocalStorage에서 Supabase로의 데이터베이스 마이그레이션 과정에서 발생한 빌드 오류와 타입 오류를 해결한 내용을 정리합니다.

## 1. 409 Conflict 오류 해결

### 문제 상황
- **발생 위치**: `/src/app/myocare/settings/page.tsx`
- **오류 메시지**: `409 Conflict`
- **원인**: `myopia_threshold_settings` 테이블의 `user_id` unique constraint로 인한 충돌

### 해결 방법
`/src/lib/supabase-storage.ts`의 `saveMyopiaThresholdSettings` 함수에서 upsert 작업에 `onConflict` 옵션 추가:

```typescript
const { data, error } = await supabase
  .from('myopia_threshold_settings')
  .upsert({
    user_id: userId,
    ...settings,
  }, { 
    onConflict: 'user_id'  // 이 옵션 추가
  })
  .select()
  .single();
```

## 2. 400 Bad Request - Numeric Field Overflow 오류

### 문제 상황
- **발생 위치**: `/src/app/myocare/settings/page.tsx`
- **오류 메시지**: `numeric field overflow`
- **원인**: PostgreSQL의 `NUMERIC(4,2)` 필드 제약 (최대값 99.99)

### 해결 방법
입력값을 0-99.99로 제한하는 검증 로직 추가:

```typescript
const updateThreshold = (
  type: 'se' | 'al',
  level: 'yellow' | 'red',
  value: string
) => {
  const numValue = parseFloat(value);
  if (isNaN(numValue) || !thresholdSettings) return;
  
  // DB 필드가 NUMERIC(4,2)로 제한되어 있으므로 최대값 99.99로 제한
  const clampedValue = Math.min(Math.max(numValue, 0), 99.99);
  
  const updatedSettings = {
    ...thresholdSettings,
    [`${type}_${level}_threshold`]: clampedValue,
  };
  
  setThresholdSettings(updatedSettings);
};
```

## 3. TypeScript 타입 오류

### 3.1 Patient 타입 필드명 변경
**파일들**: 
- `/src/app/myocare/patients/[id]/chart/page.tsx`
- `/src/app/myocare/patients/[id]/visits/new/page.tsx`
- `/src/app/myocare/patients/page.tsx`

**변경 내용**:
```typescript
// 변경 전
patient.name

// 변경 후
patient.patient_name
```

### 3.2 EMR Settings 테이블명 변경
**파일**: `/src/app/myocare/patients/[id]/chart/page.tsx`

**변경 내용**:
```typescript
// 변경 전
const [emrSettings, setEmrSettings] = useState<Tables<'emr_settings'> | null>(null);

// 변경 후
const [emrSettings, setEmrSettings] = useState<Tables<'emr_template_settings'> | null>(null);
```

## 4. ESLint 오류 - 사용하지 않는 변수

### 해결 방법
사용하지 않는 변수명 앞에 언더스코어(_) 추가:

**파일들**:
- `/src/app/myocare/settings/page.tsx`: `thresholdSettings` → `_thresholdSettings`
- `/src/app/myocare/patients/[id]/chart/page.tsx`: `emrSettings` → `_emrSettings`

### 사용하지 않는 import 제거
**파일**: `/src/app/exam-results/page.tsx`

```typescript
// import { RecentExamsList } from '@/components/exam-results/recent-exams/recent-exams-list';
```

## 5. React Hook 의존성 경고

### 5.1 useCallback 추가
**파일**: `/src/components/auth/supabase-auth-provider.tsx`

```typescript
const syncUser = useCallback(async () => {
  if (!clerkUserId || !clerkUser?.primaryEmailAddress?.emailAddress) {
    return;
  }
  
  // ... 함수 내용 ...
}, [clerkUserId, clerkUser, supabase]);  // 의존성 배열 추가
```

### 5.2 의존성 배열 수정
**파일**: `/src/app/myocare/patients/[id]/examinations/page.tsx`

```typescript
useEffect(() => {
  if (patient) {
    loadExaminations();
  }
}, [patient, loadExaminations]);  // loadExaminations 추가
```

## 6. Import 오류

### 6.1 컴포넌트 이름 변경
**파일**: `/src/app/exam-results/page.tsx`

```typescript
// 변경 전
import { RecentExamsList } from '@/components/exam-results/recent-exams/recent-exams-list';

// 변경 후
import { RecentExamsListSupabase } from '@/components/exam-results/recent-exams/recent-exams-list-supabase';
```

### 6.2 함수 시그니처 수정
**파일**: `/src/app/api/migrate-data/route.ts`

```typescript
// 변경 전 (잘못된 사용)
const supabase = await createClient(cookieStore);

// 변경 후 (올바른 사용)
const supabase = await createClient();
```

## 7. 남은 경고사항

빌드는 성공적으로 완료되었지만, 다음의 경고들이 남아있습니다:

1. **any 타입 사용 경고**:
   - `/src/lib/calculations.ts`
   - `/src/lib/supabase-storage.ts`
   - `/src/app/myocare/patients/[id]/examinations/page.tsx`

2. **사용하지 않는 eslint-disable 지시문**:
   - 여러 파일에서 불필요한 eslint-disable 주석 존재

이러한 경고들은 기능에는 영향을 주지 않지만, 코드 품질 향상을 위해 추후 개선이 필요합니다.

## 8. DB 설계 개선 제안사항

### 8.1 NUMERIC(4,2) 제약 검토
현재 `myopia_threshold_settings` 테이블의 임계값 필드들이 `NUMERIC(4,2)`로 제한되어 있어 최대 99.99까지만 저장 가능합니다. 의료 데이터의 특성상 더 큰 범위가 필요할 수 있으므로 검토가 필요합니다.

### 8.2 테이블 네이밍 일관성
- `emr_settings` → `emr_template_settings`로 변경됨
- 테이블 네이밍 규칙의 일관성 확보 필요

### 8.3 Unique Constraint 명시
`myopia_threshold_settings` 테이블의 `user_id` unique constraint가 명시적으로 정의되어 있는지 확인 필요

## 결론

모든 빌드 오류와 타입 오류가 성공적으로 해결되었으며, LocalStorage에서 Supabase로의 마이그레이션 테스트가 가능한 상태입니다. 남은 경고사항들은 기능에 영향을 주지 않으므로 추후 점진적으로 개선할 수 있습니다.