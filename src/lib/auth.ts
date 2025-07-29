import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';

/**
 * 현재 사용자가 admin 권한을 가지고 있는지 확인
 * Clerk Private Metadata에서 role이 "admin"인지 체크
 */
export async function isAdmin(): Promise<boolean> {
  try {
    console.group('🔐 Admin 권한 체크');
    
    const { userId } = await auth();
    console.log('현재 사용자 ID:', userId);
    
    if (!userId) {
      console.log('❌ 로그인하지 않은 사용자');
      console.groupEnd();
      return false;
    }

    // clerkClient를 통해 전체 사용자 정보 가져오기 (Private Metadata 포함)
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    
    // Private metadata에서 role 확인
    const role = user.privateMetadata?.role as string | undefined;
    console.log('사용자 privateMetadata:', user.privateMetadata);
    console.log('사용자 role:', role);
    
    const isAdminUser = role === 'admin';
    console.log('Admin 권한 여부:', isAdminUser);
    console.groupEnd();
    
    return isAdminUser;
  } catch (error) {
    console.error('Admin 권한 체크 중 에러:', error);
    console.groupEnd();
    return false;
  }
}

/**
 * 인증된 사용자인지 확인
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const { userId } = await auth();
    return !!userId;
  } catch (error) {
    console.error('인증 체크 중 에러:', error);
    return false;
  }
}