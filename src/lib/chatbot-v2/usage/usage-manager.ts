/**
 * 사용량 제한 시스템 - 핵심 관리 클래스
 * localStorage 기반 일일 사용량 추적 및 제한
 */

import {
  DailyUsageData,
  UsageCheckResult,
  UsageWarningLevel,
  UsageStats,
  USAGE_STORAGE_KEYS,
  DEFAULT_USAGE_CONFIG
} from './types';

export class UsageManager {
  private readonly DAILY_LIMIT = DEFAULT_USAGE_CONFIG.DAILY_LIMIT;
  private readonly TIMEZONE = DEFAULT_USAGE_CONFIG.TIMEZONE;
  
  // 서버사이드 임시 메모리 저장소 (Supabase 마이그레이션 전까지)
  private memoryStorage: Map<string, DailyUsageData> = new Map();

  /**
   * 사용량 제한 체크
   */
  async checkUsageLimit(userId: string): Promise<UsageCheckResult> {
    console.log(`🔍 사용량 체크 시작: ${userId}`);
    
    try {
      const usage = await this.getCurrentUsage(userId);
      const canUse = usage.count < usage.dailyLimit;
      const remaining = Math.max(0, usage.dailyLimit - usage.count);
      const usageRate = usage.count / usage.dailyLimit;

      const result: UsageCheckResult = {
        canUse,
        usage,
        remaining,
        usageRate,
        reason: canUse ? undefined : '일일 사용량 한도를 초과했습니다'
      };

      console.log(`✅ 사용량 체크 완료: ${usage.count}/${usage.dailyLimit} (${Math.round(usageRate * 100)}%)`);
      return result;
      
    } catch (error) {
      console.error('❌ 사용량 체크 실패:', error);
      
      // 에러 시 안전한 기본값 반환
      const defaultUsage = this.createDefaultUsage(userId);
      return {
        canUse: true,
        usage: defaultUsage,
        remaining: this.DAILY_LIMIT,
        usageRate: 0,
        reason: undefined
      };
    }
  }

  /**
   * 사용량 증가
   */
  async incrementUsage(userId: string): Promise<DailyUsageData> {
    console.log(`📈 사용량 증가: ${userId}`);
    
    try {
      const usage = await this.getCurrentUsage(userId);
      
      if (usage.count >= usage.dailyLimit) {
        console.warn(`⚠️ 사용량 한도 초과 시도: ${usage.count}/${usage.dailyLimit}`);
        throw new Error('일일 사용량 한도를 초과했습니다');
      }

      const updatedUsage: DailyUsageData = {
        ...usage,
        count: usage.count + 1,
        lastUsed: new Date().toISOString()
      };

      await this.saveUsage(userId, updatedUsage);
      
      console.log(`✅ 사용량 증가 완료: ${updatedUsage.count}/${updatedUsage.dailyLimit}`);
      return updatedUsage;
      
    } catch (error) {
      console.error('❌ 사용량 증가 실패:', error);
      throw error;
    }
  }

  /**
   * 현재 사용량 조회
   */
  async getCurrentUsage(userId: string): Promise<DailyUsageData> {
    try {
      const today = this.getKoreanDateString();
      const stored = this.getStoredUsage(userId);

      // 저장된 데이터가 없거나 날짜가 다르면 새로 생성
      if (!stored || stored.date !== today) {
        console.log(`🆕 새로운 일일 사용량 데이터 생성: ${userId}, ${today}`);
        const newUsage = this.createDefaultUsage(userId);
        await this.saveUsage(userId, newUsage);
        return newUsage;
      }

      // 자정 초기화 체크
      if (this.shouldReset(stored)) {
        console.log(`🔄 자정 초기화: ${userId}`);
        const resetUsage = this.createDefaultUsage(userId);
        await this.saveUsage(userId, resetUsage);
        return resetUsage;
      }

      return stored;
      
    } catch (error) {
      console.error('❌ 사용량 조회 실패:', error);
      return this.createDefaultUsage(userId);
    }
  }

  /**
   * 사용량 경고 레벨 계산
   */
  getWarningLevel(usageRate: number): UsageWarningLevel {
    if (usageRate >= 1.0) return UsageWarningLevel.EXCEEDED;
    if (usageRate >= DEFAULT_USAGE_CONFIG.CRITICAL_THRESHOLD) return UsageWarningLevel.CRITICAL;
    if (usageRate >= DEFAULT_USAGE_CONFIG.WARNING_THRESHOLD) return UsageWarningLevel.WARNING;
    return UsageWarningLevel.SAFE;
  }

  /**
   * 사용량 통계 계산
   */
  async getUsageStats(userId: string): Promise<UsageStats> {
    try {
      const history = this.getUsageHistory(userId);
      
      if (history.length === 0) {
        return {
          totalUsage: 0,
          dailyAverage: 0,
          maxUsage: 0,
          daysSinceFirstUse: 0,
          limitReachedCount: 0
        };
      }

      const totalUsage = history.reduce((sum, day) => sum + day.count, 0);
      const maxUsage = Math.max(...history.map(day => day.count));
      const limitReachedCount = history.filter(day => day.count >= day.dailyLimit).length;
      
      return {
        totalUsage,
        dailyAverage: totalUsage / history.length,
        maxUsage,
        daysSinceFirstUse: history.length,
        limitReachedCount
      };
      
    } catch (error) {
      console.error('❌ 사용량 통계 계산 실패:', error);
      return {
        totalUsage: 0,
        dailyAverage: 0,
        maxUsage: 0,
        daysSinceFirstUse: 0,
        limitReachedCount: 0
      };
    }
  }

