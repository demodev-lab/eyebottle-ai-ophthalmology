/**
 * Clerk와 Supabase 인증 연동을 위한 헬퍼 함수들
 */

import { auth } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';

/**
 * Clerk 사용자와 Supabase 사용자를 동기화
 * Clerk에서 로그인한 사용자가 Supabase users 테이블에 없으면 생성
 */
export async function syncClerkUserWithSupabase() {
  console.group('[Auth Helpers] Syncing Clerk user with Supabase');
  
  try {
    // Clerk에서 현재 사용자 정보 가져오기
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      console.log('No Clerk user found');
      console.groupEnd();
      return null;
    }

    // Supabase 클라이언트 생성
    const supabase = await createClient();
    
    // Clerk user ID로 Supabase user 조회
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching user:', fetchError);
      console.groupEnd();
      throw fetchError;
    }

    // 이미 존재하는 경우 반환
    if (existingUser) {
      console.log('User already exists:', existingUser.id);
      console.groupEnd();
      return existingUser;
    }

    // 새 사용자 생성
    console.log('Creating new user in Supabase');
    
    // Clerk에서 추가 사용자 정보 가져오기 (필요시)
    // const clerkUser = await clerkClient.users.getUser(clerkUserId);
    
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({
        clerk_user_id: clerkUserId,
        email: '', // Clerk에서 이메일 가져오기
        user_name: '', // Clerk에서 이름 가져오기
        is_approved: false, // 기본값: 미승인
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating user:', createError);
      console.groupEnd();
      throw createError;
    }

    console.log('New user created:', newUser.id);
    console.groupEnd();
    return newUser;
  } catch (error) {
    console.error('Sync error:', error);
    console.groupEnd();
    throw error;
  }
}

/**
 * 현재 로그인한 사용자의 Supabase user ID 가져오기
 */
export async function getCurrentSupabaseUserId(): Promise<string | null> {
  console.group('[Auth Helpers] Getting current Supabase user ID');
  
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      console.log('No Clerk user found');
      console.groupEnd();
      return null;
    }

    const supabase = await createClient();
    
    const { data: user, error } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (error) {
      console.error('Error fetching user ID:', error);
      console.groupEnd();
      return null;
    }

    console.log('Found user ID:', user.id);
    console.groupEnd();
    return user.id;
  } catch (error) {
    console.error('Error getting user ID:', error);
    console.groupEnd();
    return null;
  }
}

/**
 * 사용자가 승인되었는지 확인
 */
export async function isUserApproved(): Promise<boolean> {
  console.group('[Auth Helpers] Checking if user is approved');
  
  try {
    const { userId: clerkUserId } = await auth();
    
    if (!clerkUserId) {
      console.log('No Clerk user found');
      console.groupEnd();
      return false;
    }

    const supabase = await createClient();
    
    const { data: user, error } = await supabase
      .from('users')
      .select('is_approved')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (error || !user) {
      console.error('Error checking approval status:', error);
      console.groupEnd();
      return false;
    }

    console.log('User approved:', user.is_approved);
    console.groupEnd();
    return user.is_approved;
  } catch (error) {
    console.error('Error checking approval:', error);
    console.groupEnd();
    return false;
  }
}