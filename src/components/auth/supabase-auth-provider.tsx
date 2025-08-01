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
    console.log('Environment:', process.env.NODE_ENV);
    console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    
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

    // 재시도 로직을 위한 변수
    let retries = 0;
    const maxRetries = 3;
    const retryDelay = 1000; // 1초

    const attemptSync = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setError(null);

        // Clerk user ID로 Supabase user 조회
        console.log(`Fetching user with clerk_user_id: ${clerkUserId} (attempt ${retries + 1})`);
        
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
              hint: fetchError.hint,
              url: process.env.NEXT_PUBLIC_SUPABASE_URL
            });
            
            // 네트워크 에러나 CORS 에러인 경우 재시도
            if (fetchError.message?.includes('Failed to fetch') || 
                fetchError.message?.includes('NetworkError') ||
                fetchError.message?.includes('CORS')) {
              throw new Error(`Network/CORS error: ${fetchError.message}`);
            }
            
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
            console.error('Create error details:', {
              code: createError.code,
              message: createError.message,
              details: createError.details,
              hint: createError.hint
            });
            throw createError;
          }

          console.log('Created new user:', newUser.id);
          setSupabaseUser(newUser);
        }
      } catch (err) {
        console.error(`Sync attempt ${retries + 1} failed:`, err);
        
        // 재시도 가능한 에러인지 확인
        if (retries < maxRetries - 1 && 
            (err instanceof Error && 
             (err.message.includes('Network') || 
              err.message.includes('CORS') ||
              err.message.includes('Failed to fetch')))) {
          retries++;
          console.log(`Retrying in ${retryDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          return attemptSync();
        }
        
        // 더 이상 재시도하지 않음
        console.error('Final error syncing user:', err);
        if (err && typeof err === 'object') {
          console.error('Final error details:', {
            message: (err as any).message,
            code: (err as any).code,
            details: (err as any).details,
            hint: (err as any).hint,
            stack: (err as any).stack
          });
        }
        setError(err as Error);
        throw err;
      }
    };

    try {
      await attemptSync();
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