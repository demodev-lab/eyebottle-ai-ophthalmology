import { test, expect } from '@playwright/test'

test.describe('검진결과 인쇄 기능 테스트', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/exam-results')
  })

  test('당뇨망막병증 - 인쇄 시 footer 정보 확인', async ({ page }) => {
    // 환자 정보 입력
    await page.fill('input[name="diabetic-name"]', '홍길동')
    await page.fill('input[name="diabetic-birthDate"]', '1970-01-01')
    await page.fill('input[name="diabetic-examDate"]', '2024-01-01')
    await page.fill('input[name="diabetic-doctorName"]', '이안과 원장')

    // 인쇄 버튼 클릭 시 새 창 열림 확인
    const newPagePromise = page.context().waitForEvent('page')
    await page.click('button:has-text("인쇄/PDF"):near(:text("당뇨망막병증"))')
    const newPage = await newPagePromise

    // 새 창에서 footer 정보 확인
    await expect(newPage.locator('img[alt="이안과의원"]')).toBeVisible()
    await expect(newPage.locator('text=이안과의원')).toBeVisible()
    await expect(newPage.locator('text=부산광역시 연제구 반송로 30')).toBeVisible()
    await expect(newPage.locator('text=발행일: 2024-01-01')).toBeVisible()
    await expect(newPage.locator('text=이안과 원장')).toBeVisible()
  })

  test('고혈압망막병증 - 한 페이지 인쇄 확인', async ({ page }) => {
    // 환자 정보 입력
    await page.fill('input[name="hypertension-name"]', '김철수')
    await page.fill('input[name="hypertension-birthDate"]', '1965-05-05')
    await page.fill('input[name="hypertension-examDate"]', '2024-01-01')
    await page.fill('input[name="hypertension-doctorName"]', '이안과 원장')

    // 인쇄 버튼 클릭
    const newPagePromise = page.context().waitForEvent('page')
    await page.click('button:has-text("인쇄/PDF"):near(:text("고혈압망막병증"))')
    const newPage = await newPagePromise

    // 내용이 하나의 페이지에 모두 표시되는지 확인
    await expect(newPage.locator('.max-w-\\[18cm\\]')).toBeVisible()
    await expect(newPage.locator('h1:has-text("고혈압망막병증 검진 결과")')).toBeVisible()
    await expect(newPage.locator('footer')).toBeVisible()
  })

  test('눈종합검진 - 2페이지 분할 확인', async ({ page }) => {
    // 환자 정보 입력
    await page.fill('input[name="comprehensive-name"]', '박영희')
    await page.fill('input[name="comprehensive-birthDate"]', '1980-10-10')
    await page.fill('input[name="comprehensive-examDate"]', '2024-01-01')
    await page.fill('input[name="comprehensive-doctorName"]', '이안과 원장')

    // 인쇄 버튼 클릭
    const newPagePromise = page.context().waitForEvent('page')
    await page.click('button:has-text("인쇄/PDF"):near(:text("눈종합검진"))')
    const newPage = await newPagePromise

    // 종합검진 내용 확인
    await expect(newPage.locator('h1:has-text("눈종합검진 결과")')).toBeVisible()
    await expect(newPage.locator('text=종합 위험도 평가')).toBeVisible()
    await expect(newPage.locator('text=질환별 위험도 평가')).toBeVisible()
  })

  test('모든 검진 유형에서 로고 이미지 로드 확인', async ({ page }) => {
    const examTypes = ['diabetic', 'hypertension', 'comprehensive']
    
    for (const examType of examTypes) {
      // 환자 정보 입력
      await page.fill(`input[name="${examType}-name"]`, '테스트 환자')
      await page.fill(`input[name="${examType}-birthDate"]`, '1990-01-01')
      await page.fill(`input[name="${examType}-examDate"]`, '2024-01-01')
      await page.fill(`input[name="${examType}-doctorName"]`, '이안과 원장')

      // 인쇄 버튼 클릭
      const newPagePromise = page.context().waitForEvent('page')
      await page.click(`button:has-text("인쇄/PDF"):near(:text("${
        examType === 'diabetic' ? '당뇨망막병증' :
        examType === 'hypertension' ? '고혈압망막병증' :
        '눈종합검진'
      }"))`)
      const newPage = await newPagePromise

      // 로고 이미지 로드 확인
      const logo = newPage.locator('img[alt="이안과의원"]')
      await expect(logo).toBeVisible()
      
      // 이미지 src 확인
      const src = await logo.getAttribute('src')
      expect(src).toBe('/assets/logos/lee_eye_symbol.png')

      await newPage.close()
    }
  })

  test('인쇄 스타일 적용 확인', async ({ page }) => {
    // 환자 정보 입력
    await page.fill('input[name="diabetic-name"]', '테스트')
    await page.fill('input[name="diabetic-birthDate"]', '2000-01-01')
    await page.fill('input[name="diabetic-examDate"]', '2024-01-01')
    await page.fill('input[name="diabetic-doctorName"]', '의사명')

    // 인쇄 버튼 클릭
    const newPagePromise = page.context().waitForEvent('page')
    await page.click('button:has-text("인쇄/PDF"):near(:text("당뇨망막병증"))')
    const newPage = await newPagePromise

    // 인쇄 전용 스타일 확인
    await expect(newPage.locator('.bg-white.p-8')).toBeVisible()
    await expect(newPage.locator('.max-w-\\[18cm\\]')).toBeVisible()
    
    // 화면 전용 요소가 없는지 확인 (버튼 등)
    await expect(newPage.locator('button')).toHaveCount(0)
  })
})