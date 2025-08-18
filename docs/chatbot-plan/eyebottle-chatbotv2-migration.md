## 🚨🚨🚨 필수 확인 사항 - 최우선 준수 🚨🚨🚨

### ⏰ 한국 현재 시간 확인 (필수)
- **명령어**: `TZ='Asia/Seoul' date '+%Y-%m-%d %H:%M:%S %Z'`
- **주의**: AI의 학습 데이터는 과거 시점이므로 항상 실제 시간 확인 필요

### 📝 문서 업데이트 규칙
- 프로젝트 업데이트 시: 이전 불필요 내용 삭제 → 완료 처리 → 최신 상황 기록
- 날짜 기록: 반드시 한국 시간(KST) 기준으로 작성

### 🧠 복잡한 작업 처리
- **필수 도구**: `mcp__context7__`, `mcp__sequential-thinking__`, `mcp__supabase__`, 공식 문서 검색
- **진행 순서**: 계획 수립 → 검증 → 실행


# 아이보틀 챗봇 V2 - localStorage to Supabase 마이그레이션 계획

## 📋 개요

### 목표
- localStorage 기반 데이터 저장을 Supabase PostgreSQL로 완전 마이그레이션
- 데이터 영속성, 동시성, 확장성 확보
- Clerk 인증과 Supabase RLS 통합
- 실시간 동기화 및 백업 체계 구축

### 현재 상태 (2025-08-18)
- **완료율**: localStorage 구현 98%, Supabase 기본 스키마 생성 완료
- **대상 데이터**: 시스템 설정, 사용자 예시, 사용량 추적
- **사용자 규모**: 예상 1,00+ 사용자

## 🔄 현재 상태 vs 목표 상태

### 현재 (localStorage)
```typescript
// 데이터 구조
- chatbotv2_config_default: 시스템 설정 (직접 텍스트 저장)
- chatbotv2_examples_{userId}: 사용자별 예시 배열
- chatbotv2_usage_{userId}: 일일 사용량 데이터
- chatbotv2_provider_default: 제공자 설정

// 문제점
- 브라우저 의존적 (5-10MB 제한)
- 서버사이드 렌더링 불가
- 동시성 문제
- 백업/복구 어려움
```

### 목표 (Supabase)
```typescript
// 테이블 구조
- chatbot_system_config: 중앙 관리 시스템 설정
- chatbot_user_examples: 사용자별 예시 (RLS 적용)
- chatbot_usage_logs: 사용량 로그 (신규)
- chatbot_providers: API 제공자 설정

// 장점
- 무제한 저장 공간
- 서버사이드 지원
- 실시간 동기화
- 자동 백업
```

## 📊 데이터 매핑 전략

### 1. 시스템 설정 매핑
```sql
-- localStorage의 직접 텍스트 → Supabase 파일 경로 시스템
-- 향후 직접 텍스트 저장으로 전환 예정

ALTER TABLE chatbot_system_config
ADD COLUMN IF NOT EXISTS system_prompt_text TEXT,
ADD COLUMN IF NOT EXISTS medical_criteria_json JSONB;

-- 마이그레이션 시 파일 경로와 텍스트 모두 저장
```

### 2. 사용자 예시 매핑
```sql
-- localStorage 구조와 거의 동일
-- title, tags 필드 추가 필요

ALTER TABLE chatbot_user_examples
ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '제목 없음',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
```

### 3. 사용량 추적 신규 테이블
```sql
CREATE TABLE IF NOT EXISTS chatbot_usage_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  action_type TEXT NOT NULL, -- 'chat_request', 'example_save' 등
  request_data JSONB,
  response_data JSONB,
  tokens_used INTEGER,
  provider_used TEXT,
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- 인덱스
  INDEX idx_usage_user_date (user_id, created_at DESC),
  INDEX idx_usage_daily (user_id, DATE(created_at AT TIME ZONE 'Asia/Seoul'))
);

-- RLS 정책
ALTER TABLE chatbot_usage_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own usage logs"
  ON chatbot_usage_logs FOR SELECT
  TO authenticated
  USING (auth.uid()::text = user_id);

CREATE POLICY "Service role can manage all logs"
  ON chatbot_usage_logs FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);
```

## 🛠️ 기술 구현

### Phase 1: Supabase 래퍼 클래스

