# MyoCare (근시케어 차트) 시스템 아키텍처 분석

## 개요
MyoCare는 근시 진행 관리를 위한 완전한 임상 관리 시스템으로, 환자 데이터베이스, 대시보드, 차트 시각화, 설정 관리를 포함한 포괄적인 기능을 제공합니다.

## 경로 구조 (/myocare)
```
/myocare/
├── layout.tsx              # 메인 레이아웃 (헤더, 네비게이션, 토스터)
├── page.tsx                # 리다이렉트 → /myocare/dashboard
├── dashboard/page.tsx      # 📊 통계 대시보드
├── patients/page.tsx       # 👥 환자 목록 관리
├── patients/[id]/
│   ├── chart/page.tsx      # 📈 개별 환자 차트
│   ├── examinations/page.tsx # 📋 검사 기록
│   └── visits/new/page.tsx # ➕ 새 방문 기록
└── settings/page.tsx       # ⚙️ 시스템 설정
```

## 핵심 컴포넌트 구조

### 1. 레이아웃 시스템
- **MyoCareLayout**: 공통 레이아웃 (StickyAppHeader + TabNavigation)
- **MyoCareTabNavigation**: 대시보드, 환자관리, 설정 탭
- **StickyAppHeader**: 페이지 제목, 데모영상 버튼, 퀵네비게이션

### 2. 대시보드 (/dashboard)
- **핵심 지표**: 전체환자, 고위험군, 중위험군, 정상군, 활성환자
- **치료방법 분포 차트**: 파이 차트 (동적 로딩)
- **위험도 분포 차트**: 막대 차트 (동적 로딩)
- **실시간 통계**: Supabase 연동 데이터

### 3. 환자 관리 (/patients)
- **환자 목록**: 테이블 형태, 검색/필터링 기능
- **CRUD 작업**: 환자 추가/수정/삭제
- **위험도 계산**: 근시 진행 속도 기반 자동 분류
- **마지막 방문일**: 활성 환자 상태 표시

### 4. 환자 차트 (/patients/[id]/chart)
- **MyoCareChart**: Recharts 기반 시계열 차트
- **양안 데이터**: S.E.(구면렌즈대응치), 안축장 길이
- **진행 구간**: 치료 기간별 색상 구분
- **EMR 연동**: 설정 기반 템플릿으로 복사 기능

## 데이터 모델

### 주요 타입 (src/types/database.ts)
```typescript
interface Patient {
  id: string;
  name: string;
  birth_date: string;
  created_at: string;
  // ... 기타 필드
}

interface MyoCareVisit {
  id: string;
  patient_id: string;
  visit_date: string;
  right_se: number;
  left_se: number;
  right_al: number;
  left_al: number;
  treatment_method: TreatmentMethod;
}

enum RiskLevel {
  LOW = 'low',      // ≤0.3mm/yr
  MEDIUM = 'medium', // 0.3-0.6mm/yr
  HIGH = 'high'     // >0.6mm/yr
}
```

## 인증 시스템
- **Clerk**: 사용자 인증 (Google OAuth)
- **Supabase Auth**: 데이터베이스 행 수준 보안
- **ensureUserAndGetId**: Clerk ↔ Supabase 연동 헬퍼

## 상태 관리
- **React Hooks**: useState, useEffect, useCallback
- **Local Storage**: 임시 데이터 (마이그레이션 단계)
- **Supabase**: 영구 데이터 저장소
- **Toast 알림**: Sonner 라이브러리

## 차트 및 시각화
- **Recharts**: 시계열 차트, 파이 차트, 막대 차트
- **동적 로딩**: 번들 크기 최적화
- **반응형 디자인**: 모바일부터 데스크톱까지
- **색상 시스템**: 치료 방법별 커스터마이징 가능

## 핵심 기능
1. **환자 등록 및 관리**: 개인정보, 치료 이력
2. **검사 데이터 입력**: 양안 S.E., 안축장 길이
3. **자동 위험도 계산**: 진행 속도 기반 분류
4. **시각화**: 진행 추세 차트, 통계 대시보드
5. **EMR 연동**: 설정 기반 템플릿 복사
6. **설정 관리**: 임계값, 색상, 템플릿 커스터마이징