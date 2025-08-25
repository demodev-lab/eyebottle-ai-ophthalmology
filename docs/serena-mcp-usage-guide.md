# Serena MCP 활용 가이드

이 가이드는 Serena MCP (Model Context Protocol) 서버의 설치와 효과적인 사용법을 설명합니다.

## 개요

Serena는 LLM을 코드베이스에서 직접 작업할 수 있는 완전한 기능을 갖춘 에이전트로 전환하는 강력한 코딩 에이전트 툴킷입니다. IDE의 기능과 유사한 세맨틱 코드 검색 및 편집 도구를 제공합니다.

### 주요 특징

- **언어 서버 기반**: 16개 이상의 프로그래밍 언어 지원
- **심볼 레벨 코드 이해**: 파일 전체를 읽지 않고도 정확한 코드 조작 가능
- **무료 오픈소스**: 구독 없이 사용 가능
- **플랫폼 독립적**: 다양한 MCP 클라이언트와 호환

## 설치

### 사전 요구사항
- Python 3.11+
- uv (Python 패키지 관리자)

### 설치 단계
1. **uv 설치**:
   ```bash
   curl -LsSf https://astral.sh/uv/install.sh | sh
   source $HOME/.local/bin/env
   ```

2. **Serena 클론**:
   ```bash
   git clone https://github.com/oraios/serena ~/serena
   ```

3. **MCP 구성 추가** (`.mcp.json`):
   ```json
   "serena": {
     "name": "Serena Code Agent",
     "command": "uv",
     "args": [
       "run",
       "--from",
       "git+https://github.com/oraios/serena",
       "serena",
       "start-mcp-server"
     ],
     "env": {}
   }
   ```

## 기본 사용법

### MCP 서버 시작

#### 로컬에서 실행
```bash
cd ~/serena
uv run serena start-mcp-server --project /path/to/your/project
```

#### 프로젝트와 함께 시작
```bash
uv run serena start-mcp-server --project /home/usereyebottle/projects/new-eyebottle
```

### 프로젝트 활성화
AI와의 대화에서:
```
"Activate the project /home/usereyebottle/projects/new-eyebottle"
```

## 주요 도구들

### 파일 시스템 도구

| 도구명 | 설명 | 예시 |
|--------|------|------|
| `read_file` | 파일 내용 읽기 | 특정 파일의 코드 확인 |
| `create_text_file` | 새 파일 생성 | 새로운 컴포넌트 파일 생성 |
| `list_dir` | 디렉터리 목록 확인 | 프로젝트 구조 파악 |
| `find_file` | 파일명으로 검색 | 특정 파일 위치 찾기 |
| `search_for_pattern` | 패턴/텍스트 검색 | 함수나 변수 사용처 검색 |

### 심볼 기반 코드 도구

| 도구명 | 설명 | 예시 |
|--------|------|------|
| `get_symbols_overview` | 파일의 심볼 구조 개요 | 클래스, 함수, 변수 목록 |
| `find_symbol` | 특정 심볼 찾기 | 함수 정의 위치 찾기 |
| `find_referencing_symbols` | 심볼 참조 찾기 | 함수 호출 위치들 찾기 |
| `replace_symbol_body` | 심볼 내용 교체 | 함수 구현 전체 교체 |
| `insert_after_symbol` | 심볼 뒤에 코드 삽입 | 메서드 추가 |
| `insert_before_symbol` | 심볼 앞에 코드 삽입 | import 문 추가 |

### 메모리 시스템

| 도구명 | 설명 | 활용 |
|--------|------|------|
| `write_memory` | 프로젝트 지식 저장 | 아키텍처 정보 저장 |
| `read_memory` | 저장된 지식 읽기 | 이전 대화 컨텍스트 복원 |
| `list_memories` | 메모리 목록 확인 | 저장된 정보 확인 |
| `delete_memory` | 메모리 삭제 | 오래된 정보 제거 |

### 기타 도구

| 도구명 | 설명 | 활용 |
|--------|------|------|
| `execute_shell_command` | 셸 명령 실행 | 빌드, 테스트 실행 |
| `activate_project` | 프로젝트 활성화 | 다른 프로젝트로 전환 |
| `switch_modes` | 모드 전환 | 작업 방식 변경 |

## 효과적인 사용 팁

### 1. 프로젝트 온보딩
새 프로젝트 시작 시:
```
"Perform onboarding for this project"
```
- 프로젝트 구조 분석
- 주요 컴포넌트 이해
- `.serena/memories/`에 지식 저장