#### 1. 시스템 설정 스토리지
```typescript
// src/lib/chatbot-v2/storage/supabase/system-config-storage.ts
import { createClient } from '@/utils/supabase/client';

export class SupabaseSystemConfigStorage implements StorageInterface<ChatbotV2SystemConfig> {
  private supabase = createClient();
  
  async getSystemConfig(): Promise<ChatbotV2SystemConfig> {
    const { data, error } = await this.supabase
      .from('chatbot_system_config')
      .select('*')
      .eq('is_active', true)
      .single();
    
    if (error) {
      console.error('시스템 설정 조회 실패:', error);
      // 폴백: localStorage 사용
      return systemConfigStorage.getSystemConfig();
    }
    
    // 파일 경로를 실제 텍스트로 변환 (임시)
    return this.transformToLocalFormat(data);
  }
  
  private transformToLocalFormat(dbConfig: any): ChatbotV2SystemConfig {
    return {
      id: dbConfig.id,
      name: dbConfig.name,
      description: dbConfig.description,
      system_prompt: dbConfig.system_prompt_text || this.loadFromFile(dbConfig.system_prompt_path),
      medical_criteria: dbConfig.medical_criteria_json || this.loadMedicalCriteria(dbConfig.medical_criteria_paths),
      is_active: dbConfig.is_active,
      created_at: dbConfig.created_at,
      updated_at: dbConfig.updated_at
    };
  }
}
```

#### 2. 사용자 예시 스토리지
```typescript
// src/lib/chatbot-v2/storage/supabase/examples-storage.ts
export class SupabaseExamplesStorage {
  private supabase = createClient();
  
  async getUserExamples(userId: string): Promise<ChatbotV2UserExample[]> {
    const { data, error } = await this.supabase
      .from('chatbot_user_examples')
      .select('*')
      .eq('user_id', userId)
      .order('order_index', { ascending: true });
    
    if (error) {
      console.error('예시 조회 실패:', error);
      return examplesStorage.getUserExamples(userId); // 폴백
    }
    
    return data.map(this.transformExample);
  }
  
  async addExample(userId: string, example: ExampleInput): Promise<ChatbotV2UserExample> {
    const { data, error } = await this.supabase
      .from('chatbot_user_examples')
      .insert({
        user_id: userId,
        ...example
      })
      .select()
      .single();
    
    if (error) throw error;
    
    // localStorage도 동시 업데이트 (동기화)
    examplesStorage.addExample(userId, example);
    
    return this.transformExample(data);
  }
  
  private transformExample(dbExample: any): ChatbotV2UserExample {
    return {
      ...dbExample,
      tags: dbExample.tags || [],
      title: dbExample.title || '제목 없음'
    };
  }
}
```

#### 3. 사용량 매니저
```typescript
// src/lib/chatbot-v2/storage/supabase/usage-manager.ts
export class SupabaseUsageManager {
  private supabase = createClient();
  private readonly DAILY_LIMIT = 50;
  private readonly TIMEZONE = 'Asia/Seoul';
  
  async checkUsageLimit(userId: string): Promise<UsageCheckResult> {
    const today = this.getKoreanDateString();
    const tomorrow = this.getTomorrowKoreanDateString();
    
    // 오늘의 사용량 집계
    const { count, error } = await this.supabase
      .from('chatbot_usage_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', `${today}T00:00:00+09:00`)
      .lt('created_at', `${tomorrow}T00:00:00+09:00`);
    
    if (error) {
      console.error('사용량 체크 실패:', error);
      // 폴백: localStorage 사용
      return getUsageManager().checkUsageLimit(userId);
    }
    
    const usage = count || 0;
    const canUse = usage < this.DAILY_LIMIT;
    
    return {
      canUse,
      usage: {
        userId,
        date: today,
        count: usage,
        dailyLimit: this.DAILY_LIMIT,
        lastUsed: new Date().toISOString(),
        resetAt: this.getNextResetTime().toISOString()
      },
      remaining: Math.max(0, this.DAILY_LIMIT - usage),
      usageRate: usage / this.DAILY_LIMIT,
      reason: canUse ? undefined : '일일 사용량 한도를 초과했습니다'
    };
  }
  
  async incrementUsage(userId: string, actionData?: any): Promise<DailyUsageData> {
    // 사용량 로그 기록
    const { error } = await this.supabase
      .from('chatbot_usage_logs')
      .insert({
        user_id: userId,
        action_type: 'chat_request',
        request_data: actionData?.request,
        response_data: actionData?.response,
        tokens_used: actionData?.tokens,
        provider_used: actionData?.provider,
        success: true
      });
    
    if (error) {
      console.error('사용량 기록 실패:', error);
      // 폴백: localStorage 사용
      return getUsageManager().incrementUsage(userId);
    }
    
    return this.getCurrentUsage(userId);
  }
  
  private getKoreanDateString(): string {
    return new Date().toLocaleDateString('en-CA', {
      timeZone: this.TIMEZONE
    });
  }
  
  private getNextResetTime(): Date {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setUTCHours(15, 0, 0, 0); // UTC 15:00 = KST 00:00
    
    if (tomorrow <= now) {
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    }
    
    return tomorrow;
  }
}
```

