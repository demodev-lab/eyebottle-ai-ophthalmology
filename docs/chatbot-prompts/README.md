# 📋 아이보틀 AI 진료보조 챗봇 구현 기획서 v2.0

## 1. 프로젝트 개요

### 1.1 목적 및 배경
- **목적**: 안과 의료진의 반복적인 문서 작업을 AI로 자동화하여 업무 효율성 3배 향상
- **핵심 가치**: 
  - 자연어 입력으로 즉시 의료 문서 생성
  - 2024년 최신 의료 기준 실시간 반영
  - 기존 아이보틀 시스템과 완벽한 통합

### 1.2 기술적 특징
- **유연한 입력 처리**: "오늘 우안 백내장" 같은 자연어 이해
- **의료 기준 통합**: 장애/병사용/상해/운전면허 기준 즉시 조회
- **프롬프트 버전 관리**: 마크다운 기반 체계적 관리

## 2. 기술 아키텍처

### 2.1 기술 스택 (기존 프로젝트와 통일)
```typescript
{
  "frontend": {
    "framework": "Next.js 15.3.3",
    "ui": "React 19 + TypeScript 5",
    "styling": "Tailwind CSS 4 + Shadcn/ui",
    "auth": "Clerk (@clerk/nextjs ^6.24.0)",
    "icons": "@heroicons/react + lucide-react"
  },
  "backend": {
    "api": "Next.js API Routes",
    "ai": ["Anthropic Claude", "OpenAI GPT-4", "Google Gemini"],
    "database": "Supabase (점진적 마이그레이션)"
  }
}
```

### 2.2 프로젝트 구조
```
eyebottle/
├── docs/
│   └── chatbot-prompts/              # 프롬프트 마크다운 관리
│       ├── README.md                 # 프롬프트 관리 가이드
│       ├── system-prompts/
│       │   ├── main-prompt.md        # 메인 시스템 프롬프트
│       │   └── flexible-input.md     # 유연한 입력 처리 가이드
│       ├── medical-criteria/         # 의료 기준 문서
│       │   ├── disability.md         # 장애 진단 기준
│       │   ├── military-service.md   # 병사용 진단 기준 (2024)
│       │   ├── injury-diagnosis.md   # 상해 진단 기준
│       │   └── driving-license.md    # 운전면허 기준 (2025.7)
│       ├── surgery-templates/        # 수술 템플릿
│       │   ├── cataract.md          # 백내장 수술
│       │   ├── vitrectomy.md        # 유리체절제술
│       │   └── multifocal-lens.md   # 다초점 렌즈
│       └── versions/
│           └── changelog.md          # 프롬프트 변경 이력
│
├── src/
│   ├── app/
│   │   ├── chatbot/
│   │   │   ├── page.tsx             # 메인 챗봇 페이지
│   │   │   ├── layout.tsx           # 챗봇 레이아웃
│   │   │   └── admin/
│   │   │       └── page.tsx         # 프롬프트 관리자
│   │   └── api/
│   │       └── chatbot/
│   │           ├── chat/
│   │           │   └── route.ts     # 대화 처리 API
│   │           └── prompts/
│   │               └── route.ts     # 프롬프트 관리 API
│   │
│   ├── components/
│   │   └── chatbot/
│   │       ├── chat-interface.tsx   # 메인 채팅 UI
│   │       ├── message-list.tsx     # 메시지 목록
│   │       ├── message-bubble.tsx   # 메시지 버블
│   │       ├── input-area.tsx       # 입력 영역
│   │       ├── sidebar/
│   │       │   ├── index.tsx        # 사이드바 메인
│   │       │   ├── quick-templates.tsx
│   │       │   ├── abbreviations.tsx
│   │       │   └── input-examples.tsx
│   │       └── admin/
│   │           ├── prompt-editor.tsx
│   │           ├── api-settings.tsx
│   │           └── usage-tracker.tsx
│   │
│   ├── lib/
│   │   └── chatbot/
│   │       ├── constants.ts         # 상수 정의
│   │       ├── date-parser.ts       # 날짜 파싱
│   │       ├── medical-parser.ts    # 의료 용어 파싱
│   │       ├── response-generator.ts # 응답 생성
│   │       ├── prompt-loader.ts     # 마크다운 로더
│   │       └── api-client.ts        # AI API 클라이언트
│   │
│   └── types/
│       └── chatbot.ts               # 타입 정의
```

## 3. 핵심 기능 상세

### 3.1 자연어 처리 시스템
```typescript
// 입력 예시 → 처리 결과
{
  "오늘 우안 백내장": "[2025-01-10] OD PEA+PCL",
  "어제 양쪽 백내장 라라": "[2025-01-09] OU PEA+PCL 라라(다초점)",
  "3일전 좌안 유리체": "[2025-01-07] OS PPV",
  "병사용 근시 기준": "근시 -8D~-13D → 3급(현역)"
}
```

### 3.2 의료 기준 데이터 (eyebottle-chatbot.tsx 프롬프트 완전 호환)
- **장애 진단**: 시각 장애 등급 기준
- **병사용 진단**: 2024년 2월 개정 반영
- **상해 진단**: 치료/입원 기간 기준
- **운전면허**: 2025년 7월 시행 기준