### 2. 메모리 활용
- **위치**: `.serena/memories/` 디렉터리
- **형식**: 마크다운 파일
- **용도**: 프로젝트 아키텍처, 설계 결정, 주요 패턴 저장

### 3. 대규모 프로젝트 최적화
```bash
# 프로젝트 인덱싱 (성능 향상)
uv run serena project index
```

### 4. 컨텍스트 관리
- **긴 작업**: 새 대화로 분할
- **메모리 생성**: 진행상황 요약 저장
- **컨텍스트 절약**: 필요한 코드만 읽기 요청

## 설정 및 커스터마이징

### 설정 파일 편집
```bash
uv run serena config edit
```

### 주요 설정
- **Contexts**: `desktop-app`, `agent`, `ide-assistant`
- **Modes**: `planning`, `editing`, `interactive`, `one-shot`

### 프로젝트별 설정
- **위치**: `.serena/project.yml`
- **내용**: 언어 서버 설정, 제외 파일 패턴 등

## 모니터링 및 디버깅

### 웹 대시보드
- **URL**: `http://localhost:24282/dashboard/index.html`
- **기능**: 로그 확인, 사용 통계, 서버 종료

### 로그 파일
- **위치**: `~/.serena/logs/`
- **내용**: 언어 서버 통신, 도구 실행 로그

## 문제 해결

### 일반적인 문제들

1. **언어 서버 크래시**
   - 자동 재시작됨
   - 대시보드에서 상태 확인

2. **Windows 라인 엔딩 문제**
   ```bash
   git config --global core.autocrlf true
   ```

3. **프로세스 정리**
   - 대시보드에서 서버 종료
   - 수동으로 Python 프로세스 종료

4. **포트 충돌**
   - 높은 포트 번호로 자동 할당
   - 대시보드 URL 확인

### 성능 최적화

1. **프로젝트 구조화**
   - 모듈화된 코드 구조 유지
   - 적절한 타입 어노테이션 사용

2. **Git 상태 관리**
   - 작업 시작 전 깨끗한 상태 유지
   - `git diff`로 변경사항 확인

3. **테스트 및 린팅**
   - 자동화된 테스트 환경
   - 의미 있는 에러 메시지

## 실제 사용 예시

### 새 기능 개발
```
1. "Activate the project /path/to/project"
2. "Perform onboarding"
3. "Find all React components that handle user authentication"
4. "Create a new component for password reset functionality"
5. "Add proper TypeScript types for the new component"
```

### 버그 수정
```
1. "Search for pattern 'AuthError' in the codebase"
2. "Find referencing symbols for the handleLogin function"
3. "Read the memory about authentication flow"
4. "Replace the symbol body for validatePassword with improved logic"
```

### 리팩토링
```
1. "Get symbols overview for UserService.ts"
2. "Find all files that import UserService"
3. "Create a summary of the refactoring plan and write it to memory"
4. "Replace symbol body for each method with improved implementation"
```

## 언어별 지원

### 완전 지원 언어
- **Python**: Pylsp 사용
- **TypeScript/JavaScript**: TypeScript Language Server
- **PHP**: Intelephense (라이센스 키로 프리미엄 기능)
- **Go**: gopls 필요
- **Rust**: rust-analyzer (rustup 필요)
- **C#**: OmniSharp
- **Java**: Eclipse JDT (초기 시작 느림)

### 실험적 지원
- **Ruby**, **Swift**, **Elixir**, **Clojure**, **Bash**, **C/C++**

## 다른 MCP 서버와의 통합

### 충돌 주의사항
- **Filesystem MCP**와 중복 기능
- 도구명 충돌 가능성 확인

### 권장 조합
- **Serena**: 코드 분석 및 편집
- **GitHub MCP**: 저장소 관리
- **Slack MCP**: 팀 커뮤니케이션
- **Brave Search**: 웹 검색

## 결론

Serena MCP는 코딩 작업의 효율성을 크게 향상시킬 수 있는 강력한 도구입니다. 특히 대규모 코드베이스에서 정확한 코드 탐색과 편집이 필요한 경우 그 진가를 발휘합니다. 프로젝트의 특성에 맞게 설정을 조정하고, 메모리 시스템을 적극 활용하여 더욱 효과적으로 사용하시기 바랍니다.

---

*이 가이드는 Serena v0.1.4 기준으로 작성되었습니다. 최신 기능과 업데이트는 [공식 저장소](https://github.com/oraios/serena)를 확인하세요.*