import { STORAGE_KEYS } from './constants';

// ==================== 기본 LocalStorage 추상화 ====================
export function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
    return null;
  }
}

export function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
  }
}

export function removeItem(key: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
  }
}

// ==================== 사용자 관련 ====================
export function getCurrentUser(): string | null {
  if (typeof window === 'undefined') return null;

  // Get plain string value without JSON parsing
  try {
    const currentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return currentUser || 'demo-user-id'; // fallback
  } catch (error) {
    console.error('Error getting current user:', error);
    return 'demo-user-id';
  }
}

export function setCurrentUser(userId: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, userId);
  } catch (error) {
    console.error('Error setting current user:', error);
  }
}

// ==================== 데이터 백업/복원 ====================
export function exportData(): string {
  const data: Record<string, any> = {};

  Object.values(STORAGE_KEYS).forEach((key) => {
    const value = getItem(key);
    if (value !== null) {
      data[key] = value;
    }
  });

  return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);

    Object.entries(data).forEach(([key, value]) => {
      if (Object.values(STORAGE_KEYS).includes(key as any)) {
        setItem(key, value);
      }
    });

    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
}

// ==================== 데이터 초기화 ====================
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    removeItem(key);
  });
}

export function clearUserData(userId: string): void {
  // 사용자별 데이터만 삭제
  const userKeys = [
    `${STORAGE_KEYS.USER_SETTINGS}_${userId}`,
    `${STORAGE_KEYS.DASHBOARD_SETTINGS}_${userId}`,
    `${STORAGE_KEYS.EMR_TEMPLATES}_${userId}`,
    `${STORAGE_KEYS.REFERRAL_TEMPLATES}_${userId}`,
  ];

  userKeys.forEach((key) => removeItem(key));
}
