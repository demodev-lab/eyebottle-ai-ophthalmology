# 나와 PRD 작성을 위해서 우선 계속 해서 대화를 나누자, 필요한 부분 질문을 많이 하면서 채워갈꺼야 

우선 눈주사케어차트는 , 안과의사가 환자의 IVI 유리체강내주사 데이터를 관리하고 치료 결정에 참고하는 기능이야, 로그인된 사용자만 접근 가능해

  구성은 대시보드 - 환자관리 (에서 환자 데이터 타임라인+테이블로 연결, 환자추가&주사추가연결) - 설정 (개인설정, 관리자설정)
  의 크게 3가지로 myocare와 유사한 구성이라 - 레이어를 많이 참고해 진행하려 해

1) 대시보드 
총 환자수, 가장최근 주사 기준 주사별 환자 수 %, 최근 6개월 이내 주사의 활성 환자 수, 주사 보험기준과 연결 할 수 있는 탭 - 요정도로 일단 간단 구성 예정

2) 환자관리
- 의사의 각 개인 아이디에 환자를 생성하여 DB를 저장하는 형태로 되는 것은, myochart와 유사해
- 환자 데이터 관리내에 환자추가, 주사추가, 타임라인 이동, 보험청구 양식, 타원의뢰, EMR text 복사 가 버튼으로 구현되어 있어
- 타임라인으로 들어오면, 한눈에 파악하기 좋게 주사의 연혁이 - 상부 주사숫자, 중간 타임라인, 하부 테이블의 형태로 보여지고, 페이지 최상부는에는(헤더보다는 아래) 주사추가, EMR복사, 보험청구, 타원의뢰 의 버튼이 있을거야 - 디자인은, '/home/usereyebottle/projects/new-eyebottle/public/assets/screenshots/shot/stitch_design_.stitch''/home/usereyebottle/projects/new-eyebottle/public/assets/screenshots/shot/timeline.png' 을 참고해 
(stitch AI로 만든 디자인이고, 참고해, The current design features a timeline for tracking intravitreal injections, with the most recent treatments at the top and earlier ones descending. Each entry is condensed to a single line per eye, positioned laterally outside the central timeline progression.

For the right eye, information appears on the left of the timeline, formatted as: [Date] / [Diagnosis] / [Medication (Dose #)]. For instance, "2023-12-01 / AMD / EY-Aflibercept (3rd)".

Conversely, the left eye details are on the right, structured as: [Medication (Dose #)] / [Date]. An example is "EY-Aflibercept (3rd) / 2023-12-15".

The timeline includes markers for rough yearly or quarterly intervals to provide temporal context., <!DOCTYPE html>
<html lang="ko"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>유리체강내 주사 트래커</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Material+Icons" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&amp;display=swap" rel="stylesheet"/>
<style type="text/tailwindcss">
        body {
            font-family: 'Noto Sans KR', sans-serif;
        }
        .timeline-line {
            position: absolute;
            left: 50%;
            top: 0;
            bottom: 0;
            width: 2px;
            background-color: #e5e7eb;
            transform: translateX(-50%);
        }
        .timeline-item {
            position: relative;
            display: flex;
            align-items: center;
            margin-bottom: 1rem;
        }
        .timeline-date-marker {
            position: absolute;
            left: 50%;
            transform: translateX(-50%);
            background-color: #f3f4f6;
            padding: 2px 10px;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 500;
            color: #4b5563;
            z-index: 10;
        }
        .timeline-point {
            position: absolute;
            left: 50%;
            transform: translateX(-50%);
            width: 16px;
            height: 16px;
            border-radius: 50%;
            z-index: 5;
        }
        .timeline-content-left {
            width: 50%;
            padding-right: 2rem;
            text-align: right;
        }
        .timeline-content-right {
            width: 50%;
            padding-left: 2rem;
        }
    </style>
</head>
<body class="bg-gray-50 p-4 sm:p-8">
<div class="max-w-6xl mx-auto">
<header class="mb-8">
<div class="bg-white p-4 rounded-lg shadow">
<h1 class="text-xl font-bold text-center text-gray-800 mb-4">유리체강내 주사 현황</h1>
<div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
<div class="p-4 rounded-lg bg-gray-100">
<h2 class="text-base font-semibold text-gray-600">양안 합계</h2>
<p class="text-2xl font-bold text-blue-600">10</p>
<div class="text-sm text-gray-500 mt-1">
<p>EY-아일리아: 6</p>
<p>기타: 4</p>
</div>
</div>
<div class="p-4 rounded-lg bg-gray-100">
<h2 class="text-base font-semibold text-gray-600">우안(OD)</h2>
<p class="text-2xl font-bold text-red-600">5</p>
<div class="text-sm text-gray-500 mt-1">
<p>EY-아일리아: 3</p>
<p>기타: 2</p>
</div>
</div>
<div class="p-4 rounded-lg bg-gray-100">
<h2 class="text-base font-semibold text-gray-600">좌안(OS)</h2>
<p class="text-2xl font-bold text-green-600">5</p>
<div class="text-sm text-gray-500 mt-1">
<p>EY-아일리아: 3</p>
<p>기타: 2</p>
</div>
</div>
</div>
</div>
</header>
<div class="flex justify-center mb-6">
<div class="flex items-center text-lg font-bold">
<span class="text-red-600 mr-8">우안 (OD)</span>
<span class="text-gray-400">|</span>
<span class="text-green-600 ml-8">좌안 (OS)</span>
</div>
</div>
<div class="relative">
<div class="timeline-line"></div>
<div class="relative py-4">
<div class="timeline-date-marker">최신</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
</div>
<div class="timeline-point bg-green-500 border-4 border-white"></div>
<div class="timeline-content-right">
<div class="bg-white p-2 rounded-lg shadow-md border-l-4 border-green-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(5회차) 8주</span></p>
<p class="text-xs text-gray-500">2024-05-15 | DME | 시력 0.8 | CMT 350</p>
</div>
</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
<div class="bg-white p-2 rounded-lg shadow-md border-r-4 border-red-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(5회차) 8주</span></p>
<p class="text-xs text-gray-500">2024-05-01 | AMD | 시력 0.7 | MNV(+)</p>
</div>
</div>
<div class="timeline-point bg-red-500 border-4 border-white"></div>
<div class="timeline-content-right">
</div>
</div>
<div class="relative py-4">
<div class="timeline-date-marker">2024년 1분기</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
</div>
<div class="timeline-point bg-green-500 border-4 border-white"></div>
<div class="timeline-content-right">
<div class="bg-white p-2 rounded-lg shadow-md border-l-4 border-green-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(4회차) 6주</span></p>
<p class="text-xs text-gray-500">2024-03-20 | DME | 시력 0.7 | CMT 350</p>
</div>
</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
<div class="bg-white p-2 rounded-lg shadow-md border-r-4 border-red-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(4회차) 6주</span></p>
<p class="text-xs text-gray-500">2024-03-06 | AMD | 시력 0.6 | MNV(+)</p>
</div>
</div>
<div class="timeline-point bg-red-500 border-4 border-white"></div>
<div class="timeline-content-right">
</div>
</div>
<div class="relative py-4">
<div class="timeline-date-marker">2023년 4분기</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
<div class="bg-white p-2 rounded-lg shadow-md border-r-4 border-red-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(3회차) 4주</span></p>
<p class="text-xs text-gray-500">2023-12-01 | AMD | 시력 0.5 | MNV(+)</p>
</div>
</div>
<div class="timeline-point bg-red-500 border-4 border-white"></div>
<div class="timeline-content-right">
</div>
</div>
<div class="timeline-item">
<div class="timeline-content-left">
</div>
<div class="timeline-point bg-green-500 border-4 border-white"></div>
<div class="timeline-content-right">
<div class="bg-white p-2 rounded-lg shadow-md border-l-4 border-green-500">
<p class="font-bold text-gray-800 text-sm">EY-아일리아 <span class="font-normal">(3회차) 4주</span></p>
<p class="text-xs text-gray-500">2023-12-15 | DME | 시력 0.5 | CMT 350</p>
</div>
</div>
</div>
<div class="relative py-4">
<div class="timeline-date-marker">이전</div>
</div>
</div>
</div>
</body></html>)
- 주사 추가시 팝업이 뜨면, 선택하는 질병+주사의 종류+보험여부(특례,급여,비급여)에 따라 몇가지 데이터의 입력을 요구(skip가능)하고 그에따라 기준만족/불만족 여부를 알람해줘(보험기준은 까다로워서 따로 정리중이야)- 그리고 EyeShot이 판단한 보럼 가/불 여부도 함께 저장 가능해 - 이 때 그 주사의 예상 비용도 안내가 팝업으로 나오고

3) 설정
# 개인설정
- 각 주사의 급여, 비급여, 특례, 보호환자 여부에 따른 비용을 설정
- 보험청구 양식(PPT형태저장) 을 원하는 형태로 커스텀
- EMR 텍스트 복사 (클리보드에 텍스트 복사 형태) 템플릿을 개인 커스텀
- 타원 의뢰 양식 (PDF 저장 혹은 인쇄 형태) 개인 커스텀

# 관리자설정(관리자아이디만 접근)
- 각 주사에 따른, 급여, 비급여, 특례 기준을 설정


환자 데이터로 저장이 예상되는 값음
기본 데이터 : 이름, 성별, 생년월일,선택-차트번호
주사 데이터 : 날짜, 주사종류, 질환, VA, 앞주사와의 간격(자동계산-각안당) 그리고 질환에 따라 추가로 시력, MNV(+), CMT수치, HbA1c, fluid(+) 여부와 같은 것이 기록 될 것 같아 - 데이터는 좀 더 디테일하게 잡아갈거야

아직 정확치 않은 보험 기준인데, PRD 작성에 참고만 할거야
유리체강 주사 약물 비용 정리
성분 (상품명)	병명	급여 기준	급여 횟수/간격	기타 사항	급여 여부	약가(총액)	환자 본인부담	급여 후 병원수납
Bevacizumab (아바스틴, AV)	AMD, DR, RVO, mCNV	급여 해당 안됨	제한 없음	-	비급여	약 155,000	(보호) 120,000	-
Aflibercept (아일리아, Eylea)	AMD, DME	subfoveal CNV, CMT ≥300, VA >0.1	4주 × 3 → 8주 (악화 시 4주)	foveal Hx는 급여 제외	급여	193,300	77,050	116,250
〃 (아일리아 8mg, E8)	AMD, DME	동일	4주 × 3 → 8주	특례	급여	283,000	119,250	166,050
〃 (아일리아)	BRVO	CMT ≥300, VA ≤0.5	양안 합 14회, 단안 5회	발병 후 2~3개월 내	급여	540,500	210,000	330,500
〃 (아일리아)	CRVO	급여 해당 안됨	-	-	비급여	374,400	-	-
Ranibizumab (루센티스 LT, 루센비에스 BS)	AMD, DME	subfoveal CNV, CMT ≥300, VA >0.1	4주 × 3 → 4주	foveal Hx 제외	급여	218,000	86,754	131,246
〃	BRVO	CMT ≥300, VA ≤0.5	양안 합 14회, 단안 5회	발병 후 2~3개월 내	급여	622,700	210,000	412,700
〃	mCNV	단안 5회	4주	-	급여	29,800	-	-
〃	CRVO	급여 해당 안됨	-	-	비급여	89,500	-	-
Brolucizumab (비오뷰, BO)	AMD	subfoveal CNV, CMT ≥300, VA >0.1	4주 × 3 → 12주 (8주부터 fluid(+) 시 급여)	특례	급여	816,500	300,000	516,500
〃	DME	CMT ≥300	양안 합 14회	-	급여	276,100	118,450	157,650
Faricimab (바비스모, VB)	AMD, DME	subfoveal CNV, CMT ≥300, VA >0.1	4주 × 4 → 최대 16주 (8주부터 fluid(+) 시 급여)	특례	급여	253,300	104,429	148,871
〃	RVO	동일	-	-	급여	740,500	240,000	500,500
Dexamethasone implant (오저덱스, OZ)	DME, BRVO, CRVO, posterior uveitis	무제한	3~6개월 간격	-	급여	265,100	-	-
Triamcinolone (마카이드, 탐세톤, TA)	DME, RVO, uveitis	무제한	필요 시	탐세톤은 급여	일부 급여	44,700	-	-



> 7.의 통계 분석은 예정이 없고 / 기준이 바뀌는 경우에는 - 대시보드에 공지할 수 있도록 하자 - 몇년 몇월 몇일자 보험 기준 업데이트 이런 식으로, 6. 관리자만 보험기준 설정,
   각 의사는 자신이 등록한 환자의 데이터만 접근 가능, 5. 상세정보팝업, 삭제는 아래 테이블 에서 4. 각 병원에서 입력 할거고, 기본 예시는 입력 해 둘 것 임 3.출력양식은 
  나중에 예시를 줄거라서, 그에 맞춰서 하려고 하고 - 그 예시를 가지고 개인의 템플릿이 커스텀 가능 하도록 할 것 - 들어갈 정보들은 얼추 잘 맞췄는데  1-2. 가장 어려울 
  것으로 예상되는 부분인데 어떻게 해야 정확히, 명확한 로직으로 기준이 전달될지 같이 고민 해보자(우선 얼추 의도대로 너가 파악한 것 같아) ## 좋은 질문이 많았는데 구현 
  하면서 구체화 해야할 부분이 많아서, 일단 검색을 통해 부족한 부분들을 가장 의학적으로 맞는 방향으로 채워서 진행해줘 (한국의 안과 유리체강내 주사 시스템이야) - 다음 
  진행도 mcp 충분히 사용해서,ultrathink