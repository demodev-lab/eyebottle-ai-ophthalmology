/**
 * 서버 컴포넌트에서 사용하는 Supabase 관련 함수들
 */

import { currentUser } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';
import type { Database } from '@/types/supabase';

type Tables = Database['public']['Tables'];

// 서버에서 현재 사용자의 UUID를 가져오는 함수
export async function getCurrentUserIdServer(): Promise<string | null> {
  try {
    // Clerk에서 현재 사용자 정보 가져오기
    const user = await currentUser();
    
    if (!user) {
      console.log('[getCurrentUserIdServer] No Clerk user found');
      return null;
    }
    
    const supabase = await createClient();
    
    // clerk_user_id로 user 조회
    const { data: existingUser, error } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_user_id', user.id)
      .maybeSingle();
      
    if (error) {
      console.error('[getCurrentUserIdServer] Error fetching user:', error);
      return null;
    }
    
    if (existingUser) {
      return existingUser.id;
    }
    
    // 사용자가 없으면 생성
    console.log('[getCurrentUserIdServer] Creating new user record');
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        clerk_user_id: user.id,
        email: user.emailAddresses[0]?.emailAddress || null,
        user_name: user.fullName || user.firstName || user.username || 'User',
        is_approved: false,
      })
      .select('id')
      .single();
      
    if (insertError) {
      console.error('[getCurrentUserIdServer] Error creating user:', insertError);
      return null;
    }
    
    return newUser.id;
  } catch (error) {
    console.error('[getCurrentUserIdServer] Unexpected error:', error);
    return null;
  }
}

// 서버에서 사용자 승인 상태 확인
export async function checkUserApprovalStatus(): Promise<{
  isApproved: boolean;
  userId: string | null;
}> {
  try {
    const user = await currentUser();
    
    if (!user) {
      return { isApproved: false, userId: null };
    }
    
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('users')
      .select('id, is_approved')
      .eq('clerk_user_id', user.id)
      .maybeSingle();
      
    if (error || !data) {
      console.error('[checkUserApprovalStatus] Error:', error);
      return { isApproved: false, userId: null };
    }
    
    return { 
      isApproved: data.is_approved, 
      userId: data.id 
    };
  } catch (error) {
    console.error('[checkUserApprovalStatus] Unexpected error:', error);
    return { isApproved: false, userId: null };
  }
}