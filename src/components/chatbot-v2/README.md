# ChatbotV2 컴포넌트 구조

## 📁 폴더 구조

```
chatbot-v2/
├── chat/              # 채팅 관련 컴포넌트
│   ├── ChatMessage.tsx    # 메시지 버블 컴포넌트
│   ├── ChatInput.tsx      # 입력창 컴포넌트
│   ├── ChatHeader.tsx     # 상단 헤더 컴포넌트
│   └── ChatContainer.tsx  # 채팅 컨테이너
│
├── ui/                # UI 컴포넌트
│   ├── LoadingIndicator.tsx  # 로딩 표시
│   ├── SkeletonLoader.tsx    # 스켈레톤 로더
│   └── ProviderBadge.tsx     # 제공자 배지
│
├── layouts/           # 레이아웃 컴포넌트
│   └── ChatLayout.tsx     # 채팅 페이지 레이아웃
│
├── usage-indicator.tsx    # 사용량 표시 컴포넌트 (기존)
└── index.ts              # 메인 export 파일
```

## 🎨 디자인 시스템 적용

모든 컴포넌트는 다음 디자인 시스템을 사용합니다:

- **색상**: `@/lib/design-system/colors`
- **타이포그래피**: `@/lib/design-system/typography`

## 📝 컴포넌트 작성 가이드

1. **단일 책임 원칙**: 각 컴포넌트는 하나의 역할만 수행
2. **Props 타입 정의**: TypeScript interface로 명확한 타입 정의
3. **디자인 시스템 사용**: 하드코딩된 스타일 지양
4. **Spacing-First**: gap 사용, margin 최소화

## 🚀 사용 예시

```tsx
import { 
  ChatMessage, 
  ChatInput, 
  UsageIndicator 
} from '@/components/chatbot-v2';
```
