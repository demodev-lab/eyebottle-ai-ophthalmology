# 테스트 가이드

## Playwright 테스트

### 파일 구조
```
tests/
├── e2e/            # E2E 테스트
├── integration/    # 통합 테스트
└── fixtures/       # 테스트 데이터
```

### 파일명 규칙
- `.spec.ts` 확장자 사용
- 하이픈으로 구분: `login.spec.ts`, `create-post.spec.ts`

### 기본 테스트 구조
```typescript
import { test, expect } from '@playwright/test';

test.describe('기능별 테스트 그룹', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/target-page');
  });

  test('구체적이고 명확한 테스트 설명', async ({ page }) => {
    await test.step('단계별 설명', async () => {
      // 테스트 로직
    });
  });
});
```

## Locator 우선순위

### 1. 접근성 기반 (최우선)
```typescript
page.getByRole('button', { name: '로그인' });
page.getByLabel('이메일');
page.getByRole('textbox', { name: '비밀번호' });
```

### 2. 텍스트 기반
```typescript
page.getByText('계정 만들기');
page.getByPlaceholder('이메일을 입력하세요');
```

### 3. 테스트 ID (최후 수단)
```typescript
page.getByTestId('submit-button'); // data-testid 속성 확인 필수
```

### ❌ 피해야 할 방식
```typescript
page.locator('.login-btn');      // CSS 클래스
page.locator('div > button');    // CSS 선택자
```

## 검증(Assertions)

```typescript
// 요소 상태
await expect(page.getByRole('button')).toBeEnabled();
await expect(page.getByRole('alert')).toBeVisible();

// 텍스트 검증
await expect(page.getByRole('heading')).toHaveText('환영합니다');

// URL 검증
await expect(page).toHaveURL(/.*dashboard/);

// 다중 요소
await expect(page.getByRole('listitem')).toHaveCount(3);
```

## 인증 상태 관리

### storageState 사용
```typescript
// tests/e2e/protected-route.spec.ts
import { test } from '@playwright/test';

test.use({ storageState: './tests/fixtures/auth.json' });

test('인증이 필요한 페이지', async ({ page }) => {
  await page.goto('/dashboard');
  // 테스트 로직
});
```

## 모킹 전략

다음 경우에만 API 모킹 사용:
- 외부 API 의존성
- 테스트 환경에서 API 사용 불가
- 특정 에러 상황 테스트

```typescript
test('API 에러 상황 테스트', async ({ page }) => {
  await page.route('**/api/users', (route) => {
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: '서버 오류' }),
    });
  });
  
  await page.goto('/users');
  await expect(page.getByRole('alert')).toHaveText('서버 오류');
});
```