# 클로드 코드 자동 인사 프로그램

WSL 환경에서 한국 시간 기준으로 특정 시간에 클로드 코드에 자동으로 "hi"를 입력하는 프로그램입니다.

## 📋 개요

- **실행 시간**: 매일 7:01, 12:01, 17:01, 22:01 (한국 시간 기준)
- **기능**: 클로드 코드가 실행 중일 때만 "hi" 메시지 자동 전송
- **환경**: WSL2, Node.js 기반
- **로깅**: 모든 실행 기록을 파일로 저장

## 🛠️ 설치 방법

### 1. 의존성 확인
```bash
# Node.js 버전 확인 (v14 이상 필요)
node --version

# 클로드 코드 CLI 확인
which claude
claude --version
```

### 2. 패키지 설치 (이미 완료됨)
```bash
# node-cron이 이미 설치되어 있습니다
npm list node-cron
```

### 3. 실행 권한 설정
```bash
# 스크립트 실행 권한 부여
chmod +x claude-auto-greet.js
chmod +x test-greet.js
```

## 🚀 사용 방법

### 기본 실행 (포그라운드)
```bash
# 개발/테스트용 - 터미널에서 바로 실행
node claude-auto-greet.js
```

### 백그라운드 실행 (권장)
```bash
# nohup으로 백그라운드 실행
nohup node claude-auto-greet.js > claude-greet.log 2>&1 &

# 프로세스 ID 확인
echo $! > claude-greet.pid
```

### 즉시 테스트 실행
```bash
# 스케줄을 기다리지 않고 즉시 실행
CLAUDE_GREET_NOW=true node claude-auto-greet.js
```

## 🧪 테스트 방법

### 전체 테스트 실행
```bash
# 모든 기능 테스트
node test-greet.js
```

### 개별 테스트 실행
```bash
# 클로드 프로세스 확인 테스트
node test-greet.js process

# 메시지 전송 테스트
node test-greet.js message

# 전체 인사 프로세스 테스트
node test-greet.js greeting

# 설정 확인 테스트
node test-greet.js config

# 시간대 기능 테스트
node test-greet.js timezone
```

### 테스트 도움말
```bash
node test-greet.js --help
```

## 📊 프로세스 관리

### 실행 중인 프로세스 확인
```bash
# 자동 인사 프로그램 프로세스 찾기
ps aux | grep claude-auto-greet | grep -v grep

# 또는 PID 파일 사용 (저장했다면)
cat claude-greet.pid
```

### 프로세스 중지
```bash
# PID를 사용하여 중지
kill $(cat claude-greet.pid)

# 또는 프로세스 이름으로 중지
pkill -f claude-auto-greet

# 강제 종료 (필요한 경우만)
pkill -9 -f claude-auto-greet
```

### 프로세스 재시작
```bash
# 기존 프로세스 중지
pkill -f claude-auto-greet

# 새로 시작
nohup node claude-auto-greet.js > claude-greet.log 2>&1 &
echo $! > claude-greet.pid
```

## 📝 로그 관리

### 로그 파일 위치
- **로그 파일**: `claude-greet.log`
- **백업 파일**: `claude-greet.log.backup` (10MB 초과시 자동 생성)

### 로그 보기
```bash
# 전체 로그 보기
cat claude-greet.log

# 실시간 로그 모니터링
tail -f claude-greet.log

# 최근 20줄 보기
tail -20 claude-greet.log

# 특정 날짜 로그 검색
grep "2024-08-24" claude-greet.log
```

### 로그 정리
```bash
# 로그 파일 백업 후 새로 시작
mv claude-greet.log claude-greet.log.old
touch claude-greet.log

# 오래된 로그 삭제 (7일 이전)
find . -name "claude-greet.log*" -mtime +7 -delete
```

## ⚙️ 설정 커스터마이징

`claude-auto-greet.js` 파일의 `CONFIG` 객체를 수정하여 설정을 변경할 수 있습니다:

```javascript
const CONFIG = {
    cronPattern: '1 7,12,17,22 * * *',  // 실행 시간 (분 시 일 월 요일)
    timezone: 'Asia/Seoul',              // 시간대
    message: 'hi',                       // 전송할 메시지
    maxLogSize: 10 * 1024 * 1024        // 최대 로그 파일 크기
};
```

### 크론 패턴 설명
- `1 7,12,17,22 * * *`: 매일 7:01, 12:01, 17:01, 22:01에 실행
- 첫 번째 `1`: 분 (1분)
- `7,12,17,22`: 시간 (7시, 12시, 17시, 22시)
- `* * *`: 모든 날, 모든 월, 모든 요일

