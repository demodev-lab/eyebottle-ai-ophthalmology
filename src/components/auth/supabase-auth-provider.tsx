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

  const supabase = createClient();

  // Clerk 사용자와 Supabase 사용자 동기화
  const syncUser = useCallback(async () => {
    console.group('[SupabaseAuthProvider] Syncing user');
    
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
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_user_id', clerkUserId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (existingUser) {
        console.log('Found existing user:', existingUser.id);
        setSupabaseUser(existingUser);
      } else {
        // 새 사용자 생성
        console.log('Creating new user');
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            clerk_user_id: clerkUserId,
            email: clerkUser.primaryEmailAddress?.emailAddress || '',
            user_name: clerkUser.fullName || clerkUser.firstName || 'Unknown',
            is_approved: false,
          })
          .select()
          .single();

        if (createError) {
          throw createError;
        }

        console.log('Created new user:', newUser.id);
        setSupabaseUser(newUser);
      }
    } catch (err) {
      console.error('Error syncing user:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
      console.groupEnd();
    }
  }, [clerkUserId, clerkUser, supabase]);

  // Clerk 인증 상태 변경 시 동기화
  useEffect(() => {
    if (!clerkLoaded) return;

    syncUser();
  }, [clerkLoaded, clerkUserId, syncUser]);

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