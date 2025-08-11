# 🚀 배포 가이드

## 개요
아이보틀 프로젝트의 배포, 환경 설정, WSL2 개발 환경을 포함한 통합 가이드입니다.

## 📚 목차

1. [Vercel 배포](#vercel-배포)
2. [환경 변수 설정](#환경-변수-설정)
3. [WSL2 개발 환경](#wsl2-개발-환경)
4. [트러블슈팅](#트러블슈팅)
5. [긴급 대응](#긴급-대응)

---

## Vercel 배포

### 자동 배포 설정
- **GitHub**: `Eyebottle/eyebottle-ai-ophthalmology`
- **브랜치**: main 브랜치 푸시 시 자동 배포
- **도메인**: https://eyebottle.kr

### 배포 프로세스
```bash
# 1. 변경사항 커밋
git add .
git commit -m "feat: 새 기능 추가"

# 2. main 브랜치에 푸시
git push origin main

# 3. 자동 배포 (2-3분 소요)
# Vercel이 자동으로 감지하여 배포
```

### 수동 배포 (필요시)
```bash
# Vercel CLI 설치 (이미 설치되어 있다면 생략)
npm i -g vercel

# 캐시 없이 강제 배포
vercel --force

# 프로덕션 배포
vercel --prod
```

### 빈 커밋으로 재배포
```bash
git commit --allow-empty -m "Trigger rebuild"
git push origin main
```

---

## 환경 변수 설정

### 필수 환경 변수

#### 1. Supabase
```env
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

#### 2. Clerk 인증
```env
# 개발 환경
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key...
CLERK_SECRET_KEY=sk_your-stripe-secret-key...

# 프로덕션 환경 (Vercel에 설정)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_your-stripe-publishable-key...
CLERK_SECRET_KEY=sk_your-stripe-secret-key...
CLERK_WEBHOOK_SECRET=whsec_...
```

#### 3. 이메일 (Resend)
```env
RESEND_API_KEY=re_...
```

### Vercel 환경 변수 설정

#### 웹 콘솔에서 설정
1. [Vercel Dashboard](https://vercel.com) 접속
2. 프로젝트 선택 → Settings → Environment Variables
3. 변수 추가:
   - Key: 환경 변수 이름
   - Value: 환경 변수 값
   - Environment: Production / Preview / Development
4. Save 클릭

#### CLI로 설정
```bash
# 단일 변수 설정
vercel env add VARIABLE_NAME

# .env 파일로 일괄 설정
vercel env pull .env.local
```

### 긴급 환경 변수 수정
```bash
# 1. Vercel Dashboard에서 변경
# 2. 재배포 트리거
vercel --prod --force

# 또는 빈 커밋
git commit --allow-empty -m "Update env vars"
git push origin main
```

---

## WSL2 개발 환경

### 설치 및 설정

#### 1. WSL2 설치
```powershell
# PowerShell (관리자 권한)
wsl --install
wsl --set-default-version 2
```

#### 2. Ubuntu 설치
Microsoft Store에서 "Ubuntu 24.04 LTS" 설치

#### 3. 개발 도구 설치
```bash
# Node.js (NVM 사용)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 22
nvm use 22

# Git 설정
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 프로젝트 설정

#### 1. 프로젝트 클론
```bash
cd ~/projects
git clone https://github.com/Eyebottle/eyebottle-ai-ophthalmology.git eyebottle
cd eyebottle
```

#### 2. 의존성 설치
```bash
npm install
```

#### 3. 환경 변수 설정
```bash
cp .env.local.example .env.local
# .env.local 파일 편집하여 환경 변수 입력
```

#### 4. 개발 서버 실행
```bash
# dev.sh 스크립트 사용 (WSL2 최적화)
chmod +x dev.sh
./dev.sh

# 또는 수동 실행
export WATCHPACK_POLLING=true
export CHOKIDAR_USEPOLLING=true
npm run dev
```

### VS Code 설정

#### Remote-WSL 확장 설치
1. VS Code에서 Remote-WSL 확장 설치
2. WSL 터미널에서: `code .`
3. 자동으로 WSL 환경에서 VS Code 실행

#### 추천 확장 프로그램
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Vue Plugin

### 파일 권한 문제 해결
```bash
# 실행 권한 추가
chmod +x dev.sh

# 소유권 변경 (필요시)
sudo chown -R $USER:$USER .
```

### Git 줄바꿈 설정
```bash
# WSL에서 LF 사용
git config --global core.autocrlf input

# .gitattributes 파일
* text=auto eol=lf
*.bat text eol=crlf
```

---

## 트러블슈팅

### Vercel 빌드 오류

#### TypeScript 오류
```bash
# 로컬에서 먼저 빌드 테스트
npm run build

# 타입 체크만
npm run type-check
```

#### ESLint 오류
```bash
# ESLint 실행
npm run lint

# 자동 수정
npm run lint:fix
```

#### 메모리 부족
```javascript
// next.config.js
module.exports = {
  experimental: {
    workerThreads: false,
    cpus: 1
  }
}
```

### WSL2 문제 해결

#### 느린 파일 시스템
- 프로젝트를 WSL 파일 시스템에 저장 (`~/projects/`)
- Windows 파일 시스템 (`/mnt/c/`) 사용 금지

#### Hot Reload 안 됨
```bash
# 환경 변수 확인
echo $WATCHPACK_POLLING
echo $CHOKIDAR_USEPOLLING

# dev.sh 스크립트 사용
./dev.sh
```

#### 포트 접근 불가
```bash
# Windows 방화벽 확인
# WSL2 IP 확인
ip addr show eth0

# localhost:3000 대신 WSL IP 사용
```

### 환경 변수 문제

#### 변수가 적용 안 됨
1. Vercel Dashboard에서 확인
2. 재배포 필요 (환경 변수 변경 후)
3. `NEXT_PUBLIC_` 프리픽스 확인 (클라이언트용)

#### 로컬과 프로덕션 불일치
```bash
# 프로덕션 환경 변수 가져오기
vercel env pull .env.production

# 비교
diff .env.local .env.production
```

---

## 긴급 대응

### 프로덕션 롤백

#### 1. Vercel Dashboard에서
1. Deployments 탭 이동
2. 이전 성공 배포 선택
3. "Promote to Production" 클릭

#### 2. Git에서
```bash
# 이전 커밋으로 롤백
git revert HEAD
git push origin main

# 또는 특정 커밋으로
git checkout [commit-hash]
git checkout -b hotfix
git push origin hotfix
```

### 긴급 패치
```bash
# 1. 핫픽스 브랜치 생성
git checkout -b hotfix/critical-bug

# 2. 수정 작업
# ...

# 3. 커밋 및 푸시
git add .
git commit -m "hotfix: 긴급 버그 수정"
git push origin hotfix/critical-bug

# 4. main에 머지
git checkout main
git merge hotfix/critical-bug
git push origin main
```

### 서비스 모니터링

#### Vercel Analytics
- Real User Monitoring
- Web Vitals 측정
- 에러 추적

#### 로그 확인
```bash
# Vercel 로그
vercel logs

# 실시간 로그
vercel logs --follow
```

---

## 배포 체크리스트

### 배포 전
- [ ] 로컬 빌드 성공
- [ ] 모든 테스트 통과
- [ ] 환경 변수 확인
- [ ] 마이그레이션 준비
- [ ] 백업 생성

### 배포 중
- [ ] Vercel Dashboard 모니터링
- [ ] 빌드 로그 확인
- [ ] 배포 상태 확인

### 배포 후
- [ ] 프로덕션 동작 확인
- [ ] 에러 로그 모니터링
- [ ] 성능 메트릭 확인
- [ ] 사용자 피드백 수집

---

## CI/CD 파이프라인

### GitHub Actions (향후 구현 예정)
```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm ci
      - run: npm test
      - run: npm run build
```

### 브랜치 전략
- `main`: 프로덕션 배포
- `develop`: 개발 환경
- `feature/*`: 기능 개발
- `hotfix/*`: 긴급 수정