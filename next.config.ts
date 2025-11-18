import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // TypeScript 타입 체크 비활성화
  typescript: {
    // !! 주의 !!
    // 프로덕션 빌드 시 타입 에러를 무시합니다.
    // 개발 중에는 IDE에서 타입을 확인하세요.
    ignoreBuildErrors: true,
  },

  // ESLint 경고 무시
  eslint: {
    ignoreDuringBuilds: true,
  },

  // 개발서버 설정
  ...(process.env.NODE_ENV === 'development' && {
    headers: async () => [
      {
        source: '/(.*)',
        headers: [
          // 캐시 방지 헤더
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
        ],
      },
    ],
  }),

  turbopack: {
    rules: {}
  }
};

export default nextConfig;
