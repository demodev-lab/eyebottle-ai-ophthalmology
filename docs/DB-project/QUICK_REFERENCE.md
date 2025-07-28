# 🎯 Supabase 빠른 참조 가이드

## 🔥 자주 사용하는 코드 패턴

### 1. 컴포넌트에서 데이터 가져오기
```typescript
'use client';

import { useEffect, useState } from 'react';
import { getPatients } from '@/lib/supabase-storage';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';

export function PatientList() {
  const { supabaseUser, isLoading: authLoading } = useSupabaseAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && supabaseUser) {
      loadPatients();
    }
  }, [authLoading, supabaseUser]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await getPatients();
      setPatients(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) return <div>로딩 중...</div>;
  if (!supabaseUser) return <div>로그인이 필요합니다.</div>;
  
  return <>{/* 컴포넌트 UI */}</>;
}
```

### 2. 데이터 저장하기
```typescript
const handleSave = async () => {
  try {
    const result = await savePatient({
      patient_name: name,
      birth_date: birthDate,
      gender: gender as 'M' | 'F',
      // ... 기타 필드
    });
    
    console.log('저장 완료:', result);
    // 성공 처리 (예: 목록 새로고침, 알림 표시)
  } catch (error) {
    console.error('저장 실패:', error);
    alert('저장 중 오류가 발생했습니다.');
  }
};
```

### 3. 데이터 수정하기
```typescript
const handleUpdate = async (patientId: string) => {
  try {
    await updatePatient(patientId, {
      phone: newPhoneNumber,
      // 수정할 필드만 포함
    });
    
    // 성공 처리
  } catch (error) {
    console.error('수정 실패:', error);
  }
};
```

### 4. 데이터 삭제하기
```typescript
const handleDelete = async (patientId: string) => {
  if (!confirm('정말 삭제하시겠습니까?')) return;
  
  try {
    await deletePatient(patientId);
    // 목록에서 제거 또는 새로고침
  } catch (error) {
    console.error('삭제 실패:', error);
  }
};
```

## 📝 타입 정의

### 주요 타입들
```typescript
import type { Tables } from '@/types/supabase';

// 테이블 타입
type Patient = Tables<'patients'>;
type MyopiaRecord = Tables<'myopia_records'>;
type ExamCommon = Tables<'exam_common'>;

// 조인된 타입 (관계 포함)
type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

type ExamWithPatient = Tables<'exam_common'> & {
  patients: {
    patient_name: string;
    birth_date: string;
  };
};
```

## 🔄 LocalStorage → Supabase 변환 예시

### Before (LocalStorage)
```typescript
// 동기적 데이터 접근
const patients = getPatients();
const settings = getUserSettings();

// 즉시 사용 가능
console.log(patients.length);
```

### After (Supabase)
```typescript
// 비동기적 데이터 접근
const patients = await getPatients();
const settings = await getMyopiaThresholdSettings();

// async 함수 내에서 사용
const loadData = async () => {
  const patients = await getPatients();
  console.log(patients.length);
};
```

## 🚨 흔한 실수와 해결법

### 1. await 빼먹기
```typescript
// ❌ 잘못된 코드
const patients = getPatients(); // Promise 객체 반환

// ✅ 올바른 코드
const patients = await getPatients(); // 실제 데이터 반환
```

### 2. 인증 체크 안 하기
```typescript
// ❌ 잘못된 코드
useEffect(() => {
  loadData(); // 인증 전에 호출될 수 있음
}, []);

// ✅ 올바른 코드
useEffect(() => {
  if (!authLoading && supabaseUser) {
    loadData();
  }
}, [authLoading, supabaseUser]);
```

### 3. 에러 처리 빼먹기
```typescript
// ❌ 잘못된 코드
const data = await getPatients();
setPatients(data);

// ✅ 올바른 코드
try {
  const data = await getPatients();
  setPatients(data);
} catch (error) {
  console.error('Error:', error);
  // 사용자에게 에러 표시
}
```

## 🛠️ 디버깅 팁

### 1. 콘솔 로그 활용
모든 Supabase 함수는 console.group으로 로그를 남김:
```
[Supabase Storage] Getting patients
Retrieved 10 patients
```

### 2. 네트워크 탭 확인
- Supabase API 호출 확인
- 응답 데이터 구조 확인
- 에러 응답 확인

### 3. Supabase Dashboard 활용
- 실시간 로그 확인
- 데이터 직접 조회
- SQL 쿼리 실행

## 📌 체크리스트

새 기능 개발 시:
- [ ] `useSupabaseAuth` 훅 사용
- [ ] 로딩 상태 표시
- [ ] 에러 처리 구현
- [ ] 타입 안정성 확인
- [ ] 비동기 처리 확인

## 🔗 유용한 링크

- [Supabase Storage 함수](/src/lib/supabase-storage.ts)
- [타입 정의](/src/types/supabase.ts)
- [인증 Provider](/src/components/auth/supabase-auth-provider.tsx)
- [마이그레이션 페이지](/src/app/migrate/page.tsx)

---
빠른 도움이 필요하면 `/docs/SUPABASE_MIGRATION_GUIDE.md` 참조!