### 다른 시간 설정 예시
```javascript
// 매시간 정각에 실행
cronPattern: '0 * * * *'

// 매일 9:00, 18:00에만 실행
cronPattern: '0 9,18 * * *'

// 평일(월-금)만 실행
cronPattern: '1 7,12,17,22 * * 1-5'
```

## 🔧 WSL 특화 설정

### WSL 자동 시작 설정 (Windows)
1. **Windows 시작프로그램 등록**:
   - `Win + R` → `shell:startup` 입력
   - 배치 파일 생성: `start-claude-greet.bat`
   ```batch
   @echo off
   wsl -d Ubuntu -u usereyebottle -- bash -c "nohup node claude-auto-greet.js > claude-greet.log 2>&1 &"
   ```

2. **Windows 작업 스케줄러 사용**:
   - 작업 스케줄러 → 기본 작업 만들기
   - 트리거: Windows 시작 시
   - 동작: `wsl` 명령 실행

### WSL 서비스 등록 (고급)
```bash
# systemd 서비스 파일 생성 (WSL2에서 systemd가 활성화된 경우)
sudo nano /etc/systemd/user/claude-auto-greet.service
```

서비스 파일 내용:
```ini
[Unit]
Description=Claude Code Auto Greet Service
After=network.target

[Service]
Type=simple
User=usereyebottle
WorkingDirectory=/home/usereyebottle/projects/new-eyebottle
ExecStart=/usr/bin/node claude-auto-greet.js
Restart=always
RestartSec=10

[Install]
WantedBy=default.target
```

서비스 활성화:
```bash
systemctl --user enable claude-auto-greet.service
systemctl --user start claude-auto-greet.service
```

## 🐛 문제 해결

### 자주 발생하는 문제들

#### 1. "claude 명령을 찾을 수 없음"
```bash
# 클로드 코드 설치 확인
which claude

# PATH 확인
echo $PATH

# .bashrc 또는 .zshrc에 PATH 추가
echo 'export PATH=$PATH:/home/usereyebottle/.nvm/versions/node/v22.17.0/bin' >> ~/.bashrc
source ~/.bashrc
```

#### 2. "node-cron을 찾을 수 없음"
```bash
# 의존성 재설치
npm install node-cron

# 또는 pnpm 사용
pnpm install node-cron
```

#### 3. "권한 거부됨"
```bash
# 실행 권한 부여
chmod +x claude-auto-greet.js
chmod +x test-greet.js

# 스크립트 소유자 확인
ls -la claude-auto-greet.js
```

#### 4. "클로드 프로세스를 찾을 수 없음"
```bash
# 클로드 코드 실행 확인
ps aux | grep claude

# 클로드 코드 재시작
claude
```

#### 5. "시간대가 맞지 않음"
```bash
# 시스템 시간대 확인
timedatectl

# WSL 시간 동기화
sudo hwclock -s
```

### 디버깅 도구

#### 로그 레벨 증가
```bash
# 더 자세한 로그를 위해 환경 변수 설정
DEBUG=true node claude-auto-greet.js
```

#### 메모리 및 CPU 사용량 모니터링
```bash
# 프로세스 리소스 사용량 확인
top -p $(pgrep -f claude-auto-greet)

# 또는
htop -p $(pgrep -f claude-auto-greet)
```

## 📈 고급 사용법

### 여러 메시지 순환 전송
`CONFIG.message`를 배열로 수정하고 랜덤 선택 로직 추가:
```javascript
const CONFIG = {
    messages: ['hi', 'hello', '안녕하세요', '반갑습니다'],
    // ...
};

// 랜덤 메시지 선택
const randomMessage = CONFIG.messages[Math.floor(Math.random() * CONFIG.messages.length)];
```

### 조건부 실행
특정 조건에서만 실행하도록 수정:
```javascript
// 평일에만 실행
const today = new Date();
const isWeekday = today.getDay() >= 1 && today.getDay() <= 5;
if (!isWeekday) {
    log('주말이므로 실행하지 않습니다.');
    return;
}
```

### 웹훅 통합
메시지 전송 후 웹훅으로 알림:
```javascript
const https = require('https');

function sendWebhookNotification(message) {
    // Slack, Discord, Teams 등으로 알림 전송
    // 구현 예시는 각 서비스의 웹훅 문서 참조
}
```

## 📞 지원 및 문의

- **로그 파일**: `claude-greet.log`에서 자세한 실행 기록 확인
- **테스트**: `node test-greet.js`로 모든 기능 테스트
- **설정**: `CONFIG` 객체에서 모든 설정 수정 가능

## 📄 라이선스

이 프로그램은 MIT 라이선스 하에 배포됩니다.
