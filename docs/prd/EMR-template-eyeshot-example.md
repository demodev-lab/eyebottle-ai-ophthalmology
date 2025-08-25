좌 Eylea #34  경과  8주5일 0.15/0.5

# EMR 복사 기능 예시 및 설계

## 개요
EyeShot 시스템에서 당일 진료 차트용으로 생성되는 EMR 텍스트 복사 기능입니다.
- MyoCare의 성공적인 EMR 시스템 패턴 참조
- 커스터마이징 가능한 템플릿 시스템
- 시점별 데이터 구분 (과거 주사 vs 오늘 주사)
- 양안 표기법 지원

## EMR 복사 기능 구분

### 1. 당일 차트용 EMR (상세 형식)
**용도**: 당일 진료 기록을 EMR에 붙여넣기
**특징**: 
- 상세한 진료 내용 및 소견 포함
- 검사 결과 및 치료 계획 명시
- 의료진이 읽기 쉬운 서술형

### 2. 참고사항용 EMR (약식 형식) - 향후 구현
**용도**: EMR 내부 참고사항에 주사 이력 요약
**특징**:
- 주사 이력 약식 정리 (날짜 포함)
- 산정특례 정보 포함
- 간결한 코드형 표기

## 당일 차트용 템플릿 구조

### 기본 형식
```
[눈] [약물] #[회차] 경과 [간격] VA:[시력]

[진단명]
[과거 치료 이력]

[OCT 소견]

rec) [다음 치료 계획]
[다음 검사]

[주사코드] ([총 누적 회차])
```

### 시점 구분
- **상단부**: 지난 주사 기준 (과거 → 현재)
- **하단부**: 오늘 주사 기준 (현재 → 미래)

### 양안 표기법
- **단안**: `IVEY (OS - 35회)`
- **양안**: `IVEY (OD - 15회) IVEY (OS - 35회)` (한 줄 표기)

### 변수 시스템
- 자동 채워지는 변수: 환자 정보, 주사 기록, 회차 계산
- 수동 입력 변수: OCT 소견, 치료 계획, 커스텀 코멘트
- 질환별/약물별 맞춤 템플릿 지원

---

## EMR 예시들

### 예시 1: 표준 아일리아 주사 (단안)
좌 Eylea #35 경과 8주5일 0.15/0.5

양 vitelliform, 좌 wet ARMD

좌 2015~ Lucentis x17, Eylea x34(2m)

OU macular pigment changes/ vitelliform material

OS FVPED (+), SRF(-), DA(-)

OD MNV-, depigmentation, cRORA+

rec) OS Eylea #35 then 10w

다음 양 교 wf octA

IVEY ( OS -  35 회)

---

좌Eyleea 8mg #2경과 9주 2일 0.8/0.7

좌 nAMD: Ava x3(2022-23),Beo x1(24.5) Eyl x4

8mg x2 (2m)

OD extraF type-1 MNV 2 군데(S-T & inf.) DA(-)

OS type-1 MNV+, SRF(-) 소실, PED(+) 증가

rec) OS Eylea 8mg #3 then 2개월 뒤 F/U

다음 양 교 wf octA

IVE8 ( OS  -  3 회)

---

좌 LucenBS #1경과 8주

당화혈색소 6.5

rec) OS LucenBS #2 then 8w

8w

다음 양 교 wf octM 좌산후 PRP add

IVBS (OS - 2 회)

---

좌Beovu  #1경과 13주 1일 0.9/0.9

좌 wet ARMD Eylea x8(2018-20),

R no MNV sign

L type-1 MNV: PED (+) 재발

no vasculitis sign

rec) 좌 Beovu #2 : 사정이 있어 다음주 예약

12주

다음 양 교 wf octA

---

양Eylea경과 9주 0.3/0.2

우 nAMD 2022~ Ava x1, aflibercept x14(2m)

좌 nAMD 2018~ Eylea x24(2m)

rec) OU Eylea #15/#25

* 10주 연장 시도

다음 양 교 wf octA

IVEY ( OD  -  15 회) IVEY ( OS  -  25회)

---

좌 Vabysmo 1# 9주3일 경과 0.9/0.6

당화혈색소 6.3

좌 VH: PPV cat(2024) ME: Vaby x1(2m)

OD extraF multifocal ME

OS ME 더 증가, foveal CME, CSMT 380

rec) OS Vabysmo #2 then 2개월 뒤 F/U

다음 양 교 wf octM

IVVB (OS - 2 회)

---

os BRVO with ME

os fd 하부 BRVO, macula branch

os ME + retinal hemo

IVBS (OS  - 1 회)

2-3일뒤 os wf

1달후 F/U

양안 교정 wf 양안 OCTM + OS IVBS 2# 고려

---

ou moderate NPDR

OCTa od subfoveal MNV+, DA + SRF ++

1달뒤

양안 교정 wf, G-OCTM, stereo, red free, V/F pachy

IVEY ( OD  -  4 회)

---

od fd stable, os fd 황반부 반사 소실

OCTa od PED: no MNV

os subfoveal MNV+ SRF(감소, 소량 남음)

IVEY ( OS  -  2 회)

2-3일뒤 os wf

1달뒤 양안 교정 wf 좌안 OCTa