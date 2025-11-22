/**
 * 사용량 제한 시스템 - 핵심 관리 클래스
 * Supabase 기반 일일 사용량 추적 및 제한
 */

import {
  incrementUserChatbotUsage,
  getUserChatbotConfig,
  type UsageIncrementResult,
} from '../../database/chatbot-supabase';

import {
  DailyUsageData,
  UsageCheckResult,
  UsageWarningLevel,
  UsageStats,
  DEFAULT_USAGE_CONFIG,
} from './types';

export class UsageManager {
  private readonly DAILY_LIMIT = DEFAULT_USAGE_CONFIG.DAILY_LIMIT;
  private readonly TIMEZONE = DEFAULT_USAGE_CONFIG.TIMEZONE;

  /**
   * Supabase UsageIncrementResult를 DailyUsageData로 변환
   */
  private convertUsageIncrementToDailyUsage(
    result: UsageIncrementResult,
    userId: string,
  ): DailyUsageData {
    const now = new Date();
    const today = this.getKoreanDateString();
    const resetTime = new Date(now);
    resetTime.setHours(24, 0, 0, 0); // 다음 날 자정으로 설정

    return {
      userId,
      count: result.usage_count,
      dailyLimit: result.daily_limit,
      date: today,
      resetAt: resetTime.toISOString(),
      lastUsed: now.toISOString(),
    };
  }

  /**
   * 기본 사용량 데이터 생성
   */
  private createDefaultUsage(userId: string): DailyUsageData {
    const now = new Date();
    const today = this.getKoreanDateString();
    const resetTime = new Date(now);
    resetTime.setHours(24, 0, 0, 0);

    return {
      userId,
      count: 0,
      dailyLimit: this.DAILY_LIMIT,
      date: today,
      resetAt: resetTime.toISOString(),
      lastUsed: now.toISOString(),
    };
  }

