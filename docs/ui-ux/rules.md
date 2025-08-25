# 개발 가이드라인

## 📋 목차

1. [컴포넌트 설계 원칙](#-컴포넌트-설계-원칙)
2. [컴포넌트 네이밍 규칙](#-컴포넌트-네이밍-규칙)
3. [Export 규칙](#-export-규칙)
4. [Tailwind CSS 사용 가이드](#-tailwind-css-사용-가이드)
5. [프로젝트 설정 스니펫](#-프로젝트-설정-스니펫)
6. [Figma MCP 작업 가이드](#-figma-mcp-작업-가이드)
7. [최종 체크리스트](#-최종-체크리스트)

## 🏗 컴포넌트 설계 원칙

### 🎯 원칙: SOLID + 선언적(Declarative) + 불필요한 추상화 금지

### ❌ 불필요한 추상화 금지

#### 단순 래퍼 컴포넌트 지양

```jsx
// ❌ 나쁜 예: 단순 스타일링만 하는 래퍼
function ResultCard({ children }: { children: ReactNode }) {
  return <div className="p-6 rounded-xl bg-white">{children}</div>
}

function FormCard({ children }: { children: ReactNode }) {
  return <div className="p-4 bg-gray-50 rounded">{children}</div>
}

// ✅ 좋은 예: 직접 스타일링
function PalletCalculator() {
  return (
    <>
      <div className="p-4 bg-gray-50 rounded">
        <PalletCalculatorForm />
      </div>
      <div className="p-6 rounded-xl bg-white">
        <PalletCalculatorResult />
      </div>
    </>
  )
}
```

#### 불필요한 배럴 익스포트 금지

```typescript
// ❌ 나쁜 예: 컴포넌트 2-3개만 있는 폴더의 index.ts
// containers/index.ts
export * from './ToolDetailContainer';
export * from './ToolHeader';
export * from './ToolContentWrapper';

// ✅ 좋은 예: 직접 import
import { ToolDetailContainer } from "@/components/ai-tools/containers/ToolDetailContainer";
```

#### 의미 없는 컨테이너 컴포넌트 지양

```jsx
// ❌ 나쁜 예: 단순히 div와 className만 있는 컨테이너
function ToolContentWrapper({ children }) {
  return <div className="flex flex-col gap-5">{children}</div>
}

// ✅ 좋은 예: 직접 적용
<div className="flex flex-col gap-5">{children}</div>
```

#### 추상화 허용 기준

다음 경우에만 추상화를 허용합니다:

1. **로직이 포함된 경우**: 상태 관리, 데이터 변환, 이벤트 처리 등
2. **재사용이 명확한 경우**: 3곳 이상에서 동일한 패턴으로 사용
3. **복잡한 조건부 렌더링**: 10줄 이상의 복잡한 조건 분기
4. **외부 라이브러리 래핑**: API 호출, 서드파티 컴포넌트 통합

```jsx
// ✅ 좋은 추상화 예시: 로직이 있는 경우
function useFormValidation(formData: FormData) {
  const [errors, setErrors] = useState({});
  // 복잡한 검증 로직
  return { errors, validate };
}

// ✅ 좋은 추상화 예시: 복잡한 조건부 렌더링
function StatusBadge({ status, isUrgent, hasDeadline }: StatusBadgeProps) {
  // 10+ 줄의 복잡한 상태별 스타일링 로직
  const getStatusClasses = () => { /* ... */ };
  const getStatusText = () => { /* ... */ };
  
  return (
    <span className={getStatusClasses()}>
      {getStatusText()}
    </span>
  );
}
```

#### SRP (단일 책임 원칙)

```jsx
// hooks/useUserData.ts - 데이터 페칭만
export function useUserData() { /* ... */ }

// utils/userTransform.ts - 데이터 변환만
export function transformUserData(d: unknown) { /* ... */ }

// components/UserDashboard.tsx - UI 조합만
export function UserDashboard() {
  const data = useUserData();
  const view = transformUserData(data);
  return <Chart data={view} />;
}
```

#### OCP (개방-폐쇄 원칙)

```typescript
type ButtonVariant = "primary" | "secondary" | "danger";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-blue-500 text-white",
  secondary: "bg-gray-500 text-white",
  danger: "bg-red-500 text-white",
}; // 새 variant 추가는 여기만
```

#### LSP (리스코프 치환 원칙: 계약 보존)

```typescript
interface Repository<T> {
  find(id: string): Promise<T | null>;
}

class InMemoryRepo<T> implements Repository<T> {
  /* ... */
}
class HttpRepo<T> implements Repository<T> {
  /* ... */
}

// ✅ 상위 타입(Repository)을 받는 함수는 어떤 하위 타입으로도 동일하게 동작해야 함
async function load<T>(repo: Repository<T>, id: string) {
  const item = await repo.find(id);
  return item; // 반환형/예외 규약 유지
}
```

#### ISP (인터페이스 분리 원칙)

```typescript
interface Reader {
  read(): Promise<Uint8Array>;
}
interface Writer {
  write(b: Uint8Array): Promise<void>;
}
// ❌ Fat interface 금지: 클라이언트가 쓰지 않는 메서드 강제 X
```

#### DIP (의존 역전 원칙)

```typescript
// 추상에 의존
export interface DataService<T> { fetch(): Promise<T> }

export function DataDisplay<T>({ service }: { service: DataService<T> }) {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    let alive = true;
    service.fetch().then(d => alive && setData(d));
    return () => { alive = false };
  }, [service]);

  if (!data) return <Spinner />;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
```

### 선언적 패턴 예시

```javascript
// 컬렉션 처리
const sum = arr
  .filter((x) => x % 2 === 0)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);

// 상태 업데이트
setItems((prev) => [...prev, newItem]);

// 조건부 렌더
return (
  <>
    {user.isPremium && <PremiumBadge />}
    <span>{user.isOnline ? "온라인" : "오프라인"}</span>
  </>
);
```

## 🏷 컴포넌트 네이밍 규칙

### 형식: PascalCase

### 패턴: `[Domain][Role][Variant|State]`

### 지양: 구현 디테일(색/마진/라이브러리명) 포함

### 예시

```typescript
// 도메인 + 역할
(ProductList, ProductCard, ProductDetailModal);

// AI Tools 도메인
(AiToolsSidebar, ChatbotContainer, ExportToolsForm);

// 인증 도메인
(AuthLoginForm, UserProfileCard, AnalyticsChart);
```

### 금지어

`Common`, `Base`, `Util`, `Index`, `Test/Tmp`, `Styled*`

### Props 규칙(권장)

최대 ~6개 권장, 의미 단위로 그룹화, 불변 객체/메모화 고려

```jsx
<ProductCard
  product={{ id, title, price, image }}
  metrics={{ rating, reviews, discount }}
  onAddToCart={handleAdd}
/>
```

## 📦 Export 규칙

### 기본 원칙

- **컴포넌트나 함수를 하나만 export하는 경우, 선언과 동시에 `export default` 합니다**
- **여러 개를 export하는 경우, named export 사용**
- **페이지 컴포넌트**: Next.js 요구사항으로 항상 `export default`
- **UI 라이브러리**: Shadcn UI 패턴 유지 (`export { Component }`)

### 예시

#### 단일 컴포넌트/함수 → default (선언과 동시에)

```typescript
// components/ProductCard.tsx
export default function ProductCard({ product }: ProductCardProps) {
  /* ... */
}

// components/ChatInput.tsx
export default function ChatInput({ onSendMessage }: ChatInputProps) {
  /* ... */
}

// hooks/useAuth.ts  
export default function useAuth() {
  /* ... */
}

// utils/formatPrice.ts
export default function formatPrice(n: number) {
  return `${n.toFixed(2)}`;
}
```

#### 여러 항목을 함께 export → named export

```typescript
// components/PalletCalculator.tsx
export interface PalletFormData {
  width: string;
  length: string;
  // ...
}

export interface PalletResult {
  totalQuantity: number;
  // ...
}

export function PalletCalculator() {
  /* ... */
}

// types/menu.ts
export interface MenuData { /* ... */ }
export interface MenuItemData { /* ... */ }
export interface ExportTool { /* ... */ }

// constants/navigation.ts
export const MENU_ITEMS = [/* ... */];
export const WHITE_HEADER_PATHS = [/* ... */];
export const BLACK_HEADER_PATHS = [/* ... */];
```

#### UI 라이브러리 컴포넌트 → Shadcn 패턴 유지

```typescript
// components/ui/button.tsx
export { Button, buttonVariants };

// components/ui/card.tsx  
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
```

#### 페이지 컴포넌트 → 항상 default

```typescript
// app/products/page.tsx
export default function ProductsPage() {
  /* ... */
}

// app/layout.tsx
export default function RootLayout({ children }: { children: ReactNode }) {
  /* ... */
}
```

### Import 패턴

```typescript
// Default imports
import ProductCard from '@/components/ProductCard';
import ChatInput from '@/components/ChatInput';  
import useAuth from '@/hooks/useAuth';

// Named imports
import { PalletCalculator, PalletFormData } from '@/components/PalletCalculator';
import { MenuData, MenuItemData } from '@/types/menu';
import { MENU_ITEMS, BLACK_HEADER_PATHS } from '@/constants/navigation';

// Mixed (UI 라이브러리)
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
```

## 🎨 Tailwind CSS 사용 가이드

### 원칙

- **Tailwind 유틸 우선**
- **인라인 style 최소화**
- **styled-jsx 금지**

### 허용 예외

- `src/app/globals.css` (reset, base, tokens)
- 디자인 토큰/유틸(`@layer base/utilities`)
- 서드파티 라이브러리 오버라이드 한정 CSS

### 패턴

```jsx
<div className="w-full max-w-4xl mx-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-5" />

<button
  className={cn(
    'btn',
    variant === 'primary' && 'bg-blue-500',
    disabled && 'opacity-50 cursor-not-allowed'
  )}
/>
```

- **반응형**: 모바일 우선 → `text-sm md:text-base lg:text-lg`
- **Spacing scale 우선**, 불가피할 때만 `[]` 커스텀 값

## 🎨 디자인 시스템 가이드

### 컬러 시스템 사용

**모든 컬러는 `tailwind.config.ts`에 정의된 브랜드팩 디자인 시스템을 사용하세요.**

#### 주요 컬러 팔레트

```typescript
// BrandPack Design System Colors
gray: {
  0: "#FFFFFF",    // bg-gray-0
  5: "#F6F6F6",    // bg-gray-5
  20: "#E1DFDF",   // bg-gray-20
  30: "#B3B3B3",   // text-gray-30
  40: "#878787",   // text-gray-40
  50: "#757575",   // text-gray-50
  60: "#666666",   // text-gray-60
  70: "#4D4D4D",   // text-gray-70
  80: "#333333",   // text-gray-80
  100: "#000000",  // text-gray-100
},
beige: {
  5: "#EEE9E5",    // bg-beige-5
  10: "#E8E2DD",   // bg-beige-10
  20: "#E4D7CE",   // bg-beige-20
  30: "#D9C6B9",   // text-beige-30
  40: "#C9AD99",   // text-beige-40
  50: "#B49985",   // text-beige-50
  60: "#9E8573",   // text-beige-60 (primary)
  70: "#7E6D60",   // text-beige-70
  80: "#534840",   // text-beige-80
  90: "#3C332E",   // text-beige-90
},
navy: {
  5: "#EEF4FA",    // bg-navy-5
  10: "#DEE5ED",   // bg-navy-10
  20: "#C3D1DE",   // bg-navy-20
  30: "#A8BCCF",   // text-navy-30
  40: "#7292B1",   // text-navy-40
  50: "#4A6886",   // text-navy-50
  60: "#364C62",   // text-navy-60
  70: "#2C3E50",   // text-navy-70
  80: "#233445",   // text-navy-80
  90: "#15293D",   // text-navy-90
},
"accent-point": "#F44949",    // text-accent-point
"accent-success": "#A3DA24",  // text-accent-success
```

#### 타이포그래피 시스템

```typescript
// Display
'display-1': ['60px', { lineHeight: '1.3', letterSpacing: '1px', fontWeight: '700' }],
'display-2': ['44px', { lineHeight: '1.3', letterSpacing: '1px', fontWeight: '700' }],
'display-3': ['36px', { lineHeight: '1.3', letterSpacing: '1px', fontWeight: '500' }],

// Heading
'h1': ['40px', { lineHeight: '1.4', letterSpacing: '1px', fontWeight: '700' }],
'h2': ['32px', { lineHeight: '1.4', letterSpacing: '1px', fontWeight: '700' }],
'h3': ['24px', { lineHeight: '1.4', letterSpacing: '0px', fontWeight: '700' }],
'h4': ['19px', { lineHeight: '1.5', letterSpacing: '0px', fontWeight: '700' }],

// Body
'body-0': ['24px', { lineHeight: '1.5' }],
'body-1': ['19px', { lineHeight: '1.5' }],
'body-2': ['17px', { lineHeight: '1.5' }],
'body-3': ['15px', { lineHeight: '1.5' }],
'body-4': ['13px', { lineHeight: '1.5' }],

// Body Bold
'body-0-bold': ['24px', { lineHeight: '1.5', fontWeight: '700' }],
'body-1-bold': ['19px', { lineHeight: '1.5', fontWeight: '700' }],
'body-2-bold': ['17px', { lineHeight: '1.5', fontWeight: '700' }],
'body-3-bold': ['15px', { lineHeight: '1.5', fontWeight: '700' }],
'body-4-bold': ['13px', { lineHeight: '1.5', fontWeight: '700' }],
```

#### 사용 예시

```jsx
// ✅ 좋은 예 - 디자인 시스템 컬러 사용
<div className="bg-beige-5 text-gray-100">
  <h1 className="text-display-2 text-beige-60">브랜드팩</h1>
  <p className="text-body-2 text-gray-70">설명 텍스트</p>
  <button className="bg-beige-60 text-white text-body-2-bold">
    버튼
  </button>
</div>

// ❌ 나쁜 예 - 하드코딩된 색상
<div className="bg-[#EEE9E5] text-[#000000]">
  <h1 className="text-[44px] text-[#9E8573]">브랜드팩</h1>
  <p className="text-[17px] text-[#4D4D4D]">설명 텍스트</p>
</div>
```

### 아이콘 시스템 사용

**모든 아이콘은 `@/lib/icons/index.tsx`에 정의된 아이콘 시스템을 사용하세요.**

#### 아이콘 사용 방법

```jsx
// 방법 1: Icon 컴포넌트 사용 (권장)
import { Icon } from "@/lib/icons";

<Icon name="package" size={24} className="text-gray-60" />
<Icon name="certification" size={32} className="text-beige-60" />

// 방법 2: 개별 아이콘 컴포넌트 사용
import { Package, CircleCheck } from "@/lib/icons";

<Package size={24} className="text-gray-60" />
<CircleCheck size={32} className="text-beige-60" />
```

#### 주요 아이콘 카테고리

```typescript
// 네비게이션
'arrow-left', 'arrow-right', 'arrow-up', 'arrow-down', 'close', 'back'

// 액션
'plus', 'minus', 'check', 'edit', 'delete', 'copy', 'upload', 'download', 'export'

// 상태/보기
'visible', 'hidden', 'calendar', 'image', 'document'

// 관리
'settings', 'security', 'tag', 'filter', 'notification', 'profile'

// 비즈니스
'package', 'cart', 'factory', 'promotion', 'scale', 'calculate', 
'discount', 'certification', 'search', 'lightbulb', 'truck'

// 사이드바 전용
'dashboard', 'folder', 'users', 'building', 'palette', 'lock', 
'chart', 'wand', 'clipboard'
```

#### 사용 예시

```jsx
// ✅ 좋은 예 - 정의된 아이콘 시스템 사용
import { Icon } from "@/lib/icons";
import { Package, CircleCheck } from "@/lib/icons";

function MetricsCard({ metric }) {
  return (
    <div className="bg-white p-6 rounded-2xl">
      <div className="flex justify-center mb-4">
        {metric.type === "quantity" ? (
          <Package size={64} className="text-beige-60" />
        ) : (
          <CircleCheck size={64} className="text-navy-60" />
        )}
      </div>
      <h3 className="text-h3 text-gray-100">{metric.title}</h3>
    </div>
  );
}

// ❌ 나쁜 예 - 하드코딩된 이미지나 외부 아이콘
<img src="/icons/package.svg" alt="패키지" />
<img src="https://external.com/icon.png" alt="아이콘" />
```

### 디자인 시스템 체크리스트

- [ ] 모든 컬러가 `tailwind.config.ts`에 정의된 팔레트를 사용하는가?
- [ ] 하드코딩된 hex 컬러(`#FFFFFF`, `bg-[#123456]`)가 없는가?
- [ ] 모든 아이콘이 `@/lib/icons/index.tsx`에서 import되었는가?
- [ ] 외부 이미지 URL이나 하드코딩된 SVG 대신 정의된 아이콘을 사용하는가?
- [ ] 타이포그래피가 정의된 크기(`text-h1`, `text-body-2` 등)를 사용하는가?
- [ ] 일관된 spacing과 border radius를 사용하는가?

## 🧩 Spacing-First 정책 (Tailwind)

### ✅ 핵심 원칙
**외곽 여백은 최상단 래퍼의 padding, 형제 요소 간 간격은 부모의 gap으로만 관리**

### 1. 컨테이너 패딩
- 페이지/섹션의 외곽 여백은 **최상단 래퍼에서만** `p-` / `px-` / `py-`로 설정

```jsx
// ✅ 좋은 예
<div className="p-6 md:p-8">
  <div className="flex flex-col gap-4">
    <header>...</header>
    <main>...</main>
  </div>
</div>

// ❌ 나쁜 예
<div>
  <header className="p-6">...</header>
  <main className="p-6">...</main>
</div>
```

### 2. 형제 간 간격
- 형제 요소 간 간격은 **부모 레이아웃의 gap**으로만 설정
- **금지**: 형제 간 간격을 위한 `mt-*`, `mb-*`, `my-*`, `ml-*`, `mr-*`, `mx-*` 사용

```jsx
// ✅ 좋은 예 - gap 사용
<div className="flex flex-col gap-4">
  <Card />
  <Card />
  <Card />
</div>

// ❌ 나쁜 예 - margin 사용
<div className="flex flex-col">
  <Card />
  <Card className="mt-4" />
  <Card className="mt-4" />
</div>
```

### 3. 레이아웃 패턴

```jsx
// 세로 스택
<div className="flex flex-col gap-y-4">

// 가로 정렬
<div className="flex gap-x-4">

// 그리드
<div className="grid gap-4">
```

### 4. 반응형 간격
- 모바일 우선으로 선언하고 상향식으로 확장

```jsx
// ✅ 좋은 예
<div className="gap-3 md:gap-4 lg:gap-6">
<div className="p-4 md:p-6 lg:p-8">

// ❌ 나쁜 예 - 역순
<div className="lg:gap-6 md:gap-4 gap-3">
```

### 5. 컴포넌트 경계
- 컴포넌트 외부 여백은 **부모가 책임**
- 자식 컴포넌트는 외부 레이아웃 margin을 갖지 않음

```jsx
// ✅ 좋은 예 - 부모가 간격 관리
function Parent() {
  return (
    <div className="flex flex-col gap-4">
      <ChildComponent />
      <ChildComponent />
    </div>
  );
}

function ChildComponent() {
  return <div className="p-4">...</div>; // 외부 margin 없음
}

// ❌ 나쁜 예 - 자식이 외부 margin 가짐
function ChildComponent() {
  return <div className="p-4 mb-4">...</div>; // mb-4 금지
}
```

### 6. 예외 사항
- **컴포넌트 내부 디자인**에 한정하여 margin 사용 가능 (예: 카드 내부 요소 정렬)
- 외부 레이아웃 간격은 절대 margin으로 만들지 않음

### 7. 스케일 사용
- Tailwind spacing scale 우선: `2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24...`
- 불가피할 때만 `[]` 커스텀 값 사용

### 🧪 체크리스트
- [ ] 최상단 래퍼에 페이지/섹션 외곽 padding이 있는가?
- [ ] 모든 형제 간 간격이 gap으로만 구현되었는가? (mt-*, mb-* 금지)
- [ ] 반응형에서 gap/padding이 단계적으로 확장되는가?
- [ ] 컴포넌트 외부 레이아웃 margin이 없는가?
- [ ] spacing scale 사용했는가? ([]는 최소화)

## 🔧 프로젝트 설정 스니펫

### tsconfig.json (절대 경로)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  }
}
```

### cn 유틸 (clsx + tailwind-merge)

```typescript
// src/lib/cn.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
// 사용: import { cn } from "@/lib/cn";
```

### ESLint(선택, 모노레포 예시)

```javascript
// .eslintrc.js
module.exports = {
  overrides: [
    // 앱: default 허용(페이지/대표)
    {
      files: ["apps/**/app/**/*.{ts,tsx}"],
      rules: { "import/no-default-export": "off" },
    },
    // 라이브러리/공유: default 금지
    {
      files: ["packages/{ui,utils,core}/**/*.{ts,tsx}"],
      rules: { "import/no-default-export": "error" },
    },
    // 스토리/테스트 예외
    {
      files: ["**/*.stories.*", "**/*.{spec,test}.*"],
      rules: { "import/no-default-export": "off" },
    },
  ],
};
```

### 절대 경로 import 예시

```typescript
import { Button } from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";
import { formatPrice } from "@/utils/format";
```

## 🎨 Figma MCP 작업 가이드

### 사전 체크

- Figma URL/fileKey/nodeId 확인
- 반복 요소/계층 구조/레이아웃 파악

### 워크플로우

1. MCP로 데이터 획득(개발용 스크립트 경로로 분리)
2. 레이아웃/스타일/텍스트 토큰 추출
3. 상수/목데이터 분리 → 컴포넌트 분리 → 타입 정의
4. Tailwind로 스타일링 + 반응형

### 보안/운영

- 토큰은 환경변수로 관리, 리포 커밋 금지
- MCP 호출은 dev 스크립트에서만 사용(앱 번들 포함 금지)

### Figma → Tailwind 매핑 예시

```
layout.mode=row/column → flex flex-row/col
gap:20 → gap-5
padding:20 → p-5 / "20 16" → py-5 px-4
width:448 → w-[448px] (불가피할 때만)
textAlign=CENTER → text-center
radius:16 → rounded-2xl / 복합 → rounded-[20px_20px_2px_20px]
```

## ✅ 최종 체크리스트

### 코드 구조
- [ ] 훅/유틸 named export로 통일
- [ ] default export는 페이지/단일 대표에만
- [ ] tsconfig 절대 경로 설정 적용
- [ ] cn 유틸 정의 후 사용

### 불필요한 추상화 체크
- [ ] 단순 스타일링만 하는 래퍼 컴포넌트가 없는가?
- [ ] 컴포넌트 2-3개만 있는 폴더에 index.ts 배럴 익스포트가 없는가?
- [ ] div + className만 있는 의미 없는 컨테이너 컴포넌트가 없는가?
- [ ] 추상화된 컴포넌트가 로직/재사용성/복잡성 기준을 만족하는가?

### 스타일링
- [ ] Tailwind 예외 조항 준수(globals.css, @layer, 3rd override)
- [ ] Spacing-First 정책 준수 (gap 우선, margin 최소화)

### 보안
- [ ] MCP 키/호출 보안 분리 완료

## 📅 날짜 입력 컴포넌트 가이드

### 핵심 원칙: 입력 우선 (Input-First) 접근법

**직접 타이핑 입력을 기본으로, 달력 선택은 보조 수단으로 활용**

### 사용할 컴포넌트: DateInput

**모든 날짜 입력은 `@/components/ui/date-input.tsx`를 사용하세요.**

#### 기술 스택
- **IMaskJS (react-imask)**: 입력 마스킹 및 검증
- **포맷**: YYYY-MM-DD (ISO 8601 호환)
- **검증 범위**: 1900-01-01 ~ 2099-12-31

#### 사용 방법

```jsx
import { DateInput } from '@/components/ui/date-input';

// 기본 사용법
<DateInput
  value={formData.birth_date}
  onChange={(value) => setFormData({ ...formData, birth_date: value })}
  className="h-12 text-base"
  required
/>

// 에러 상태와 함께
<DateInput
  value={formData.visit_date}
  onChange={(value) => {
    setFormData({ ...formData, visit_date: value });
    setErrors({ ...errors, visit_date: '' }); // 에러 클리어
  }}
  className={`${errors.visit_date ? 'border-red-500' : ''}`}
  required
/>
```

#### 장점

1. **사용자 경험**
   - 키보드로 빠른 입력 가능
   - 자동 포맷팅 (YYYY-MM-DD)
   - 실시간 입력 검증

2. **개발자 경험**  
   - 일관된 API (value, onChange)
   - TypeScript 지원
   - forwardRef 지원으로 form 라이브러리 호환

3. **검증 및 보안**
   - 년도 범위 제한 (4자리 고정)
   - 월/일 유효성 자동 검증
   - 잘못된 날짜 입력 방지

#### 프로젝트 내 적용 현황

**MyoCare 모듈**
- `src/components/myocare/patients/new-patient-modal.tsx` - 환자 등록
- `src/components/myocare/patients/edit-patient-modal.tsx` - 환자 수정  
- `src/components/myocare/patients/patient-form-modal.tsx` - 환자 폼
- `src/app/myocare/patients/[id]/visits/new/page.tsx` - 방문 기록

**Exam Results 모듈**
- `src/components/exam-results/common/patient-info-form.tsx` - 환자 정보

### 금지 사항

#### ❌ HTML5 date input 사용 금지
```jsx
// ❌ 브라우저별 일관성 문제, 6자리 년도 버그
<input type="date" />
```

#### ❌ 달력 중심 DatePicker 사용 금지
```jsx
// ❌ 타이핑 불편, 모바일에서 사용성 저하
<DatePicker />
<Calendar />
```

#### ❌ 커스텀 날짜 입력 구현 금지
```jsx
// ❌ 검증 누락, 일관성 저해
<input type="text" pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" />
```

### 체크리스트

- [ ] 모든 날짜 입력이 `DateInput` 컴포넌트를 사용하는가?
- [ ] HTML5 `<input type="date">`를 사용하지 않았는가?
- [ ] 달력 기반 DatePicker 컴포넌트를 사용하지 않았는가?
- [ ] 날짜 형식이 YYYY-MM-DD로 통일되어 있는가?
- [ ] 에러 상태 처리가 적절히 구현되어 있는가?
