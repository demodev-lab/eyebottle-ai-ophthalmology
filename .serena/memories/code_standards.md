# 코드 스타일 및 규칙

## TypeScript 스타일

### 네이밍 규칙
- **파일**: kebab-case (`user-profile.tsx`)
- **컴포넌트**: PascalCase (`UserProfile`)
- **함수**: camelCase (`getUserData`)
- **상수**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **타입/인터페이스**: PascalCase (`UserData`, `ApiResponse`)

### 타입 안전성
```typescript
// ✅ 좋은 예
interface Patient {
  id: string;
  name: string;
  birth_date: string;
}

// ❌ 피해야 할 것
const data: any = {};
```

## React 패턴

### 컴포넌트 구조
```typescript
'use client'; // 클라이언트 컴포넌트 명시

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';

interface Props {
  title: string;
  data: Patient[];
}

export default function MyComponent({ title, data }: Props) {
  const [loading, setLoading] = useState(true);
  
  // 비즈니스 로직
  
  return (
    <div className="space-y-4">
      {/* JSX */}
    </div>
  );
}
```

### Hooks 사용법
- `useState`, `useEffect`, `useCallback`, `useMemo` 적극 활용
- 커스텀 훅 분리 (`useMyoCare`, `useSupabaseAuth`)
- 의존성 배열 정확히 관리

## 스타일링 규칙

### Tailwind CSS
```tsx
// ✅ 반응형 + 유틸리티 조합
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  <Card className="p-6 hover:shadow-lg transition-shadow">
    {/* 내용 */}
  </Card>
</div>

// ✅ 조건부 클래스
<div className={cn(
  "base-classes",
  isActive && "active-classes",
  variant === "primary" && "primary-classes"
)}>
```

### 디자인 시스템
- **Shadcn/ui** 컴포넌트 우선 사용
- **글래스모피즘**: `backdrop-blur-sm`, `bg-white/90`
- **그라데이션**: `bg-gradient-to-br from-slate-50 to-blue-50`

## 파일 구조 규칙

### Import 순서
```typescript
// 1. React 및 Next.js
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// 2. 외부 라이브러리
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

// 3. 내부 컴포넌트
import { MyComponent } from '@/components/my-component';

// 4. 타입 및 유틸리티
import type { Patient } from '@/types/database';
import { calculateAge } from '@/lib/calculations';
```

### 폴더 구조
```
src/
├── app/              # Next.js 앱 라우터
├── components/       # 재사용 컴포넌트
│   ├── ui/          # Shadcn/ui 기본 컴포넌트
│   ├── common/      # 공통 컴포넌트
│   └── [feature]/   # 기능별 컴포넌트
├── lib/             # 유틸리티 함수
├── types/           # TypeScript 타입
└── constants/       # 상수 정의
```

## 에러 처리

### Try-Catch 패턴
```typescript
try {
  const data = await apiCall();
  setData(data);
  toast.success('성공!');
} catch (error) {
  console.error('Error:', error);
  toast.error('오류가 발생했습니다.');
} finally {
  setLoading(false);
}
```

## 성능 최적화

### 동적 로딩
```typescript
const DynamicChart = dynamic(
  () => import('@/components/charts/my-chart'),
  { 
    ssr: false,
    loading: () => <div>로딩 중...</div>
  }
);
```

### 메모이제이션
```typescript
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);

const handleClick = useCallback(() => {
  // 핸들러 로직
}, [dependency]);
```

## 코드 품질 도구
- **ESLint**: 코드 규칙 검사
- **TypeScript**: 타입 검사
- **Prettier**: 코드 포맷팅 (설정 필요시)
- **React Hook 규칙**: exhaustive-deps 활성화