### Phase 2: 스토리지 팩토리 패턴

```typescript
// src/lib/chatbot-v2/storage/storage-factory.ts
export enum StorageMode {
  LOCAL_STORAGE = 'localStorage',
  SUPABASE = 'supabase',
  HYBRID = 'hybrid' // 동시 사용 (마이그레이션 중)
}

export class StorageFactory {
  private static mode: StorageMode = this.getStorageMode();
  
  private static getStorageMode(): StorageMode {
    if (typeof window === 'undefined') {
      // 서버사이드: 항상 Supabase
      return StorageMode.SUPABASE;
    }
    
    // 클라이언트: 환경변수 또는 Feature Flag 확인
    const useSupabase = process.env.NEXT_PUBLIC_USE_SUPABASE === 'true';
    const migrationMode = process.env.NEXT_PUBLIC_MIGRATION_MODE === 'true';
    
    if (migrationMode) return StorageMode.HYBRID;
    if (useSupabase) return StorageMode.SUPABASE;
    return StorageMode.LOCAL_STORAGE;
  }
  
  static getExamplesStorage(): ExamplesStorageInterface {
    switch (this.mode) {
      case StorageMode.SUPABASE:
        return new SupabaseExamplesStorage();
      case StorageMode.HYBRID:
        return new HybridExamplesStorage(); // 양쪽 동시 업데이트
      default:
        return examplesStorage;
    }
  }
  
  static getSystemConfigStorage(): SystemConfigStorageInterface {
    switch (this.mode) {
      case StorageMode.SUPABASE:
        return new SupabaseSystemConfigStorage();
      case StorageMode.HYBRID:
        return new HybridSystemConfigStorage();
      default:
        return systemConfigStorage;
    }
  }
  
  static getUsageManager(): UsageManagerInterface {
    switch (this.mode) {
      case StorageMode.SUPABASE:
        return new SupabaseUsageManager();
      case StorageMode.HYBRID:
        return new HybridUsageManager();
      default:
        return getUsageManager();
    }
  }
}
```

### Phase 3: 마이그레이션 스크립트

