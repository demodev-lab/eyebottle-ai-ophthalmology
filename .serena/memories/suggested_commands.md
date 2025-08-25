# 개발 명령어 가이드

## 패키지 관리
```bash
npm install          # 의존성 설치
npm ci               # CI/CD용 의존성 설치
pnpm install         # pnpm 사용시
```

## 개발 서버
```bash
npm run dev          # 개발 서버 시작 (Turbopack)
npm run dev:hot      # 핫 리로드 강화 (폴링)
npm run dev:fast     # 빠른 리프레시 모드
npm start            # 프로덕션 서버 시작
```

## 빌드 및 배포
```bash
npm run build        # 프로덕션 빌드
npm run start        # 빌드된 앱 실행
```

## 코드 품질
```bash
npm run lint         # ESLint 검사
npm run typecheck    # TypeScript 타입 체크 (없음 - 빌드로 대체)
```

## 테스트
```bash
npm test             # Playwright 테스트 실행
npm run test:ui      # Playwright UI 모드
npm run test:debug   # Playwright 디버그 모드
```

## Supabase 관련
```bash
npm run gen:types    # Supabase 타입 생성
npx supabase gen types typescript --project-id qcwczjxopjlbaeufcatn --schema public > database.types.ts
```

## Git 워크플로우
```bash
git add .
git commit -m "feat: 새 기능 추가"
git push origin main  # Vercel 자동 배포 트리거
```

## 유틸리티
```bash
# Shadcn/ui 컴포넌트 추가
npx shadcn@latest add [component-name]

# 환경변수 설정
cp .env.example .env.local
```

## 프로젝트 특이사항
- **Turbopack** 사용으로 빠른 개발 서버
- **TypeScript strict** 모드 활성화
- **ESLint** + **Next.js** 설정
- **Vercel** 자동 배포 (main 브랜치)
- **pnpm** 또는 **npm** 둘 다 지원