// 사용자 관련 Supabase 함수들
import { createClient } from '@/utils/supabase/client';
import { User } from '@/types/database';
import { dbUserToUser, userToDBInsert } from '@/types/supabase-helpers';

// 현재 사용자 가져오기 (클라이언트 사이드)
export async function getCurrentUser(): Promise<User | null> {
  console.log('[Supabase Users] Getting current user');
  
  try {
    const supabase = createClient();
    
    // Clerk의 현재 사용자 정보 가져오기
    let clerkUserId: string | null = null;
    let clerkUserEmail: string | null = null;
    let clerkUserName: string | null = null;
    
    // 클라이언트 사이드에서 Clerk 사용자 정보 가져오기
    if (typeof window !== 'undefined') {
      const clerk = (window as any).Clerk;
      if (clerk?.user) {
        clerkUserId = clerk.user.id;
        clerkUserEmail = clerk.user.primaryEmailAddress?.emailAddress || null;
        clerkUserName = clerk.user.fullName || clerk.user.firstName || null;
      }
    }
    
    if (!clerkUserId) {
      console.log('[Supabase Users] No Clerk user found');
      return null;
    }
    
    // Supabase에서 사용자 조회
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        // 사용자가 없는 경우 - 새로 생성
        console.log('[Supabase Users] User not found, creating new user');
        const newUser = await createUser({
          email: clerkUserEmail || '',
          name: clerkUserName || '사용자',
        }, clerkUserId);
        return newUser;
      }
      console.error('[Supabase Users] Error fetching user:', error);
      return null;
    }
    
    return dbUserToUser(data);
  } catch (error) {
    console.error('[Supabase Users] Unexpected error:', error);
    return null;
  }
}

// 사용자 생성
export async function createUser(
  userData: Omit<User, 'id' | 'created_at' | 'updated_at'>,
  clerkUserId: string
): Promise<User | null> {
  console.log('[Supabase Users] Creating new user');
  
  try {
    const supabase = createClient();
    
    const insertData = userToDBInsert(userData, clerkUserId);
    
    const { data, error } = await supabase
      .from('users')
      .insert(insertData)
      .select()
      .single();
      
    if (error) {
      console.error('[Supabase Users] Error creating user:', error);
      return null;
    }
    
    console.log('[Supabase Users] User created successfully');
    return dbUserToUser(data);
  } catch (error) {
    console.error('[Supabase Users] Unexpected error:', error);
    return null;
  }
}

// 사용자 업데이트
export async function updateUser(
  userId: string,
  updates: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>
): Promise<User | null> {
  console.log('[Supabase Users] Updating user:', userId);
  
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('users')
      .update({
        user_name: updates.name,
        email: updates.email,
      })
      .eq('id', userId)
      .select()
      .single();
      
    if (error) {
      console.error('[Supabase Users] Error updating user:', error);
      return null;
    }
    
    console.log('[Supabase Users] User updated successfully');
    return dbUserToUser(data);
  } catch (error) {
    console.error('[Supabase Users] Unexpected error:', error);
    return null;
  }
}

// 사용자 ID로 조회
export async function getUserById(userId: string): Promise<User | null> {
  console.log('[Supabase Users] Getting user by ID:', userId);
  
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
      
    if (error) {
      console.error('[Supabase Users] Error fetching user:', error);
      return null;
    }
    
    return dbUserToUser(data);
  } catch (error) {
    console.error('[Supabase Users] Unexpected error:', error);
    return null;
  }
}

// 모든 사용자 조회 (관리자용)
export async function getUsers(): Promise<User[]> {
  console.log('[Supabase Users] Getting all users');
  
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error('[Supabase Users] Error fetching users:', error);
      return [];
    }
    
    return data.map(dbUserToUser);
  } catch (error) {
    console.error('[Supabase Users] Unexpected error:', error);
    return [];
  }
}