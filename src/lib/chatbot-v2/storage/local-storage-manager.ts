/**
 * 챗봇 V2 localStorage 기본 매니저
 * Supabase 준비되면 쉽게 마이그레이션할 수 있도록 동일한 인터페이스 제공
 */

export interface StorageInterface<T> {
  get(key: string): T | null;
  set(key: string, value: T): void;
  remove(key: string): void;
  getAll(): Record<string, T>;
  clear(): void;
}

export class LocalStorageManager<T> implements StorageInterface<T> {
  private prefix: string;

  constructor(prefix: string = 'chatbotv2') {
    this.prefix = prefix;
  }

  private getFullKey(key: string): string {
    return `${this.prefix}_${key}`;
  }

  get(key: string): T | null {
    try {
      // 서버 사이드에서는 localStorage 사용 불가
      if (typeof window === 'undefined') {
        console.warn(`⚠️ 서버 환경에서 localStorage 접근 시도: ${key}`);
        return null;
      }
      
      const fullKey = this.getFullKey(key);
      const item = localStorage.getItem(fullKey);
      
      if (!item) return null;
      
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`❌ localStorage get 오류 (${key}):`, error);
      return null;
    }
  }

  set(key: string, value: T): void {
    // 서버 사이드에서는 localStorage 사용 불가
    if (typeof window === 'undefined') {
      console.warn(`⚠️ 서버 환경에서 localStorage set 시도: ${key}`);
      return;
    }
    
    const fullKey = this.getFullKey(key);
    const serialized = JSON.stringify(value);
    
    try {
      localStorage.setItem(fullKey, serialized);
      
      console.log(`💾 localStorage 저장 성공: ${key}`);
    } catch (error) {
      console.error(`❌ localStorage set 오류 (${key}):`, error);
      
      // 용량 초과 등의 경우 오래된 데이터 정리 시도
      if (error instanceof DOMException && error.code === 22) {
        this.cleanupOldData();
        
        // 재시도
        try {
          localStorage.setItem(fullKey, serialized);
        } catch (retryError) {
          console.error(`❌ localStorage 재시도 실패 (${key}):`, retryError);
          throw new Error(`스토리지 저장 실패: ${key}`);
        }
      } else {
        throw error;
      }
    }
  }

  remove(key: string): void {
    try {
      const fullKey = this.getFullKey(key);
      localStorage.removeItem(fullKey);
      
      console.log(`🗑️ localStorage 삭제 성공: ${key}`);
    } catch (error) {
      console.error(`❌ localStorage remove 오류 (${key}):`, error);
    }
  }

  getAll(): Record<string, T> {
    const result: Record<string, T> = {};
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const fullKey = localStorage.key(i);
        
        if (fullKey && fullKey.startsWith(`${this.prefix}_`)) {
          const key = fullKey.replace(`${this.prefix}_`, '');
          const value = this.get(key);
          
          if (value !== null) {
            result[key] = value;
          }
        }
      }
      
      return result;
    } catch (error) {
      console.error(`❌ localStorage getAll 오류:`, error);
      return {};
    }
  }

  clear(): void {
    try {
      const keysToRemove: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`${this.prefix}_`)) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      console.log(`🧹 localStorage 정리 완료: ${keysToRemove.length}개 항목 삭제`);
    } catch (error) {
      console.error(`❌ localStorage clear 오류:`, error);
    }
  }

  /**
   * 용량 초과 시 오래된 데이터 정리
   */
  private cleanupOldData(): void {
    console.log('📦 localStorage 용량 정리 시작...');
    
    try {
      const allData: Array<{ key: string; timestamp: number }> = [];
      
      // 타임스탬프가 있는 데이터 수집
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`${this.prefix}_`)) {
          try {
            const value = JSON.parse(localStorage.getItem(key) || '{}');
            const timestamp = value.updated_at || value.created_at || Date.now();
            
            allData.push({
              key,
              timestamp: new Date(timestamp).getTime()
            });
          } catch {
            // 파싱 실패한 데이터는 삭제 대상
            allData.push({ key, timestamp: 0 });
          }
        }
      }
      
      // 오래된 순으로 정렬
      allData.sort((a, b) => a.timestamp - b.timestamp);
      
      // 오래된 데이터 20% 삭제
      const deleteCount = Math.ceil(allData.length * 0.2);
      for (let i = 0; i < deleteCount; i++) {
        localStorage.removeItem(allData[i].key);
      }
      
      console.log(`🧹 정리 완료: ${deleteCount}개 항목 삭제`);
    } catch (error) {
      console.error('❌ 데이터 정리 실패:', error);
    }
  }

  /**
   * 현재 사용량 확인
   */
  getUsageInfo(): { used: number; total: number; percentage: number } {
    try {
      let used = 0;
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`${this.prefix}_`)) {
          const value = localStorage.getItem(key) || '';
          used += key.length + value.length;
        }
      }
      
      // localStorage 용량은 대략 5-10MB (브라우저별 상이)
      const total = 5 * 1024 * 1024; // 5MB 가정
      const percentage = (used / total) * 100;
      
      return { used, total, percentage };
    } catch (error) {
      console.error('❌ 사용량 확인 실패:', error);
      return { used: 0, total: 0, percentage: 0 };
    }
  }

  /**
   * 모든 키 목록 반환 (마이그레이션용)
   */
  getAllKeys(): string[] {
    try {
      const keys: string[] = [];
      
      // 서버 사이드에서는 localStorage 사용 불가
      if (typeof window === 'undefined') {
        return keys;
      }
      
      for (let i = 0; i < localStorage.length; i++) {
        const fullKey = localStorage.key(i);
        
        if (fullKey && fullKey.startsWith(`${this.prefix}_`)) {
          const key = fullKey.replace(`${this.prefix}_`, '');
          keys.push(key);
        }
      }
      
      return keys;
    } catch (error) {
      console.error(`❌ localStorage getAllKeys 오류:`, error);
      return [];
    }
  }

  /**
   * 백업 데이터 생성 (Supabase 마이그레이션용)
   */
  createBackup(): string {
    try {
      const allData = this.getAll();
      const backup = {
        version: '2.0',
        timestamp: new Date().toISOString(),
        data: allData
      };
      
      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      throw new Error('백업 생성에 실패했습니다');
    }
  }

  /**
   * 백업에서 데이터 복원
   */
  restoreFromBackup(backupData: string): void {
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.version || !backup.data) {
        throw new Error('잘못된 백업 형식입니다');
      }
      
      // 기존 데이터 백업
      const currentBackup = this.createBackup();
      
      try {
        // 새 데이터 복원
        Object.entries(backup.data).forEach(([key, value]) => {
          this.set(key, value as T);
        });
        
        console.log('✅ 백업 복원 완료');
      } catch (restoreError) {
        // 복원 실패 시 원래 데이터로 롤백
        console.error('❌ 복원 실패, 롤백 시도:', restoreError);
        this.restoreFromBackup(currentBackup);
        throw restoreError;
      }
    } catch (error) {
      console.error('❌ 백업 복원 실패:', error);
      throw new Error('백업 복원에 실패했습니다');
    }
  }
}

/**
 * 기본 스토리지 인스턴스
 */
export const createStorageManager = <T>(prefix: string) => {
  return new LocalStorageManager<T>(prefix);
};