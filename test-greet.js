#!/usr/bin/env node

const { 
    executeGreeting, 
    checkClaudeProcess, 
    sendMessageToClaude, 
    CONFIG 
} = require('./claude-auto-greet');

// 테스트 유틸리티 함수들
function testResult(testName, success, message = '') {
    const status = success ? '✅ PASS' : '❌ FAIL';
    const msg = message ? ` - ${message}` : '';
    process.stdout.write(`${status}: ${testName}${msg}\n`);
    return success;
}

function getCurrentKST() {
    return new Date().toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// 테스트 함수들
async function testClaudeProcessCheck() {
    process.stdout.write('\n🧪 테스트 1: 클로드 프로세스 확인\n');
    
    try {
        const isRunning = await checkClaudeProcess();
        return testResult(
            '클로드 프로세스 확인', 
            typeof isRunning === 'boolean', 
            `클로드 프로세스 실행 중: ${isRunning}`
        );
    } catch (error) {
        return testResult('클로드 프로세스 확인', false, error.message);
    }
}

async function testClaudeMessageSending() {
    process.stdout.write('\n🧪 테스트 2: 클로드 메시지 전송\n');
    
    try {
        // 먼저 클로드가 실행 중인지 확인
        const isRunning = await checkClaudeProcess();
        if (!isRunning) {
            return testResult(
                '클로드 메시지 전송', 
                false, 
                '클로드 코드가 실행 중이지 않음'
            );
        }
        
        const response = await sendMessageToClaude();
        return testResult(
            '클로드 메시지 전송', 
            typeof response === 'string', 
            `응답 길이: ${response.length} 글자`
        );
    } catch (error) {
        return testResult('클로드 메시지 전송', false, error.message);
    }
}

async function testFullGreetingExecution() {
    process.stdout.write('\n🧪 테스트 3: 전체 인사 프로세스 실행\n');
    
    try {
        await executeGreeting();
        return testResult('전체 인사 프로세스', true, '실행 완료');
    } catch (error) {
        return testResult('전체 인사 프로세스', false, error.message);
    }
}

function testConfiguration() {
    process.stdout.write('\n🧪 테스트 4: 설정 확인\n');
    
    const tests = [
        testResult('크론 패턴', CONFIG.cronPattern === '1 7,12,17,22 * * *'),
        testResult('시간대', CONFIG.timezone === 'Asia/Seoul'),
        testResult('메시지', CONFIG.message === 'hi'),
        testResult('로그 파일 경로', CONFIG.logFile.includes('claude-greet.log'))
    ];
    
    return tests.every(result => result);
}

function testTimezoneFunctionality() {
    process.stdout.write('\n🧪 테스트 5: 한국 시간대 기능\n');
    
    try {
        const kstTime = getCurrentKST();
        const isValidFormat = /\d{4}. \d{2}. \d{2}. \d{2}:\d{2}:\d{2}/.test(kstTime);
        
        return testResult(
            '한국 시간 포맷', 
            isValidFormat, 
            `현재 시간: ${kstTime}`
        );
    } catch (error) {
        return testResult('한국 시간 포맷', false, error.message);
    }
}

// 메인 테스트 실행 함수
async function runAllTests() {
    process.stdout.write('🚀 클로드 코드 자동 인사 프로그램 테스트 시작\n');
    process.stdout.write(`📅 테스트 실행 시간: ${getCurrentKST()}\n`);
    process.stdout.write('=' * 50 + '\n');
    
    const testResults = [];
    
    // 설정 테스트 (동기)
    testResults.push(testConfiguration());
    
    // 시간대 테스트 (동기)
    testResults.push(testTimezoneFunctionality());
    
    // 비동기 테스트들
    testResults.push(await testClaudeProcessCheck());
    testResults.push(await testClaudeMessageSending());
    testResults.push(await testFullGreetingExecution());
    
    // 결과 요약
    process.stdout.write('\n' + '=' * 50 + '\n');
    process.stdout.write('📊 테스트 결과 요약\n');
    
    const passedTests = testResults.filter(Boolean).length;
    const totalTests = testResults.length;
    const successRate = Math.round((passedTests / totalTests) * 100);
    
    process.stdout.write(`✅ 통과: ${passedTests}/${totalTests} (${successRate}%)\n`);
    
    if (passedTests === totalTests) {
        process.stdout.write('🎉 모든 테스트 통과! 프로그램이 정상 작동합니다.\n');
        process.exit(0);
    } else {
        process.stdout.write('⚠️ 일부 테스트 실패. 로그를 확인해주세요.\n');
        process.exit(1);
    }
}

// 개별 테스트 실행 기능
function runSpecificTest(testName) {
    switch (testName) {
        case 'process':
            return testClaudeProcessCheck();
        case 'message':
            return testClaudeMessageSending();
        case 'greeting':
            return testFullGreetingExecution();
        case 'config':
            return testConfiguration();
        case 'timezone':
            return testTimezoneFunctionality();
        default:
            process.stdout.write(`❌ 알 수 없는 테스트: ${testName}\n`);
            process.stdout.write('사용 가능한 테스트: process, message, greeting, config, timezone\n');
            process.exit(1);
    }
}

// 명령행 인터페이스
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        // 모든 테스트 실행
        runAllTests().catch(error => {
            process.stderr.write(`테스트 실행 중 오류: ${error.message}\n`);
            process.exit(1);
        });
    } else if (args[0] === '--help' || args[0] === '-h') {
        process.stdout.write('클로드 코드 자동 인사 프로그램 테스트 도구\n\n');
        process.stdout.write('사용법:\n');
        process.stdout.write('  node test-greet.js              # 모든 테스트 실행\n');
        process.stdout.write('  node test-greet.js <test-name>  # 특정 테스트 실행\n\n');
        process.stdout.write('사용 가능한 테스트:\n');
        process.stdout.write('  process   - 클로드 프로세스 확인\n');
        process.stdout.write('  message   - 메시지 전송 테스트\n');
        process.stdout.write('  greeting  - 전체 인사 프로세스 테스트\n');
        process.stdout.write('  config    - 설정 확인\n');
        process.stdout.write('  timezone  - 시간대 기능 확인\n');
        process.exit(0);
    } else {
        // 특정 테스트 실행
        const testName = args[0];
        runSpecificTest(testName).then(result => {
            process.exit(result ? 0 : 1);
        }).catch(error => {
            process.stderr.write(`테스트 실행 중 오류: ${error.message}\n`);
            process.exit(1);
        });
    }
}

module.exports = {
    testClaudeProcessCheck,
    testClaudeMessageSending,
    testFullGreetingExecution,
    testConfiguration,
    testTimezoneFunctionality,
    runAllTests
};
