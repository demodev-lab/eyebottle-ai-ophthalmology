'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { migrateEyeShotKeys } from '@/lib/eyeshot/migrate-keys';

export function EyeShotClientInit() {
  const { user } = useUser();

  useEffect(() => {
    if (user?.id) {
      // 마이그레이션 실행 (한 번만 실행됨)
      migrateEyeShotKeys(user.id);
    }
  }, [user?.id]);

  return null;
}
