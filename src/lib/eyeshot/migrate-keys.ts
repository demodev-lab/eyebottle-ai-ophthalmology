import { STORAGE_KEYS } from './constants';

/**
 * 기존 전역 키에서 사용자별 키로 데이터 마이그레이션
 * 한 번만 실행되도록 보장
 */
export function migrateEyeShotKeys(userId: string): void {
  if (typeof window === 'undefined' || !userId) return;

  // 마이그레이션 완료 플래그 확인
  const migrationKey = `eyeshot_migration_completed_${userId}`;
  if (localStorage.getItem(migrationKey)) {
    return; // 이미 마이그레이션 완료
  }

  // 마이그레이션 대상 키 매핑
  const migrations = [
    {
      oldKey: 'eyeshot_user_settings',
      newKey: `${STORAGE_KEYS.USER_SETTINGS}${userId}`,
    },
    {
      oldKey: 'eyeshot_dashboard_settings',
      newKey: `${STORAGE_KEYS.DASHBOARD_SETTINGS}${userId}`,
    },
    {
      oldKey: 'eyeshot_emr_templates',
      newKey: `${STORAGE_KEYS.EMR_TEMPLATES}${userId}`,
    },
    {
      oldKey: 'eyeshot_referral_templates',
      newKey: `${STORAGE_KEYS.REFERRAL_TEMPLATES}${userId}`,
    },
    {
      oldKey: 'eyeshot_cost_settings',
      newKey: `${STORAGE_KEYS.COST_SETTINGS}${userId}`,
    },
    {
      oldKey: 'eyeshot_recent_filter',
      newKey: `${STORAGE_KEYS.RECENT_FILTER}${userId}`,
    },
    {
      oldKey: 'eyeshot_claim_history',
      newKey: `${STORAGE_KEYS.CLAIM_HISTORY}${userId}`,
    },
    {
      oldKey: 'eyeshot_insurance_rule_settings',
      newKey: `${STORAGE_KEYS.INSURANCE_RULE_SETTINGS}${userId}`,
    },
  ];

  let migrationCount = 0;

  // 각 키에 대해 마이그레이션 수행
  migrations.forEach(({ oldKey, newKey }) => {
    try {
      const oldData = localStorage.getItem(oldKey);
      const existingNewData = localStorage.getItem(newKey);

      // 전역 데이터가 있고 사용자 데이터가 없을 때만 마이그레이션
      if (oldData && !existingNewData) {
        localStorage.setItem(newKey, oldData);
        // 전역 키는 바로 삭제하지 않고 백업 유지 (안전을 위해)
        localStorage.setItem(`${oldKey}_backup`, oldData);
        localStorage.removeItem(oldKey);
        migrationCount++;
      }
    } catch (error) {
      console.error('Error migrating key:', error);
      // Silent fail - no console output
    }
  });

  // 마이그레이션 완료 표시
  localStorage.setItem(migrationKey, new Date().toISOString());
}

/**
 * 백업된 데이터 정리 (선택적)
 * 마이그레이션 후 충분한 시간이 지난 후 실행
 */
export function cleanupBackupKeys(): void {
  if (typeof window === 'undefined') return;

  const backupKeys = [
    'eyeshot_user_settings_backup',
    'eyeshot_dashboard_settings_backup',
    'eyeshot_emr_templates_backup',
    'eyeshot_referral_templates_backup',
    'eyeshot_cost_settings_backup',
    'eyeshot_recent_filter_backup',
    'eyeshot_claim_history_backup',
  ];

  backupKeys.forEach((key) => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
    }
  });
}

/**
 * 마이그레이션 상태 확인
 */
export function getMigrationStatus(userId: string): {
  completed: boolean;
  completedAt?: string;
  backupsExist: boolean;
} {
  if (typeof window === 'undefined')
    return { completed: false, backupsExist: false };

  const migrationKey = `eyeshot_migration_completed_${userId}`;
  const completedAt = localStorage.getItem(migrationKey);

  const backupKeys = [
    'eyeshot_user_settings_backup',
    'eyeshot_dashboard_settings_backup',
    'eyeshot_emr_templates_backup',
    'eyeshot_referral_templates_backup',
    'eyeshot_cost_settings_backup',
    'eyeshot_recent_filter_backup',
    'eyeshot_claim_history_backup',
  ];

  const backupsExist = backupKeys.some(
    (key) => localStorage.getItem(key) !== null,
  );

  return {
    completed: !!completedAt,
    completedAt: completedAt || undefined,
    backupsExist,
  };
}
