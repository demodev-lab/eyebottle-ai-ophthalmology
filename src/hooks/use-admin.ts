import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';

/**
 * 현재 사용자가 admin인지 확인하는 Hook
 * Clerk Private Metadata의 role이 "admin"인지 체크 (API 호출 사용)
 */
export function useAdmin() {
  const { user, isLoaded: userLoaded, isSignedIn } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    async function checkAdminStatus() {
      if (!userLoaded || !isSignedIn) {
        setIsAdmin(false);
        setIsLoaded(userLoaded);
        return;
      }
      
      try {
        const response = await fetch('/api/check-admin');
        const data = await response.json();
        
        setIsAdmin(data.isAdmin);
        console.log('🔐 useAdmin Hook - API 응답:', {
          userId: user?.id,
          isAdmin: data.isAdmin,
          role: data.role
        });
      } catch (error) {
        console.error('Admin 체크 실패:', error);
        setIsAdmin(false);
      } finally {
        setIsLoaded(true);
      }
    }
    
    checkAdminStatus();
  }, [userLoaded, isSignedIn, user?.id]);
  
  return {
    isAdmin,
    isLoaded,
    isSignedIn,
    user
  };
}