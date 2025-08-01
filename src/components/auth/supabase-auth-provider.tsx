'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { createClient } from '@/utils/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

interface SupabaseAuthContextType {
  supabase: SupabaseClient<Database> | null;
  isLoading: boolean;
}

const SupabaseAuthContext = createContext<SupabaseAuthContextType>({
  supabase: null,
  isLoading: true,
});

export function SupabaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoaded: clerkLoaded } = useAuth();
  const [supabase, setSupabase] = useState<SupabaseClient<Database> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Supabase 클라이언트 초기화
  useEffect(() => {
    if (!clerkLoaded) return;

    try {
      console.log('[SupabaseAuthProvider] Creating Supabase client with Third Party Auth');
      const client = createClient();
      setSupabase(client);
    } catch (error) {
      console.error('[SupabaseAuthProvider] Failed to create Supabase client:', error);
    } finally {
      setIsLoading(false);
    }
  }, [clerkLoaded]);

  return (
    <SupabaseAuthContext.Provider
      value={{
        supabase,
        isLoading,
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