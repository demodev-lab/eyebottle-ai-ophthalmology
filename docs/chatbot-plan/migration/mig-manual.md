## 아이보틀 챗봇 V2 마이그레이션 - 수동 절차 가이드

### 목적
- MCP 자동화가 실패하거나 제한될 때, 사람이 안전하게 같은 결과를 재현할 수 있도록 상세 절차를 제공합니다.

### 사전 체크 (KST 기준)
- 현재 시간: `TZ='Asia/Seoul' date '+%Y-%m-%d %H:%M:%S %Z'`
- 환경 변수: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`
- 권한: Supabase `service_role`로 SQL 실행 가능, RLS 이해 및 테스트 권한

---

## 1) 스키마 적용
아래 순서로 실행합니다. 이미 일부 테이블이 있다면 ALTER/정책/인덱스만 보강합니다.

1. 시스템 설정/사용자 예시/제공자/사용량 로그 테이블 및 인덱스 생성
   - 기준 문서: `docs/chatbot-plan/migration/mig-mcp.md`의 1) 스키마 명세
   - 노트: 반드시 `alter table .. enable row level security`와 정책 생성 포함
2. `updated_at` 자동 갱신 트리거 함수/트리거 생성
3. (선택) 집계/인기 쿼리 테이블과 트리거 생성

검증 쿼리(예시):
```sql
select table_name from information_schema.tables where table_schema='public' and table_name in (
  'chatbot_system_config','chatbot_user_examples','chatbot_providers','chatbot_usage_logs'
);
```

---

## 2) 코드 연결 (HYBRID 단계 권장)

목표: 기존 localStorage 로직에 Supabase 기반 저장소를 병행(HYBRID)하여 안전하게 전환.

필수 구현 파일(새로 추가):
- `src/lib/chatbot-v2/storage/supabase/system-config-storage.ts`
- `src/lib/chatbot-v2/storage/supabase/examples-storage.ts`
- `src/lib/chatbot-v2/storage/supabase/usage-manager.ts`
- `src/lib/chatbot-v2/storage/storage-factory.ts` (모드: LOCAL | SUPABASE | HYBRID)

구현 원칙:
- 서버사이드: 항상 Supabase 사용 (SSR/Route Handlers)
- 클라이언트: HYBRID 모드일 때 로컬과 Supabase 동시 업데이트, 네트워크 실패 시 로컬 폴백
- 타입 안전: 기존 `ChatbotV2*` 타입 재사용, 변환자는 작게 유지

팩토리 예시(개념):
```ts
export enum StorageMode { LOCAL='local', SUPABASE='supabase', HYBRID='hybrid' }
export class StorageFactory {
  static getExamplesStorage(mode=resolveMode()) { /* ... */ }
  static getSystemConfigStorage(mode=resolveMode()) { /* ... */ }
  static getUsageManager(mode=resolveMode()) { /* ... */ }
}
```

환경 플래그:
- `NEXT_PUBLIC_MIGRATION_MODE=true` → HYBRID
- `NEXT_PUBLIC_USE_SUPABASE=true` → SUPABASE(전환 완료 후)

---

## 3) 데이터 마이그레이션 실행

절차:
1. 백업
   - 클라이언트에서 localStorage 전체 백업(JSON) 다운로드
   - 서버 메모리(사용량) 상태는 로그로 스냅샷
2. 이관
   - 사용자별 활성 예시: `chatbot_user_examples`로 upsert(batch)
   - 시스템 설정: 활성 1건 보장, 텍스트/파일 경로 동시 보관
   - 사용량: 일일 카운트→간단 로그로 변환하여 `chatbot_usage_logs` 삽입
3. 검증
   - 사용자별 예시 건수 비교(local vs db)
   - 샘플 레코드 내용 비교(title/tags/order_index)
   - 사용량 일치(일자/카운트) 확인
4. HYBRID 활성화
   - `.env`에 `NEXT_PUBLIC_MIGRATION_MODE=true` 설정 후 재시작

샘플 업서트(예시):
```sql
insert into public.chatbot_user_examples (
  user_id, category, title, input_example, output_example, order_index, is_active, tags
) values
  ('user-123','diagnosis_certificate','녹내장 진단서','입력','출력',0,true,'{}')
on conflict (id) do nothing;
```

---

## 4) 검증 체크리스트
- 스키마
  - [ ] 모든 테이블/컬럼/인덱스/트리거/RLS 존재
- 데이터
  - [ ] 예시 건수(local=DB)
  - [ ] 샘플 예시 내용 일치(title,tags,order_index)
  - [ ] 사용량(오늘) 카운트 합리적 일치
- 런타임
  - [ ] HYBRID: 작성/수정/삭제 시 로컬·DB 동시 반영
  - [ ] API 응답 정상, Provider 동작 정상

문제 발생 시(가이드):
- 스키마 누락 → 해당 DDL만 재실행(idempotent)
- RLS로 인한 0건 → JWT/역할/정책 조건 확인(auth.uid()::text = user_id)
- 인덱스 미적용 → 인덱스 생성 후 `explain analyze`로 재확인

---

## 5) 배포 전략
1) 스테이징
- HYBRID로 충분히 테스트(성능/오류율/데이터 일치)
2) 프로덕션 Canary
- 10% 사용자만 `NEXT_PUBLIC_USE_SUPABASE=true` 강제
- 에러율/응답시간/토큰 사용량 모니터링
3) 전체 전환
- 문제 없으면 100% 전환, 1주 뒤 localStorage 폴백 비활성화

---

## 6) 롤백 절차
1. Feature Flag 비활성화
   - `NEXT_PUBLIC_USE_SUPABASE=false`
   - `NEXT_PUBLIC_MIGRATION_MODE=false`
2. localStorage 백업 복원(JSON import)
3. 캐시 클리어/재시작

---

## 7) 참고 자료
- 스키마 권위 문서: `docs/chatbot-plan/migration/mig-mcp.md`
- Supabase RLS Guide: https://supabase.com/docs/guides/auth/row-level-security
- JavaScript Client: https://supabase.com/docs/reference/javascript




