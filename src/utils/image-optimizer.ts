/**
 * 이미지 최적화 유틸리티
 * WebP 지원 여부 확인 및 이미지 포맷 변환
 */

let webpSupported: boolean | null = null;

/**
 * 브라우저가 WebP를 지원하는지 확인
 */
export function checkWebPSupport(): Promise<boolean> {
  if (webpSupported !== null) {
    return Promise.resolve(webpSupported);
  }

  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    
    canvas.toBlob((blob) => {
      webpSupported = blob !== null;
      resolve(webpSupported);
    }, 'image/webp');
  });
}

/**
 * 이미지 경로를 WebP 버전으로 변환
 * WebP를 지원하지 않는 브라우저는 원본 이미지 반환
 */
export async function getOptimizedImageSrc(originalSrc: string): Promise<string> {
  // 서버 사이드 렌더링 환경에서는 원본 이미지 반환
  if (typeof window === 'undefined') {
    return originalSrc;
  }

  const isWebPSupported = await checkWebPSupport();
  
  if (!isWebPSupported) {
    return originalSrc;
  }

  // 파일 확장자를 .webp로 변경
  const webpSrc = originalSrc.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  
  // WebP 파일이 존재하는지 확인
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(webpSrc);
    img.onerror = () => resolve(originalSrc); // WebP 파일이 없으면 원본 반환
    img.src = webpSrc;
  });
}

/**
 * 이미지 크기별 srcset 생성
 */
export function generateSrcSet(baseSrc: string, sizes: number[] = [400, 800, 1200]): string {
  return sizes
    .map(size => `${baseSrc}?w=${size} ${size}w`)
    .join(', ');
}

/**
 * 반응형 이미지 sizes 속성 생성
 */
export function generateSizes(breakpoints: { [key: string]: string } = {
  mobile: '100vw',
  tablet: '50vw', 
  desktop: '33vw'
}): string {
  return `(max-width: 768px) ${breakpoints.mobile}, (max-width: 1200px) ${breakpoints.tablet}, ${breakpoints.desktop}`;
}