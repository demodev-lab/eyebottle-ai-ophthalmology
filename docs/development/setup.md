# 개발 환경 설정

## WSL2 개발 환경

**프로젝트 경로**: `~/projects/eyebottle`  
**Node 버전**: v22.17.0 (nvm으로 관리)  
**패키지 매니저**: npm (pnpm 금지 - Next.js SWC/Turbopack 충돌)

## 필수 환경 변수

### 개발 서버 실행
```bash
# WSL2 최적화 설정
export WATCHPACK_POLLING=true
export CHOKIDAR_USEPOLLING=true

# 개발 서버 시작
./dev.sh
# 또는
npm run dev
```

### 빌드 & 테스트
```bash
# 프로덕션 빌드
npm run build

# 프로덕션 서버
npm run start

# 코드 검사
npm run lint

# Playwright 테스트
npx playwright test
npx playwright test --ui
```

## 🚨 중요한 제약사항

### 개발 서버 규칙
- **절대 백그라운드로 실행하지 마세요**
- 사용자 요청 시에만 서버 실행
- 항상 포그라운드에서 실행 (`run_in_background: false`)

### 패키지 관리
- **반드시 npm 사용** (pnpm 사용 금지)
- 패키지를 하나씩 설치 (`npm install package-name`)
- 설치 후 `npm run dev`로 검증

## VS Code 설정

WSL2 환경에서는 Remote-WSL 확장 프로그램 사용 권장