/**
 * Clerk와 Supabase 인증 통합 헬퍼
 * 
 * 이 파일은 Clerk 인증과 Supabase 데이터베이스를 연결하는 중앙 집중식 헬퍼입니다.
 * 모든 사용자 인증 관련 작업은 이 파일의 함수를 통해 처리되어야 합니다.
 */

import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/supabase';

type Tables = Database['public']['Tables'];

/**
 * Clerk 사용자 정보 타입
 */
export interface ClerkUserInfo {
  id: string;
  emailAddresses?: Array<{ emailAddress: string }>;
  primaryEmailAddress?: { emailAddress: string } | null;
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

/**
 * Clerk 사용자 정보를 Supabase 사용자 테이블과 동기화하고 UUID를 반환
 * 
 * @param clerkUser - Clerk의 useUser() 훅에서 받은 사용자 객체
 * @returns Supabase users 테이블의 UUID 또는 null
 */
export async function ensureUserAndGetId(clerkUser: ClerkUserInfo | null | undefined): Promise<string | null> {
  if (!clerkUser?.id) {
    console.log('[ClerkSupabaseHelper] No Clerk user provided');
    return null;
  }

  const supabase = createClient();
  const clerkUserId = clerkUser.id;
  const email = clerkUser.primaryEmailAddress?.emailAddress || 
                clerkUser.emailAddresses?.[0]?.emailAddress || 
                null;
  const userName = clerkUser.fullName || 
                   (clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim() : null) ||
                   '사용자';

  try {
    // 1. Clerk ID로 기존 사용자 조회
    const { data: existingUser, error: selectError } = await supabase
      .from('users')
      .select('id, email, user_name')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('[ClerkSupabaseHelper] Error selecting user:', selectError);
      throw selectError;
    }

    // 2. 사용자가 이미 존재하는 경우
    if (existingUser) {
      console.log('[ClerkSupabaseHelper] Found existing user:', existingUser.id);
      
      // 정보가 변경된 경우 업데이트
      const needsUpdate = existingUser.user_name !== userName || 
                         (email && existingUser.email !== email);
      
      if (needsUpdate) {
        const updateData: Partial<Tables['users']['Update']> = {
          user_name: userName,
          updated_at: new Date().toISOString()
        };
        
        // 이메일 업데이트 (중복 체크)
        if (email && email !== existingUser.email) {
          const { data: emailCheck } = await supabase
            .from('users')
            .select('id')
            .eq('email', email)
            .neq('id', existingUser.id)
            .maybeSingle();
            
          if (!emailCheck) {
            updateData.email = email;
          }
        }
        
        const { error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', existingUser.id);
          
        if (updateError) {
          console.error('[ClerkSupabaseHelper] Error updating user:', updateError);
        }
      }
      
      return existingUser.id;
    }

    // 3. 새 사용자 생성
    console.log('[ClerkSupabaseHelper] Creating new user');
    
    // 이메일 중복 체크
    if (email) {
      const { data: emailUser } = await supabase
        .from('users')
        .select('id, clerk_user_id')
        .eq('email', email)
        .maybeSingle();
        
      if (emailUser) {
        // 이메일이 이미 사용 중인 경우, clerk_user_id 업데이트
        const { error: updateError } = await supabase
          .from('users')
          .update({
            clerk_user_id: clerkUserId,
            user_name: userName,
            updated_at: new Date().toISOString()
          })
          .eq('id', emailUser.id);
          
        if (!updateError) {
          console.log('[ClerkSupabaseHelper] Updated existing user with new Clerk ID');
          return emailUser.id;
        }
      }
    }
    
    // 새 사용자 레코드 생성
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        clerk_user_id: clerkUserId,
        email: email,
        user_name: userName,
        is_approved: false
      })
      .select('id')
      .single();
      
    if (insertError) {
      console.error('[ClerkSupabaseHelper] Error creating user:', insertError);
      throw insertError;
    }
    
    console.log('[ClerkSupabaseHelper] Created new user:', newUser.id);
    return newUser.id;
    
  } catch (error) {
    console.error('[ClerkSupabaseHelper] Unexpected error:', error);
    return null;
  }
}

/**
 * 현재 브라우저 환경에서 Clerk 사용자 정보를 가져와 Supabase UUID 반환
 * 
 * @deprecated 페이지 컴포넌트에서는 useUser() 훅을 직접 사용하고 ensureUserAndGetId()를 호출하세요
 */
export async function getCurrentUserIdFromBrowser(): Promise<string | null> {
  if (typeof window === 'undefined') {
    console.log('[ClerkSupabaseHelper] Not in browser environment');
    return null;
  }
  
  // window.Clerk 객체에서 사용자 정보 가져오기
  const clerk = (window as any).Clerk;
  if (!clerk?.user) {
    console.log('[ClerkSupabaseHelper] No Clerk user in window');
    return null;
  }
  
  return ensureUserAndGetId(clerk.user);
}