```typescript
// src/lib/chatbot-v2/migration/migrate-to-supabase.ts
import { createClient } from '@/utils/supabase/client';

export class ChatbotV2Migration {
  private supabase = createClient();
  private backup: any = {};
  
  async migrate(): Promise<MigrationResult> {
    console.log('🚀 챗봇 V2 마이그레이션 시작');
    
    try {
      // 1. 백업 생성
      await this.createBackup();
      
      // 2. 데이터 마이그레이션
      const results = await Promise.all([
        this.migrateSystemConfig(),
        this.migrateUserExamples(),
        this.migrateUsageData(),
        this.migrateProviderConfig()
      ]);
      
      // 3. 데이터 검증
      await this.validateMigration();
      
      // 4. 동기화 모드 활성화
      await this.enableHybridMode();
      
      console.log('✅ 마이그레이션 완료');
      
      return {
        success: true,
        migrated: {
          systemConfig: results[0],
          userExamples: results[1],
          usageData: results[2],
          providerConfig: results[3]
        }
      };
      
    } catch (error) {
      console.error('❌ 마이그레이션 실패:', error);
      await this.rollback();
      throw error;
    }
  }
  
  private async createBackup(): Promise<void> {
    console.log('📦 백업 생성 중...');
    
    // localStorage 전체 백업
    const backup: any = {
      timestamp: new Date().toISOString(),
      version: '2.0'
    };
    
    // 시스템 설정 백업
    backup.systemConfig = systemConfigStorage.createBackup();
    
    // 모든 사용자 데이터 백업
    backup.userExamples = {};
    backup.usageData = {};
    
    const userIds = this.getAllUserIds();
    for (const userId of userIds) {
      backup.userExamples[userId] = examplesStorage.getUserExamples(userId);
      backup.usageData[userId] = getUsageManager().getCurrentUsage(userId);
    }
    
    this.backup = backup;
    
    // 백업 파일 저장
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatbot-v2-backup-${Date.now()}.json`;
    a.click();
    
    console.log('✅ 백업 완료');
  }
  
  private async migrateUserExamples(): Promise<number> {
    console.log('📝 사용자 예시 마이그레이션...');
    
    const userIds = this.getAllUserIds();
    let migrated = 0;
    
    for (const userId of userIds) {
      const examples = examplesStorage.getUserExamples(userId);
      
      if (examples.length === 0) continue;
      
      // 배치 삽입
      const { error } = await this.supabase
        .from('chatbot_user_examples')
        .upsert(
          examples.map(ex => ({
            user_id: userId,
            category: ex.category,
            title: ex.title || `예시 ${ex.order_index + 1}`,
            input_example: ex.input_example,
            output_example: ex.output_example,
            order_index: ex.order_index,
            is_active: ex.is_active,
            tags: ex.tags || []
          }))
        );
      
      if (error) {
        console.error(`사용자 ${userId} 예시 마이그레이션 실패:`, error);
        continue;
      }
      
      migrated += examples.length;
      console.log(`✅ ${userId}: ${examples.length}개 예시 마이그레이션`);
    }
    
    return migrated;
  }
  
  private async migrateUsageData(): Promise<number> {
    console.log('📊 사용량 데이터 마이그레이션...');
    
    const userIds = this.getAllUserIds();
    let migrated = 0;
    
    for (const userId of userIds) {
      const usage = await getUsageManager().getCurrentUsage(userId);
      
      if (usage.count === 0) continue;
      
      // 오늘의 사용량을 로그로 변환
      const logs = [];
      for (let i = 0; i < usage.count; i++) {
        logs.push({
          user_id: userId,
          action_type: 'chat_request',
          success: true,
          created_at: new Date(usage.lastUsed).toISOString()
        });
      }
      
      const { error } = await this.supabase
        .from('chatbot_usage_logs')
        .insert(logs);
      
      if (error) {
        console.error(`사용자 ${userId} 사용량 마이그레이션 실패:`, error);
        continue;
      }
      
      migrated += logs.length;
      console.log(`✅ ${userId}: ${logs.length}개 사용량 기록 마이그레이션`);
    }
    
    return migrated;
  }
  
  private async validateMigration(): Promise<void> {
    console.log('🔍 마이그레이션 검증 중...');
    
    const userIds = this.getAllUserIds();
    let errors = 0;
    
    for (const userId of userIds) {
      // localStorage 데이터
      const localExamples = examplesStorage.getUserExamples(userId);
      
      // Supabase 데이터
      const { data: dbExamples } = await this.supabase
        .from('chatbot_user_examples')
        .select('*')
        .eq('user_id', userId);
      
      if (localExamples.length !== dbExamples?.length) {
        console.error(`❌ 데이터 불일치: ${userId} (local: ${localExamples.length}, db: ${dbExamples?.length})`);
        errors++;
      }
    }
    
    if (errors > 0) {
      throw new Error(`검증 실패: ${errors}개 사용자 데이터 불일치`);
    }
    
    console.log('✅ 검증 완료: 모든 데이터 일치');
  }
  
  private async rollback(): Promise<void> {
    console.log('⏪ 롤백 시작...');
    
    if (!this.backup.timestamp) {
      console.error('백업 데이터 없음');
      return;
    }
    
    // localStorage 복원
    systemConfigStorage.restoreFromBackup(this.backup.systemConfig);
    
    for (const [userId, examples] of Object.entries(this.backup.userExamples)) {
      // 예시 데이터 복원
      localStorage.setItem(
        `chatbotv2_examples_${userId}`,
        JSON.stringify(examples)
      );
    }
    
    console.log('✅ 롤백 완료');
  }
  
  private getAllUserIds(): string[] {
    const userIds = new Set<string>();
    
    // localStorage 키 순회
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.includes('chatbotv2_examples_')) {
        const userId = key.replace('chatbotv2_examples_', '');
        userIds.add(userId);
      }
    }
    
    return Array.from(userIds);
  }
  
  private async enableHybridMode(): Promise<void> {
    // 환경변수 설정 (실제로는 .env 파일 수정 필요)
    console.log('🔄 하이브리드 모드 활성화');
    console.log('NEXT_PUBLIC_MIGRATION_MODE=true 설정 필요');
  }
}

