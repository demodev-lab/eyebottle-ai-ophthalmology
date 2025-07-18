import { test, expect } from '@playwright/test';

test.describe('검진결과 인쇄 기능 디버깅', () => {
  test('페이지 구조 확인', async ({ page }) => {
    // 검진 결과 페이지로 이동
    await page.goto('http://localhost:3000/exam-results');
    await page.waitForLoadState('networkidle');
    
    // 당뇨망막병증 템플릿 선택
    await page.getByRole('button', { name: '당뇨망막병증 검진' }).click();
    await page.waitForTimeout(1000);
    
    // 입력 필드들의 실제 속성 확인
    const inputs = await page.$$('input');
    console.log('찾은 input 필드 개수:', inputs.length);
    
    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];
      const name = await input.getAttribute('name');
      const placeholder = await input.getAttribute('placeholder');
      const value = await input.inputValue();
      console.log(`Input ${i}: name="${name}", placeholder="${placeholder}", value="${value}"`);
    }
    
    // 환자명 입력 필드 찾기
    const patientNameInput = await page.getByPlaceholder('환자 이름을 입력하세요');
    await patientNameInput.fill('홍길동');
    
    // 생년월일 입력 필드 찾기 (날짜 입력 필드는 value로 찾기)
    const birthDateInputs = await page.$$('input[type="date"]');
    if (birthDateInputs.length > 0) {
      await birthDateInputs[0].fill('1980-01-01');
    }
    
    // 스크린샷 저장
    await page.screenshot({ 
      path: 'test-results/debug-page-structure.png', 
      fullPage: true 
    });
    
    // 인쇄 미디어 에뮬레이션
    await page.emulateMedia({ media: 'print' });
    
    // 인쇄 모드 스크린샷
    await page.screenshot({ 
      path: 'test-results/debug-print-preview.png', 
      fullPage: true 
    });
  });
});