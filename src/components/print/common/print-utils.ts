/**
 * 인쇄를 위한 유틸리티 함수들
 */

/**
 * 인쇄 날짜를 설정합니다
 * @param elementId - 날짜를 표시할 element의 ID (기본값: 'print-date')
 */
export function setPrintDate(elementId: string = 'print-date') {
  const printDate = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const printDateElement = document.getElementById(elementId);
  if (printDateElement) {
    printDateElement.textContent = `인쇄일: ${printDate}`;
  }
  
  return printDate;
}

/**
 * 인쇄 전 클래스를 추가합니다
 * @param selector - 클래스를 추가할 element의 선택자
 * @param className - 추가할 클래스명 (기본값: 'printing')
 */
export function addPrintingClass(selector: string, className: string = 'printing') {
  const element = document.querySelector(selector);
  if (element) {
    element.classList.add(className);
    return true;
  }
  return false;
}

/**
 * 인쇄 후 클래스를 제거합니다
 * @param selector - 클래스를 제거할 element의 선택자
 * @param className - 제거할 클래스명 (기본값: 'printing')
 */
export function removePrintingClass(selector: string, className: string = 'printing') {
  const element = document.querySelector(selector);
  if (element) {
    element.classList.remove(className);
    return true;
  }
  return false;
}

/**
 * SVG 차트가 렌더링될 때까지 대기합니다
 * @param timeout - 최대 대기 시간 (밀리초)
 * @returns Promise<boolean>
 */
export async function waitForChartsToRender(timeout: number = 3000): Promise<boolean> {
  const checkInterval = 100;
  const maxChecks = timeout / checkInterval;
  let checks = 0;
  
  return new Promise((resolve) => {
    const checkSVG = () => {
      const svgElements = document.querySelectorAll('.recharts-wrapper svg');
      const allRendered = Array.from(svgElements).every(svg => {
        const paths = svg.querySelectorAll('path');
        return paths.length > 0;
      });
      
      if (allRendered || checks >= maxChecks) {
        console.log(`[Print Utils] 차트 렌더링 ${allRendered ? '완료' : '타임아웃'}`);
        resolve(allRendered);
      } else {
        checks++;
        setTimeout(checkSVG, checkInterval);
      }
    };
    
    checkSVG();
  });
}

/**
 * 인쇄 프로세스를 실행합니다
 * @param options - 인쇄 옵션
 */
export async function executePrint(options: {
  containerSelector?: string;
  printDateElementId?: string;
  waitForCharts?: boolean;
  chartTimeout?: number;
  beforePrint?: () => void;
  afterPrint?: () => void;
} = {}) {
  const {
    containerSelector = '.max-w-7xl',
    printDateElementId = 'print-date',
    waitForCharts = true,
    chartTimeout = 3000,
    beforePrint,
    afterPrint
  } = options;
  
  try {
    console.log('[Print Utils] 인쇄 준비 시작');
    
    // 인쇄 날짜 설정
    setPrintDate(printDateElementId);
    
    // 인쇄 클래스 추가
    addPrintingClass(containerSelector);
    
    // 사용자 정의 인쇄 전 작업
    if (beforePrint) {
      beforePrint();
    }
    
    // 차트 렌더링 대기
    if (waitForCharts) {
      await waitForChartsToRender(chartTimeout);
      // 추가 안전 여유 시간
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    // 인쇄 실행
    console.log('[Print Utils] 인쇄 시작');
    window.print();
    
  } catch (error) {
    console.error('[Print Utils] 인쇄 중 오류:', error);
    throw error;
  } finally {
    // 인쇄 클래스 제거
    setTimeout(() => {
      removePrintingClass(containerSelector);
      
      // 사용자 정의 인쇄 후 작업
      if (afterPrint) {
        afterPrint();
      }
    }, 500);
  }
}