// 마이그레이션 실행 함수
export async function runMigration(): Promise<void> {
  const migration = new ChatbotV2Migration();
  
  const confirmed = confirm(
    '챗봇 V2 데이터를 Supabase로 마이그레이션합니다.\n' +
    '백업이 자동으로 생성됩니다.\n' +
    '계속하시겠습니까?'
  );
  
  if (!confirmed) return;
  
  try {
    const result = await migration.migrate();
    
    alert(
      `✅ 마이그레이션 성공!\n\n` +
      `- 시스템 설정: ${result.migrated.systemConfig}개\n` +
      `- 사용자 예시: ${result.migrated.userExamples}개\n` +
      `- 사용량 기록: ${result.migrated.usageData}개`
    );
  } catch (error) {
    alert(`❌ 마이그레이션 실패: ${error.message}`);
  }
}
```

## 🧪 테스트 계획

### 1. 단위 테스트
```typescript
// __tests__/chatbot-v2/storage/supabase-examples.test.ts
describe('SupabaseExamplesStorage', () => {
  it('should fetch user examples', async () => {
    const storage = new SupabaseExamplesStorage();
    const examples = await storage.getUserExamples('test-user');
    expect(examples).toBeInstanceOf(Array);
  });
  
  it('should add new example', async () => {
    const storage = new SupabaseExamplesStorage();
    const example = await storage.addExample('test-user', {
      category: 'diagnosis_certificate',
      title: '테스트 예시',
      input_example: '입력',
      output_example: '출력',
      order_index: 0,
      is_active: true,
      tags: ['test']
    });
    expect(example.id).toBeDefined();
  });
});
```

### 2. 통합 테스트
```typescript
// __tests__/chatbot-v2/migration/integration.test.ts
describe('localStorage to Supabase Migration', () => {
  it('should migrate all user examples correctly', async () => {
    // localStorage에 테스트 데이터 설정
    const testData = createTestExamples();
    localStorage.setItem('chatbotv2_examples_test', JSON.stringify(testData));
    
    // 마이그레이션 실행
    const migration = new ChatbotV2Migration();
    await migration.migrate();
    
    // Supabase에서 데이터 확인
    const { data } = await supabase
      .from('chatbot_user_examples')
      .select('*')
      .eq('user_id', 'test');
    
    expect(data.length).toBe(testData.length);
  });
});
```

### 3. 성능 테스트
```typescript
// __tests__/chatbot-v2/performance/load-test.ts
describe('Performance Tests', () => {
  it('should handle 1000 concurrent users', async () => {
    const startTime = Date.now();
    
    const promises = Array(1000).fill(0).map((_, i) => 
      supabaseUsageManager.checkUsageLimit(`user-${i}`)
    );
    
    await Promise.all(promises);
    
    const duration = Date.now() - startTime;
    expect(duration).toBeLessThan(5000); // 5초 이내
  });
});
```

## 🚀 배포 전략

### Phase 1: 개발 환경 (Week 1)
- [ ] Supabase 프로젝트 설정
- [ ] 마이그레이션 스크립트 개발
- [ ] 단위 테스트 작성
- [ ] 로컬 환경에서 완전 테스트

### Phase 2: 스테이징 환경 (Week 2)
- [ ] 테스트 데이터로 마이그레이션 실행
- [ ] 통합 테스트 수행
- [ ] 성능 벤치마크
- [ ] 롤백 절차 테스트

### Phase 3: 프로덕션 - Canary 배포 (Week 3)
```typescript
// Feature Flag 설정
const CANARY_USERS = ['user1', 'user2', 'user3']; // 10% 사용자

function shouldUseSupabase(userId: string): boolean {
  if (CANARY_USERS.includes(userId)) return true;
  
  // 점진적 롤아웃
  const rolloutPercentage = parseInt(process.env.ROLLOUT_PERCENTAGE || '0');
  const userHash = hashUserId(userId);
  return userHash % 100 < rolloutPercentage;
}
```

### Phase 4: 전체 배포 (Week 4)
- [ ] 모든 사용자 Supabase 전환
- [ ] localStorage 폴백 비활성화
- [ ] 모니터링 강화
- [ ] 성능 최적화

## 📊 모니터링 계획

### 1. 실시간 모니터링 대시보드
```sql
-- 사용량 모니터링 뷰
CREATE VIEW chatbot_usage_stats AS
SELECT
  user_id,
  DATE(created_at AT TIME ZONE 'Asia/Seoul') as usage_date,
  COUNT(*) as request_count,
  SUM(tokens_used) as total_tokens,
  AVG(EXTRACT(EPOCH FROM (response_time - request_time))) as avg_response_time
