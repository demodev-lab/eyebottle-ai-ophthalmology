import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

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
