'use client';

import { useUser } from '@clerk/nextjs';

export function useClerkUser() {
  const { isLoaded, isSignedIn, user } = useUser();
  
  return {
    isLoaded,
    isSignedIn,
    user,
    userId: user?.id || null,
    userEmail: user?.primaryEmailAddress?.emailAddress || null,
    userName: user?.fullName || user?.firstName || user?.username || 'User',
  };
}