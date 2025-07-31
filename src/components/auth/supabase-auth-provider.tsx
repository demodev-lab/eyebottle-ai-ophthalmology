'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { createClient } from '@/utils/supabase/client';
import type { Tables } from '@/types/supabase';

type User = Tables<'users'>;

interface SupabaseAuthContextType {
  supabaseUser: User | null;
  isLoading: boolean;
  error: Error | null;
  refreshUser: () => Promise<void>;
}

const SupabaseAuthContext = createContext<SupabaseAuthContextType>({
  supabaseUser: null,
  isLoading: true,
  error: null,
  refreshUser: async () => {},
});

export function SupabaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoaded: clerkLoaded, userId: clerkUserId } = useAuth();
  const { user: clerkUser } = useUser();
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const [supabase, setSupabase] = useState<ReturnType<typeof createClient> | null>(null);
  
  // Supabase 클라이언트 초기화
  useEffect(() => {
    try {
      const client = createClient();
      setSupabase(client);
    } catch (error) {
      console.error('[SupabaseAuthProvider] Failed to create Supabase client:', error);
      setError(error as Error);
      setIsLoading(false);
    }
  }, []);

  // Clerk 사용자와 Supabase 사용자 동기화
  const syncUser = useCallback(async () => {
    console.group('[SupabaseAuthProvider] Syncing user');
    
    if (!supabase) {
      console.log('Supabase client not initialized');
      console.groupEnd();
      return;
    }
    
    if (!clerkUserId || !clerkUser) {
      console.log('No Clerk user found');
      setSupabaseUser(null);
      setIsLoading(false);
      console.groupEnd();
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Clerk user ID로 Supabase user 조회
      console.log('Fetching user with clerk_user_id:', clerkUserId);
      
      // 먼저 연결 테스트
      const { data: _testData, error: testError } = await supabase
        .from('users')
        .select('id')
        .limit(1);
      
      if (testError) {
        console.error('Supabase connection test failed:', testError);
      } else {
        console.log('Supabase connection test passed');
      }
      
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_user_id', clerkUserId)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          // No rows returned - user doesn't exist yet
          console.log('User not found, will create new user');
        } else {
          console.error('Error fetching user:', fetchError);
          console.error('Error details:', {
            code: fetchError.code,
            message: fetchError.message,
            details: fetchError.details,
            hint: fetchError.hint
          });
          throw fetchError;
        }
      }

      if (existingUser) {
        console.log('Found existing user:', existingUser.id);
        setSupabaseUser(existingUser);
      } else {
        // 새 사용자 생성
        console.log('Creating new user');
        const userData = {
          clerk_user_id: clerkUserId,
          email: clerkUser.primaryEmailAddress?.emailAddress || '',
          user_name: clerkUser.fullName || clerkUser.firstName || 'Unknown',
          is_approved: false,
        };
        console.log('User data to insert:', userData);
        
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert(userData)
          .select()
          .single();

        if (createError) {
          console.error('Error creating user:', createError);
          throw createError;
        }

        console.log('Created new user:', newUser.id);
        setSupabaseUser(newUser);
      }
    } catch (err) {
      console.error('Error syncing user:', err);
      // 더 자세한 에러 정보 로깅
      if (err && typeof err === 'object') {
        console.error('Error details:', {
          message: (err as any).message,
          code: (err as any).code,
          details: (err as any).details,
          hint: (err as any).hint,
          stack: (err as any).stack
        });
      }
      setError(err as Error);
    } finally {
      setIsLoading(false);
      console.groupEnd();
    }
  }, [clerkUserId, clerkUser, supabase]);

  // Clerk 인증 상태 변경 시 동기화
  useEffect(() => {
    if (!clerkLoaded || !supabase) return;

    syncUser();
  }, [clerkLoaded, clerkUserId, supabase, syncUser]);

  const refreshUser = async () => {
    await syncUser();
  };

  return (
    <SupabaseAuthContext.Provider
      value={{
        supabaseUser,
        isLoading,
        error,
        refreshUser,
      }}
    >
      {children}
    </SupabaseAuthContext.Provider>
  );
}

export function useSupabaseAuth() {
  const context = useContext(SupabaseAuthContext);
  if (!context) {
    throw new Error(
      'useSupabaseAuth must be used within a SupabaseAuthProvider'
    );
  }
  return context;
}