### 3.3 프롬프트 관리 시스템
```markdown
# docs/chatbot-prompts/system-prompts/main-prompt.md

## 시스템 역할
당신은 '진료보조 AI - 아이보틀' 입니다...

## 핵심 기능
1. 수술 기록 자동 생성
2. 영문 진단서 번역
3. 의료 기준 정보 제공

## 유연한 입력 처리
[eyebottle-chatbot.tsx의 ENHANCED_SYSTEM_PROMPT 내용]
```

## 4. 기존 시스템과의 통합

### 4.1 Clerk 인증 통합
```typescript
// app/chatbot/page.tsx
import { useUser, SignedIn, SignedOut } from '@clerk/nextjs';
import { redirect } from 'next/navigation';

export default function ChatbotPage() {
  const { isLoaded, isSignedIn } = useUser();
  
  if (isLoaded && !isSignedIn) {
    redirect('/sign-in');
  }
  // ...
}
```

### 4.2 공통 컴포넌트 활용
```typescript
// 기존 컴포넌트 재사용
import { StickyAppHeader } from '@/components/common/app-header';
import { QuickNavMenu } from '@/components/common/quick-nav-menu';

// 챗봇 페이지에 적용
<StickyAppHeader 
  pageTitle="AI 진료보조 챗봇"
  showDemoVideo={true}
  demoVideoUrl="https://youtu.be/..."
/>
```

### 4.3 메인 페이지 연결
```typescript
// src/app/page.tsx 수정
{
  icon: ChatBubbleLeftRightIcon,
  title: "아이보틀 챗봇",
  description: "수술확인서·진단서 자동 작성",
  href: "/chatbot",  // 링크 활성화
  status: "active"   // coming-soon → active
}
```

## 5. 에러 방지 전략

### 5.1 타입 안전성
```typescript
// types/chatbot.ts
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatbotConfig {
  apiProvider: 'anthropic' | 'openai' | 'gemini';
  maxTokens: number;
  temperature: number;
}
```

### 5.2 에러 처리
```typescript
// 프롬프트 로딩 실패 시 fallback
const loadPrompt = async (): Promise<string> => {
  try {
    return await loadFromMarkdown();
  } catch (error) {
    console.error('프롬프트 로딩 실패:', error);
    return DEFAULT_PROMPT; // eyebottle-chatbot.tsx의 프롬프트
  }
};
```

### 5.3 API 에러 처리
```typescript
// API 호출 재시도 로직
const callAI = async (message: string, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await apiClient.chat(message);
    } catch (error) {
      if (i === retries - 1) throw error;
      await delay(1000 * Math.pow(2, i)); // 지수 백오프
    }
  }
};
```

## 6. 구현 로드맵

### Phase 1: 기초 구축 (Week 1)
- [x] 기획서 작성
- [x] 프롬프트 마크다운 파일 생성
- [ ] 타입 정의 (types/chatbot.ts)
- [ ] 기본 페이지 구조 (app/chatbot/page.tsx)

### Phase 2: 핵심 기능 (Week 2)
- [ ] 메시지 처리 로직 구현
- [ ] API 라우트 구현
- [ ] Clerk 인증 통합
- [ ] 공통 컴포넌트 적용

### Phase 3: 고도화 (Week 3)
- [ ] 프롬프트 관리자 페이지
- [ ] 사용량 추적 시스템
- [ ] 에러 처리 고도화
- [ ] 성능 최적화

## 7. 환경 변수 설정
```bash
# .env.local
# AI API Keys (택 1)
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...

# AI Provider Selection
NEXT_PUBLIC_AI_PROVIDER=anthropic

# API Configuration
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.7

# Rate Limiting
MAX_REQUESTS_PER_DAY=1000
MAX_REQUESTS_PER_USER=100
```

## 8. 테스트 계획

### 8.1 단위 테스트
- 날짜 파싱 함수
- 의료 용어 인식
- 응답 생성 로직

### 8.2 통합 테스트
- Clerk 인증 플로우
- API 엔드포인트
- 프롬프트 로딩

### 8.3 E2E 테스트
```typescript
// tests/chatbot.spec.ts
test('수술 확인서 생성', async ({ page }) => {
  await page.goto('/chatbot');
  await page.fill('[data-testid="chat-input"]', '오늘 우안 백내장');
  await page.click('[data-testid="send-button"]');
  await expect(page.locator('[data-testid="message"]')).toContainText('백내장 수술');
});
```

## 9. 보안 고려사항

- **환자 정보**: 서버 미저장, 로컬 처리
- **API 키**: 환경변수 관리, 절대 클라이언트 노출 금지
- **Rate Limiting**: 사용자별/일별 제한
- **입력 검증**: XSS 방지, SQL Injection 방지

## 10. 성공 지표

- **응답 시간**: 3초 이내
- **정확도**: 95% 이상
- **사용자 만족도**: 4.5/5.0 이상
- **일일 활성 사용자**: 100명 이상

---

## 📝 프롬프트 파일 관리 가이드

### 프롬프트 업데이트 방법
1. 해당 마크다운 파일 수정
2. versions/changelog.md에 변경 내역 기록
3. 테스트 후 배포

### 파일 구조
- `system-prompts/`: 시스템 프롬프트
- `medical-criteria/`: 의료 기준
- `surgery-templates/`: 수술 템플릿
- `versions/`: 버전 관리

### 주의사항
- 의료 기준 변경 시 반드시 출처 명시
- 프롬프트 수정 시 테스트 필수
- 변경 사항은 changelog에 기록