  /**
   * 한국 날짜 문자열 생성 (YYYY-MM-DD)
   */
  private getKoreanDateString(): string {
    const now = new Date();
    const koreanTime = new Date(now.getTime() + 9 * 60 * 60 * 1000); // UTC+9
    return koreanTime.toISOString().split('T')[0];
  }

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
        reason: canUse ? undefined : '일일 사용량 한도를 초과했습니다',
      };

      console.log(
        `✅ 사용량 체크 완료: ${usage.count}/${usage.dailyLimit} (${Math.round(
          usageRate * 100,
        )}%)`,
      );
      return result;
    } catch (error) {
      console.error('❌ 사용량 체크 실패:', error);

      // 에러 시 안전한 기본값 반환
      const defaultUsage = this.createDefaultUsage(userId);
      return {
        canUse: true,
        usage: defaultUsage,
        remaining: defaultUsage.dailyLimit,
        usageRate: 0,
        reason: undefined,
      };
    }
  }

  /**
   * 사용량 증가 (Supabase 함수 사용)
   */
  async incrementUsage(userId: string): Promise<UsageCheckResult> {
    console.log(`📈 사용량 증가 시작: ${userId}`);

    try {
      const result = await incrementUserChatbotUsage(userId);
      const usage = this.convertUsageIncrementToDailyUsage(result, userId);

      const canUse = result.allowed;
      const remaining = Math.max(0, result.daily_limit - result.usage_count);
      const usageRate = result.usage_count / result.daily_limit;

      const checkResult: UsageCheckResult = {
        canUse,
        usage,
        remaining,
        usageRate,
        reason: canUse ? undefined : '일일 사용량 한도를 초과했습니다',
      };

      if (canUse) {
        console.log(
          `✅ 사용량 증가 완료: ${result.usage_count}/${result.daily_limit}`,
        );
      } else {
        console.warn(
          `⚠️ 사용량 한도 초과: ${result.usage_count}/${result.daily_limit}`,
        );
      }

      return checkResult;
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
      const userData = await getUserChatbotConfig(userId);
      const config = userData?.config;

      if (!config) {
        return this.createDefaultUsage(userId);
      }

      return this.convertUsageIncrementToDailyUsage(
        {
          allowed: config.daily_usage_count < config.daily_limit,
          usage_count: config.daily_usage_count,
          daily_limit: config.daily_limit,
        },
        userId,
      );
    } catch (error) {
      console.error('❌ 현재 사용량 조회 실패:', error);
      return this.createDefaultUsage(userId);
    }
  }

  /**
   * 경고 레벨 계산
   */
  getWarningLevel(usageRate: number): UsageWarningLevel {
    if (usageRate >= 1.0) return UsageWarningLevel.EXCEEDED;
    if (usageRate >= 0.95) return UsageWarningLevel.CRITICAL;
    if (usageRate >= 0.8) return UsageWarningLevel.WARNING;
    return UsageWarningLevel.SAFE;
  }

  /**
   * 사용량 통계 조회
   */
  async getUsageStats(userId: string): Promise<UsageStats> {
    try {
      const usage = await this.getCurrentUsage(userId);
      const usageRate = usage.count / usage.dailyLimit;
      const warningLevel = this.getWarningLevel(usageRate);

      return {
        current: usage,
        warningLevel,
        averageDaily: usage.count, // 현재는 당일 사용량만 반환
        peakUsage: usage.count,
        totalUsage: usage.count,
        resetTime: usage.resetAt,
      };
    } catch (error) {
      console.error('❌ 사용량 통계 조회 실패:', error);

      const defaultUsage = this.createDefaultUsage(userId);
      return {
        current: defaultUsage,
        warningLevel: UsageWarningLevel.SAFE,
        averageDaily: 0,
        peakUsage: 0,
        totalUsage: 0,
        resetTime: defaultUsage.resetAt,
      };
    }
  }

  /**
   * 사용량 히스토리 조회 (현재는 당일만)
   */
  async getUsageHistory(
    userId: string,
    _days: number = 7,
  ): Promise<DailyUsageData[]> {
    try {
      const currentUsage = await this.getCurrentUsage(userId);
      return [currentUsage];
    } catch (error) {
      console.error('❌ 사용량 히스토리 조회 실패:', error);
      return [];
    }
  }

  /**
   * 잔여 사용량 계산
   */
  async getRemainingUsage(userId: string): Promise<number> {
    try {
      const usage = await this.getCurrentUsage(userId);
      return Math.max(0, usage.dailyLimit - usage.count);
    } catch (error) {
      console.error('❌ 잔여 사용량 계산 실패:', error);
      return this.DAILY_LIMIT;
    }
  }

  /**
   * 사용량 초기화 (테스트용 - 실제로는 pg_cron이 자동 처리)
   */
  async resetUsage(userId: string): Promise<boolean> {
    try {
      console.log(
        `🔄 사용량 초기화 요청: ${userId} (실제로는 pg_cron이 자동 처리)`,
      );
      // Supabase에서는 pg_cron이 자동으로 처리하므로 여기서는 로그만 출력
      return true;
    } catch (error) {
      console.error('❌ 사용량 초기화 실패:', error);
      return false;
    }
  }

  /**
   * 사용 가능 여부 확인 (빠른 체크)
   */
  async canUse(userId: string): Promise<boolean> {
    try {
      const checkResult = await this.checkUsageLimit(userId);
      return checkResult.canUse;
    } catch (error) {
      console.error('❌ 사용 가능 여부 확인 실패:', error);
      // 에러 시 안전하게 사용 허용
      return true;
    }
  }

  /**
   * 사용량 한도 업데이트 (현재는 Supabase 테이블 직접 수정 필요)
   */
  async updateDailyLimit(userId: string, newLimit: number): Promise<boolean> {
    try {
      console.log(
        `📊 사용량 한도 업데이트 요청: ${userId} -> ${newLimit} (DB에서 직접 수정 필요)`,
      );
      // 실제 구현은 Supabase 테이블 직접 업데이트 필요
      return true;
    } catch (error) {
      console.error('❌ 사용량 한도 업데이트 실패:', error);
      return false;
    }
  }

  /**
   * 사용량 경고 메시지 생성
   */
  getUsageMessage(
    usage: DailyUsageData,
    warningLevel: UsageWarningLevel,
  ): string {
    const usageRate = Math.round((usage.count / usage.dailyLimit) * 100);

    switch (warningLevel) {
      case UsageWarningLevel.EXCEEDED:
        return `일일 사용량 한도를 초과했습니다. (${usage.count}/${usage.dailyLimit})`;
      case UsageWarningLevel.CRITICAL:
        return `사용량이 ${usageRate}%에 도달했습니다. 곧 한도에 도달합니다.`;
      case UsageWarningLevel.WARNING:
        return `사용량이 ${usageRate}%입니다. 주의하세요.`;
      case UsageWarningLevel.SAFE:
        return `사용량: ${usage.count}/${usage.dailyLimit} (${usageRate}%)`;
      default:
        return `현재 사용량: ${usage.count}/${usage.dailyLimit}`;
    }
  }

  /**
   * 다음 초기화 시간 계산
   */
  getNextResetTime(): Date {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0); // 다음 날 자정
    return tomorrow;
  }

  /**
   * 사용량 요약 정보
   */
  async getUsageSummary(userId: string): Promise<{
    current: number;
    limit: number;
    remaining: number;
    percentage: number;
    warningLevel: UsageWarningLevel;
    nextReset: string;
    message: string;
  }> {
    try {
      const usage = await this.getCurrentUsage(userId);
      const remaining = Math.max(0, usage.dailyLimit - usage.count);
      const percentage = Math.round((usage.count / usage.dailyLimit) * 100);
      const warningLevel = this.getWarningLevel(usage.count / usage.dailyLimit);
      const message = this.getUsageMessage(usage, warningLevel);
      const nextReset = this.getNextResetTime().toISOString();

      return {
        current: usage.count,
        limit: usage.dailyLimit,
        remaining,
        percentage,
        warningLevel,
        nextReset,
        message,
      };
    } catch (error) {
      console.error('❌ 사용량 요약 조회 실패:', error);

      return {
        current: 0,
        limit: this.DAILY_LIMIT,
        remaining: this.DAILY_LIMIT,
        percentage: 0,
        warningLevel: UsageWarningLevel.SAFE,
        nextReset: this.getNextResetTime().toISOString(),
        message: '사용량 정보를 가져올 수 없습니다.',
      };
    }
  }
}

/**
 * 사용량 매니저 싱글톤 인스턴스
 */
export const usageManager = new UsageManager();

/**
 * 사용량 매니저 인스턴스 반환 (API route에서 사용)
 */
export function getUsageManager(): UsageManager {
  return usageManager;
}
