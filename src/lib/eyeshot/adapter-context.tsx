'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { EyeShotDataAdapter, initializeAdapter } from './data-adapter';

interface AdapterContextValue {
  adapter: EyeShotDataAdapter | null;
  isLoading: boolean;
  error: Error | null;
}

const AdapterContext = createContext<AdapterContextValue>({
  adapter: null,
  isLoading: true,
  error: null
});

export interface EyeShotAdapterProviderProps {
  children: React.ReactNode;
  adapterType?: 'local' | 'supabase';
}

export function EyeShotAdapterProvider({ 
  children, 
  adapterType = 'local' 
}: EyeShotAdapterProviderProps) {
  const [adapter, setAdapter] = useState<EyeShotDataAdapter | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadAdapter = async () => {
      try {
        setIsLoading(true);
        setError(null);
        await initializeAdapter(adapterType);
        
        // Get the adapter after initialization
        const { getAdapter } = await import('./data-adapter');
        setAdapter(getAdapter());
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to initialize adapter'));
      } finally {
        setIsLoading(false);
      }
    };

    loadAdapter();
  }, [adapterType]);

  return (
    <AdapterContext.Provider value={{ adapter, isLoading, error }}>
      {children}
    </AdapterContext.Provider>
  );
}

export function useEyeShotAdapter(): EyeShotDataAdapter {
  const { adapter, isLoading, error } = useContext(AdapterContext);
  
  if (isLoading) {
    throw new Promise(() => {}); // Suspend component while loading
  }
  
  if (error) {
    throw error;
  }
  
  if (!adapter) {
    throw new Error('EyeShot data adapter not initialized');
  }
  
  return adapter;
}

// Optional: Hook for checking adapter status without throwing
export function useAdapterStatus() {
  return useContext(AdapterContext);
}