FROM chatbot_usage_logs
GROUP BY user_id, usage_date;

-- 시스템 헬스 체크
CREATE VIEW system_health AS
SELECT
  (SELECT COUNT(DISTINCT user_id) FROM chatbot_usage_logs WHERE created_at > NOW() - INTERVAL '1 hour') as active_users,
  (SELECT COUNT(*) FROM chatbot_usage_logs WHERE created_at > NOW() - INTERVAL '1 hour' AND success = false) as errors_last_hour,
  (SELECT AVG(tokens_used) FROM chatbot_usage_logs WHERE created_at > NOW() - INTERVAL '1 hour') as avg_tokens;
```

### 2. 알림 설정
```typescript
// src/lib/chatbot-v2/monitoring/alerts.ts
export class MonitoringService {
  async checkSystemHealth() {
    const { data: health } = await supabase
      .from('system_health')
      .select('*')
      .single();
    
    // 에러율 임계치 초과
    if (health.errors_last_hour > 10) {
      await this.sendAlert('HIGH_ERROR_RATE', {
        errors: health.errors_last_hour,
        threshold: 10
      });
    }
    
    // 사용량 급증
    if (health.active_users > 100) {
      await this.sendAlert('HIGH_USAGE', {
        activeUsers: health.active_users
      });
    }
  }
  
  private async sendAlert(type: string, data: any) {
    // Slack, Email 등으로 알림 발송
    console.error(`🚨 Alert: ${type}`, data);
  }
}
```

## ⚡ 롤백 계획

### 즉시 롤백 트리거
1. 에러율 > 5%
2. 응답 시간 > 3초
3. 데이터 불일치 발견
4. 사용자 신고 급증

### 롤백 절차
```bash
# 1. Feature Flag 비활성화
NEXT_PUBLIC_USE_SUPABASE=false

# 2. localStorage 백업 복원
npm run restore-backup

# 3. 캐시 클리어
npm run clear-cache

# 4. 서비스 재시작
npm run restart
```

## ✅ 체크리스트

### 마이그레이션 전
- [ ] Supabase 프로젝트 생성 및 설정
- [ ] 환경변수 설정 (SUPABASE_URL, SUPABASE_ANON_KEY)
- [ ] Clerk 사용자 ID 매핑 확인
- [ ] localStorage 전체 백업
- [ ] 롤백 계획 문서화

### 마이그레이션 중
- [ ] 시스템 설정 마이그레이션
- [ ] 사용자 예시 마이그레이션
- [ ] 사용량 데이터 마이그레이션
- [ ] 데이터 검증
- [ ] 하이브리드 모드 테스트

### 마이그레이션 후
- [ ] 모니터링 대시보드 확인
- [ ] 성능 메트릭 검증
- [ ] 사용자 피드백 수집
- [ ] localStorage 정리 (1주 후)
- [ ] 문서 업데이트

## 🔴 위험 요소 및 대응

### 1. 데이터 손실
- **위험**: 마이그레이션 중 데이터 손실
- **대응**: 
  - 자동 백업 (3개 버전 유지)
  - 트랜잭션 단위 마이그레이션
  - 실시간 검증

### 2. 성능 저하
- **위험**: Supabase 지연 시간
- **대응**:
  - 연결 풀링 최적화
  - 캐싱 레이어 추가 (Redis)
  - CDN 엣지 함수 활용

### 3. 동시성 문제
- **위험**: 동시 업데이트 충돌
- **대응**:
  - Optimistic Locking
  - 트랜잭션 격리 수준 조정
  - 재시도 로직 구현

### 4. 비용 증가
- **위험**: Supabase 사용량 초과
- **대응**:
  - 쿼리 최적화
  - 인덱스 튜닝
  - 사용량 모니터링 및 알림

## 📝 참고 자료

- [Supabase JavaScript Client Docs](https://supabase.com/docs/reference/javascript)
- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Clerk + Supabase Integration](https://clerk.com/docs/integrations/databases/supabase)
- [PostgreSQL Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)

## 🎯 성공 지표

- **데이터 정합성**: 100% 일치
- **응답 시간**: < 500ms (P95)
- **가용성**: 99.9% uptime
- **사용자 만족도**: 마이그레이션 후 불만 제로
- **비용 효율성**: 월 $50 이내

---

**작성일**: 2025-08-18  
**작성자**: AI Assistant  
**검토자**: -  
**승인자**: -  
**버전**: 1.0.0