  /**
   * 수동 사용량 초기화 (관리자용)
   */
  async resetDailyUsage(userId: string): Promise<DailyUsageData> {
    console.log(`🔄 수동 사용량 초기화: ${userId}`);
    
    const resetUsage = this.createDefaultUsage(userId);
    await this.saveUsage(userId, resetUsage);
    
    console.log(`✅ 사용량 초기화 완료: ${userId}`);
    return resetUsage;
  }

  /**
   * 기본 사용량 데이터 생성
   */
  private createDefaultUsage(userId: string): DailyUsageData {
    const now = new Date();
    const today = this.getKoreanDateString();
    const resetAt = this.getNextResetTime();

    return {
      userId,
      date: today,
      count: 0,
      lastUsed: now.toISOString(),
      resetAt: resetAt.toISOString(),
      dailyLimit: this.DAILY_LIMIT
    };
  }

  /**
   * 한국 시간 기준 날짜 문자열 생성
   */
  private getKoreanDateString(): string {
    const now = new Date();
    // 한국 시간대로 변환하여 날짜 문자열 생성
    const koreanDateString = now.toLocaleDateString('en-CA', { 
      timeZone: this.TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }); // en-CA locale은 YYYY-MM-DD 형식 반환
    return koreanDateString;
  }

  /**
   * 다음 초기화 시간 계산 (한국 시간 자정)
   */
  private getNextResetTime(): Date {
    const now = new Date();
    
    // 한국 시간으로 내일 자정 계산
    // UTC 기준으로 한국 시간 자정은 전날 15:00 (UTC+9)
    const tomorrow = new Date(now);
    tomorrow.setUTCHours(15, 0, 0, 0); // UTC 15:00 = KST 00:00
    
    // 만약 현재 시간이 이미 오늘의 초기화 시간을 지났다면, 다음날로 설정
    if (tomorrow <= now) {
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    }
    
    return tomorrow;
  }

  /**
   * 초기화 필요 여부 체크
   */
  private shouldReset(usage: DailyUsageData): boolean {
    const now = new Date();
    const resetTime = new Date(usage.resetAt);
    return now >= resetTime;
  }

  /**
   * 사용량 데이터 조회 (localStorage 또는 메모리)
   */
  private getStoredUsage(userId: string): DailyUsageData | null {
    try {
      // 클라이언트사이드: localStorage 사용
      if (typeof window !== 'undefined') {
        const key = `${USAGE_STORAGE_KEYS.DAILY_USAGE}_${userId}`;
        const stored = localStorage.getItem(key);
        
        if (!stored) return null;
        
        return JSON.parse(stored) as DailyUsageData;
      }
      
      // 서버사이드: 메모리 저장소 사용
      const memoryKey = `${userId}_${this.getKoreanDateString()}`;
      return this.memoryStorage.get(memoryKey) || null;
      
    } catch (error) {
      console.error('❌ 사용량 조회 실패:', error);
      return null;
    }
  }

  /**
   * 사용량 데이터 저장 (localStorage 또는 메모리)
   */
  private async saveUsage(userId: string, usage: DailyUsageData): Promise<void> {
    try {
      // 클라이언트사이드: localStorage 사용
      if (typeof window !== 'undefined') {
        const key = `${USAGE_STORAGE_KEYS.DAILY_USAGE}_${userId}`;
        localStorage.setItem(key, JSON.stringify(usage));
        
        // 히스토리도 저장
        this.saveUsageHistory(userId, usage);
        return;
      }
      
      // 서버사이드: 메모리 저장소 사용
      const memoryKey = `${userId}_${usage.date}`;
      this.memoryStorage.set(memoryKey, usage);
      
      console.log(`💾 메모리 저장소에 사용량 저장: ${memoryKey} -> ${usage.count}/${usage.dailyLimit}`);
      
    } catch (error) {
      console.error('❌ 사용량 저장 실패:', error);
      throw error;
    }
  }

  /**
   * 사용량 히스토리 저장
   */
  private saveUsageHistory(userId: string, usage: DailyUsageData): void {
    try {
      const historyKey = `${USAGE_STORAGE_KEYS.USAGE_HISTORY}_${userId}`;
      const history = this.getUsageHistory(userId);
      
      // 같은 날짜의 기존 기록 제거
      const updatedHistory = history.filter(h => h.date !== usage.date);
      updatedHistory.push(usage);
      
      // 최근 30일만 보관
      const recentHistory = updatedHistory
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 30);
      
      localStorage.setItem(historyKey, JSON.stringify(recentHistory));
      
    } catch (error) {
      console.error('❌ 사용량 히스토리 저장 실패:', error);
    }
  }

  /**
   * 사용량 히스토리 조회
   */
  private getUsageHistory(userId: string): DailyUsageData[] {
    try {
      if (typeof window === 'undefined') return [];
      
      const historyKey = `${USAGE_STORAGE_KEYS.USAGE_HISTORY}_${userId}`;
      const stored = localStorage.getItem(historyKey);
      
      if (!stored) return [];
      
      return JSON.parse(stored) as DailyUsageData[];
      
    } catch (error) {
      console.error('❌ 사용량 히스토리 조회 실패:', error);
      return [];
    }
  }
}

/**
 * 싱글톤 인스턴스
 */
let usageManagerInstance: UsageManager | null = null;

/**
 * UsageManager 인스턴스 가져오기
 */
export function getUsageManager(): UsageManager {
  if (!usageManagerInstance) {
    usageManagerInstance = new UsageManager();
  }
  return usageManagerInstance;
}