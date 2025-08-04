'use client';

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { getOptimizedImageSrc, generateSrcSet, generateSizes } from '@/utils/image-optimizer';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  lazy?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * 최적화된 이미지 컴포넌트
 * - WebP 지원 여부에 따른 포맷 선택
 * - Intersection Observer를 이용한 lazy loading
 * - 반응형 이미지 지원
 */
export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  fill = false,
  sizes,
  quality = 75,
  placeholder = 'empty',
  blurDataURL,
  lazy = true,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [optimizedSrc, setOptimizedSrc] = useState(src);
  const [isInView, setIsInView] = useState(!lazy || priority);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // WebP 최적화된 소스 설정
  useEffect(() => {
    if (!priority && lazy) return; // lazy loading인 경우 뷰포트에 진입할 때 최적화

    getOptimizedImageSrc(src).then(setOptimizedSrc);
  }, [src, priority, lazy]);

  // Intersection Observer를 이용한 lazy loading
  useEffect(() => {
    if (!lazy || priority || !imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsInView(true);
          // 뷰포트에 진입했을 때 WebP 최적화 실행
          getOptimizedImageSrc(src).then(setOptimizedSrc);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px', // 50px 전에 미리 로드
        threshold: 0.1,
      }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, [src, lazy, priority]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    // WebP 로드 실패 시 원본 이미지로 fallback
    if (optimizedSrc !== src) {
      setOptimizedSrc(src);
      setHasError(false);
    } else {
      onError?.();
    }
  };

  // lazy loading이고 아직 뷰포트에 진입하지 않은 경우 placeholder 표시
  if (lazy && !isInView && !priority) {
    return (
      <div
        ref={imgRef}
        className={`${className} bg-gray-200 animate-pulse`}
        style={{
          width: fill ? '100%' : width,
          height: fill ? '100%' : height,
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
        aria-label={`Loading ${alt}`}
      />
    );
  }

  // 에러가 발생한 경우 fallback UI
  if (hasError) {
    return (
      <div
        className={`${className} bg-gray-200 flex items-center justify-center text-gray-500 text-sm`}
        style={{
          width: fill ? '100%' : width,
          height: fill ? '100%' : height,
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
      >
        이미지를 불러올 수 없습니다
      </div>
    );
  }

  return (
    <Image
      ref={imgRef}
      src={optimizedSrc}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      fill={fill}
      className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
      priority={priority}
      quality={quality}
      sizes={sizes || (fill ? '100vw' : undefined)}
      placeholder={placeholder}
      blurDataURL={blurDataURL}
      onLoad={handleLoad}
      onError={handleError}
    />
  );
}