"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAdmin } from "@/hooks/use-admin";

interface AdminGuardProps {
  children: React.ReactNode;
  fallbackUrl?: string;
}

export function AdminGuard({ 
  children, 
  fallbackUrl = "/" 
}: AdminGuardProps) {
  const { isAdmin, isLoaded } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    console.log('🔐 AdminGuard - 권한 체크:', { isLoaded, isAdmin });
    
    if (isLoaded && !isAdmin) {
      console.log("❌ Access denied: Admin role required");
      router.replace(fallbackUrl);
    }
  }, [isAdmin, isLoaded, router, fallbackUrl]);

  // 로딩 중일 때
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">권한 확인 중...</p>
        </div>
      </div>
    );
  }

  // 관리자가 아닌 경우 (리다이렉트 전 잠시 표시)
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-semibold">접근 권한이 없습니다</p>
          <p className="mt-2 text-gray-600">관리자만 접근 가능한 페이지입니다.</p>
        </div>
      </div>
    );
  }

  // 관리자인 경우
  return <>{children}</>;
}