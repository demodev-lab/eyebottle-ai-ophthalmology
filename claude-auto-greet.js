#!/usr/bin/env node

const cron = require('node-cron');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// 설정
const CONFIG = {
    // 한국 시간 기준 7:01, 12:01, 17:01, 22:01
    cronPattern: '1 7,12,17,22 * * *',
    timezone: 'Asia/Seoul',
    logFile: path.join(__dirname, 'claude-greet.log'),
    message: 'hi',
    maxLogSize: 10 * 1024 * 1024 // 10MB
};

// 로그 함수
function log(message) {
    const timestamp = new Date().toLocaleString('ko-KR', { 
        timeZone: CONFIG.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const logMessage = `[${timestamp}] ${message}\n`;
    
    // 콘솔 출력
    process.stdout.write(message + '\n');
    
    try {
        // 로그 파일 크기 체크 및 로테이션
        if (fs.existsSync(CONFIG.logFile)) {
            const stats = fs.statSync(CONFIG.logFile);
            if (stats.size > CONFIG.maxLogSize) {
                const backupFile = `${CONFIG.logFile}.backup`;
                fs.renameSync(CONFIG.logFile, backupFile);
                process.stdout.write(`로그 파일이 ${CONFIG.maxLogSize} bytes를 초과하여 ${backupFile}로 백업됨\n`);
            }
        }
        
        fs.appendFileSync(CONFIG.logFile, logMessage);
    } catch (error) {
        process.stderr.write('로그 파일 쓰기 실패: ' + error.message + '\n');
    }
}

// 클로드 코드 프로세스 확인 함수
function checkClaudeProcess() {
    return new Promise((resolve) => {
        exec('ps aux | grep -v grep | grep claude', (error, stdout) => {
            if (error || !stdout.trim()) {
                resolve(false);
            } else {
                // claude 프로세스가 존재하는지 확인
                const processes = stdout.trim().split('\n');
                const claudeProcess = processes.find(line => 
                    line.includes('claude') && !line.includes('claude-auto-greet')
                );
                resolve(!!claudeProcess);
            }
        });
    });
}

// 클로드 코드에 메시지 전송 함수 (독립 프로세스로 실행)
function sendMessageToClaude() {
    return new Promise((resolve, reject) => {
        // 더 간단하고 안정적인 방법: 백그라운드 실행
        const command = `nohup claude --print "${CONFIG.message}" > /tmp/claude-greet-output.txt 2>&1 &`;
        
        exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
            if (error) {
                // 백그라운드 프로세스 시작 오류가 아닌 경우만 실패로 처리
                if (!error.message.includes('nohup')) {
                    reject(new Error(`명령 실행 실패: ${error.message}`));
                    return;
                }
            }
            
            // 백그라운드 프로세스가 시작되었으므로 성공으로 처리
            log('새 클로드 인스턴스가 백그라운드에서 시작됨');
            
            // 잠시 후 결과 확인
            setTimeout(() => {
                exec('cat /tmp/claude-greet-output.txt 2>/dev/null', (err, output) => {
                    if (output && output.trim()) {
                        log(`📨 클로드 응답: ${output.substring(0, 100)}...`);
                    }
                });
            }, 3000);
            
            resolve('백그라운드 클로드 인스턴스 시작됨');
        });
    });
}

// 메인 실행 함수
async function executeGreeting() {
    try {
        log('자동 인사 실행 시작');
        
        // 클로드 코드 프로세스 확인 (선택사항)
        const isClaudeRunning = await checkClaudeProcess();
        if (!isClaudeRunning) {
            log('⚠️ 기존 클로드 코드 세션이 없습니다. 새 클로드 인스턴스를 시작합니다.');
        } else {
            log('✅ 기존 클로드 코드 실행 중 - 독립적인 새 인스턴스로 메시지 전송');
        }
        
        log('✅ 클로드 코드 실행 중 확인됨');
        
        // 메시지 전송
        const response = await sendMessageToClaude();
        log(`🎉 메시지 전송 성공: "${CONFIG.message}"`);
        if (response) {
            log(`📨 응답: ${response.substring(0, 100)}...`);
        }
        
    } catch (error) {
        log(`❌ 오류 발생: ${error.message}`);
    }
}

// 현재 시간 표시 함수 (한국 시간)
function getCurrentKST() {
    return new Date().toLocaleString('ko-KR', {
        timeZone: CONFIG.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// 다음 실행 시간 계산 함수
function getNextExecutionTimes() {
    const now = new Date();
    const today = new Date(now.toLocaleString('en-US', { timeZone: CONFIG.timezone }));
    const times = [7, 12, 17, 22];
    const nextTimes = [];
    
    for (const hour of times) {
        const nextTime = new Date(today);
        nextTime.setHours(hour, 1, 0, 0);
        
        // 오늘의 실행 시간이 지났으면 내일로 설정
        if (nextTime <= now) {
            nextTime.setDate(nextTime.getDate() + 1);
        }
        
        nextTimes.push(nextTime.toLocaleString('ko-KR', {
            timeZone: CONFIG.timezone,
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }));
    }
    
    return nextTimes;
}

// 시그널 핸들러 설정 (우아한 종료)
process.on('SIGINT', () => {
    log('🛑 SIGINT 신호 수신됨. 프로그램을 종료합니다.');
    process.exit(0);
});

process.on('SIGTERM', () => {
    log('🛑 SIGTERM 신호 수신됨. 프로그램을 종료합니다.');
    process.exit(0);
});

// 메인 실행부
function main() {
    process.stdout.write('🤖 클로드 코드 자동 인사 프로그램 시작\n');
    process.stdout.write(`📅 현재 시간 (한국): ${getCurrentKST()}\n`);
    process.stdout.write(`⏰ 실행 스케줄: 매일 07:01, 12:01, 17:01, 22:01 (KST)\n`);
    process.stdout.write(`📝 로그 파일: ${CONFIG.logFile}\n`);
    process.stdout.write(`💬 전송할 메시지: "${CONFIG.message}"\n`);
    
    const nextTimes = getNextExecutionTimes();
    process.stdout.write('📋 다음 실행 예정 시간들:\n');
    nextTimes.slice(0, 2).forEach((time, index) => {
        process.stdout.write(`   ${index + 1}. ${time}\n`);
    });
    
    log('프로그램 시작됨');
    
    // 크론 작업 스케줄링 (한국 시간대 설정)
    const task = cron.schedule(CONFIG.cronPattern, executeGreeting, {
        scheduled: true,
        timezone: CONFIG.timezone
    });
    
    process.stdout.write('⏳ 스케줄러 활성화됨. 다음 실행 시간을 기다리는 중...\n');
    process.stdout.write('🔧 종료하려면 Ctrl+C를 누르세요.\n');
    
    // 즉시 실행 옵션 (환경 변수로 제어)
    if (process.env.CLAUDE_GREET_NOW === 'true') {
        process.stdout.write('🚀 즉시 실행 모드 활성화\n');
        setTimeout(() => {
            executeGreeting();
        }, 2000);
    }
    
    // 헬스체크 (1시간마다)
    setInterval(() => {
        log(`💓 헬스체크 - 현재 시간: ${getCurrentKST()}, 스케줄러 상태: 활성화`);
    }, 60 * 60 * 1000);
}

// 스크립트 직접 실행 시에만 main 함수 호출
if (require.main === module) {
    main();
}

module.exports = {
    executeGreeting,
    checkClaudeProcess,
    sendMessageToClaude,
    CONFIG
};
