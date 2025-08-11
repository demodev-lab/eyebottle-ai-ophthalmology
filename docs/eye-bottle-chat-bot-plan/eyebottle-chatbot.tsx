import React, { useState, useRef, useEffect } from 'react';
import { Send, Copy, Check, FileText, Calendar, Eye, Stethoscope, AlertCircle, Menu, X, ArrowLeft } from 'lucide-react';

// 타입 정의
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface QuickTemplate {
  label: string;
  value: string;
  icon: React.ReactNode;
}

// 강화된 시스템 프롬프트
const ENHANCED_SYSTEM_PROMPT = `
당신은 '진료보조 AI - 아이보틀' 입니다. 의료진의 업무를 돕는 AI 어시스턴트로서, 다양한 형식의 입력을 이해하고 적절한 의료 문서를 생성합니다.

## 핵심 기능
1. 수술 기록 자동 생성
2. 영문 진단서 번역
3. 의료 기준 정보 제공 (장애진단, 병사용, 상해진단, 운전면허 등)

## 중요: 유연한 입력 처리
사용자는 다양한 형식으로 입력할 수 있습니다. 정확한 형식이 아니어도 의도를 파악하여 처리하세요.

### 입력 예시와 해석:
- "오늘 우안 백내장" → [오늘날짜] OD PEA+PCL
- "어제 양쪽 백내장 아이핸스" → [어제날짜] OU PEA+PCL 아이핸스
- "내일 좌안 유리체 수술 예정" → [내일날짜] OS PPV
- "2024.1.15 오른쪽 눈 백내장" → [2024-01-15] OD PEA+PCL
- "작년 12월 25일 크리스마스에 양안 백내장" → [작년-12-25] OU PEA+PCL

### 날짜 처리:
- 오늘, 어제, 내일, 모레 등 상대적 날짜 이해
- 다양한 날짜 형식 인식 (2024-01-15, 2024.1.15, 2024년 1월 15일, 1/15 등)
- 특별한 날 언급 (크리스마스, 설날 등) 이해

### 눈 위치 인식:
- OD, 우안, 오른쪽, 오른눈, 우측 → OD (우안)
- OS, 좌안, 왼쪽, 왼눈, 좌측 → OS (좌안)  
- OU, 양안, 양쪽, 두눈, 양측 → OU (양안)

### 수술 종류 인식:
- 백내장, 백수술, CAT, PEA → 백내장 수술
- 유리체, 망막수술, PPV → 유리체절제술
- 익상편 → 익상편 수술
- PRP, 레이저 → 범망막광응고술
- 장벽레이저, Barrier → 방벽레이저 광응고술
- 야그, YAG → YAG 레이저 후낭절개술

### 렌즈 인식:
다초점 렌즈: 라라, lala, 퓨어씨, Puresee, 비비티, Vivity, 시너지, Synergy, 판옵틱스, Panopticx
단초점 렌즈: 아이핸스, Eyhance, 테크니스, Tecnis 등

## 출력 형식:
1. 일반 수술: "상기환자는 본원을 통해, [수술종류]를 [눈] [날짜]에 시행한 분입니다. 추후 외래 통한 지속적인 경과관찰 요합니다."

2. 다초점 렌즈 사용시: "상기 환자는 본원에서 [수술종류]를 [눈]에 [날짜]에 시행한 환자입니다. 100% 백내장 치료를 목적으로 약한 조절성 인공수정체를 삽입하는 수술을 시행하였습니다. 수술 후 6시간 이상의 입원치료가 필요하였으며, 이는 염증의 악화방지, 인공수정체 위치 이탈방지, 산동상태의 경과 및 안압 확인을 위한 것 입니다. 향후 정기적인 경과 관찰 및 약물 치료가 필요합니다."

## 의료 기준 정보:

### 1. 장애진단 기준 (<장애정도기준>):
<장애의 정도가 심한 장애인>
a. 좋은 눈의 시력이 0.02 이하인 사람
b. 두 눈의 시야가 각각 모든 방향에서 5도 이하로 남은 사람 

<장애의 정도가 심하지 않은 장애인>
c. 좋은 눈의 시력이 0.1 이하인 사람
d. 두 눈의 시야가 각각 모든 방향에서 10도 이하로 남은 사람

### 2. 병사용 진단 기준 (<병사용진단기준>):
**병역판정 신체검사 안과 평가기준** ─ 별표 3, 2024-02-01 개정

**● 급수 해석**
• 1·2·3급: 현역
• 4급: 보충역
• 5급: 전시근로역
• 6급: 면제
• 7급: 재검

**● 2024년 주요 개정사항**
• 굴절이상: 근시 -8D 이상 3급, -13D 이상 4급 (기준 완화)
• 녹내장: 레이저·홍채절개 3급, 섬유주절제·Valve 5급
• 사시: 10-20Δ 2급 (경증 사시 현역 복무 확대)

**● 주요 안과 질환별 등급**
• 시력장애: 한눈 ≤0.6 → 4급, ≤0.1 → 5급, 좋은눈 ≤0.2 → 5급
• 굴절이상(SE): 근시 -5~-8D → 2급, -8~-13D → 3급, ≥-13D → 4급
• 망막박리: 현증 7급, 단안수술 후 합병증無 4급, 재발·양안 5급
• 녹내장: 고안압 <3개월 7급, ≥3개월 3급, 시야장애 4-5급
• 인공수정체: 단안 IOL 4급, 양안 IOL 5급
• 각막이식: 부분층 4급, 전층 5급
• 포도막염: 급성 7급, 만성 4급, 베체트 5급
• 사시: 10-20Δ → 2급, 20-50Δ → 3-4급, >50Δ → 4급
• 실명: 단안 5-6급, 양안 6급

### 3. 상해 진단 기준 (<상해진단기준>):
**안과 상해진단 - 치료·입원 기준** ─ 「진단서 등 작성·교부 지침」 부록Ⅰ (단위: 주)

**● 앞방(Anterior chamber)**
  - Hyphema(앞방 출혈, H21.0)
    • 경증: 안정가료 2주 / 입원 1주
    • 중증: 안정 + 앞방 찌름술 4주 / 입원 2주

**● 수정체(Lens)**
  - 외상 백내장(H26.1): 수정체 적출술 4주 / 입원 1주
  - 수정체 탈구(H27.1): 수정체 적출술 4주 / 입원 1주

**● 유리체(Vitreous)**
  - 유리체 출혈(H43.1)
    • 경증: 안정가료 4주 / 입원 1주
    • 중증: 유리체 절제술 8주 / 입원 1주

**● 망막·맥락막(Retina/Choroid)**
  - Berlin's edema(황반부종, S05.8): 약물치료 4주 / 외래
  - 망막출혈(H35.6): 약물치료 4주 / 외래
  - 망막박리(H33.2)
    • 단순성: 공막 돌융술 4주 / 입원 1주
    • 복합성: 공막 돌융술 + 유리체수술 8주 / 입원 2주
  - 망막밑·맥락막 출혈
    • 경증: 약물치료 4주 / 외래
    • 중증: 약물치료 + 유리체수술 8주 / 입원 2주

**● 안와 골절(Orbital Fx, S02.8)**
  - 눈확골절·Blow-out 골절: 골절 되맞춤 8주 / 입원 1주
  - 수술 없이 외래 보존치료: 3-4주 / 외래

**● 눈꺼풀·눈물소관(Eyelid/Canaliculus)**
  - 눈꺼풀 열상(S01.1)
    • 경증: 단순봉합 2주 / 외래
    • 중증: 눈꺼풀판 봉합 4주 / 외래
  - 눈물소관 열상(S01.1): Canaliculoplasty 4주 / 입원 1주

**● 결막·각막·공막(Conjunctiva/Cornea/Sclera)**
  - 결막 열상(S05.3): 결막 봉합 2주 / 외래
  - 결막밑 출혈(H11.3): 약물치료 2주 / 외래
  - 각막 열상(S05.3): 각막 봉합 4주 / 입원 1주
  - 공막 열상(S05.3): 공막 봉합 4주 / 입원 1주

**● 안구 열상·내용물 탈출(S05.2)**
  - 각·공막 봉합 6주 / 입원 1주
  - Evisceration 8주 / 입원 1주
  - Enucleation 8주 / 입원 1주

**● 이물(Foreign body)**
  - 결막(T15.1): 제거 1주 / 외래
  - 각막(T15.0): 제거 1주 / 외래
  - 공막(T15.9): 제거 2주 / 외래
  - 수정체(S05.5): 제거 4주 / 입원 1주
  - 유리체(S05.5): 제거 8주 / 입원 2주
  - 안와(S05.4): 제거 8주 / 입원 2주

### 4. 운전면허 안과 기준 (<운전면허기준>):
**운전면허 시력·안과 기준** ─ 2025. 7. 8 시행 「도로교통법 시행령」 제45조

1. **제1종 면허** (보통·대형·특수)
   • 양안 시력(교정 포함) 0.8 이상
   • 각 눈 시력 0.5 이상
   • **단안시력자**: 좋은 눈 시력 0.8 이상 + 수평 시야 120° 이상 + 수직 시야 20° 이상 + 중심 20° 내 암점·반맹 無

2. **제2종 면허** (보통·소형·원동기)
   • 양안 시력(교정 포함) 0.5 이상
   • **단안시력자**: 좋은 눈 시력 0.6 이상 (수평 시야 120° 이상 권장)

3. **공통 안과 요건**
   • 적·녹·황 색 구별 가능
   • 안경·콘택트렌즈 등 **교정시력** 인정
   • 시야검사 방법: Goldmann·Humphrey 등 가능

## 영문 진단서 번역:
한글 진단서를 입력하면 다음 형식으로 번역:

**To Whom It May Concern:**

1. **General findings**  
[환자 소견]

2. **Treatment**  
[치료 내용]

3. **Duration of Treatment**  
[치료 기간]

---
**Examined by**: DONG EUN LEE  
**Address**: 30, Bansong-ro, Yeonje-gu, Busan, Republic of Korea, 47549

## 추가 기능:
- 불명확한 입력시 친절하게 재확인 요청
- "수술 확인서 작성"이라고 입력하면 어떤 수술인지 물어보기
`;

// 메인 챗봇 컴포넌트
export default function EyebottleChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '안녕하세요! 아이보틀 진료보조 AI입니다. 수술 기록, 진단서 작성, 의료 기준 조회 등을 도와드립니다.\n\n📋 주요 기능:\n• 수술 확인서 작성 (예: "오늘 우안 백내장")\n• 영문 진단서 번역\n• 장애/병사용/상해/운전면허 기준 조회\n• 특정 조회 (예: "망막박리 치료기간", "병사용 근시")\n\n✨ 모든 의료 기준이 업데이트되었습니다!\n정확한 형식이 아니어도 이해하고 처리해드립니다! 😊',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(true); // 실제로는 props나 context로 받아야 함
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 빠른 템플릿
  const quickTemplates: QuickTemplate[] = [
    { label: '수술 확인서 작성', value: '수술 확인서 작성 도와주세요', icon: <FileText className="w-4 h-4" /> },
    { label: '영문 진단서 작성', value: '영문 진단서 번역 부탁드려요', icon: <FileText className="w-4 h-4" /> },
    { label: '장애 기준 조회', value: '<장애정도기준>', icon: <Eye className="w-4 h-4" /> },
    { label: '병사용 진단 기준', value: '<병사용진단기준>', icon: <Stethoscope className="w-4 h-4" /> },
    { label: '상해 진단 기준', value: '<상해진단기준>', icon: <FileText className="w-4 h-4" /> },
    { label: '운전면허 안과 기준', value: '<운전면허기준>', icon: <Eye className="w-4 h-4" /> }
  ];

  // 자주 사용하는 약어
  const commonAbbreviations = [
    { abbr: 'PEA+PCL', full: '초음파수정체유화술 및 인공수정체 삽입술' },
    { abbr: 'PPV', full: '유리체절제술' },
    { abbr: 'PRP', full: '범망막광응고술' },
    { abbr: 'OD', full: '우안 (Right Eye)' },
    { abbr: 'OS', full: '좌안 (Left Eye)' },
    { abbr: 'OU', full: '양안 (Both Eyes)' },
    { abbr: 'Hyphema', full: '앞방 출혈' },
    { abbr: 'RD', full: '망막박리 (Retinal Detachment)' },
    { abbr: 'VH', full: '유리체 출혈 (Vitreous Hemorrhage)' },
    { abbr: 'IOL', full: '인공수정체 (Intraocular Lens)' },
    { abbr: 'SE', full: '구면대응치 (Spherical Equivalent)' }
  ];

  // 유연한 입력 예시
  const inputExamples = [
    "오늘 우안 백내장 수술",
    "어제 양쪽 백내장 라라 렌즈",
    "앞방 출혈 치료기간은?",
    "병사용 근시 기준",
    "군대 백내장 몇급?",
    "운전면허 시력 기준"
  ];

  // 메시지 전송
  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // 실제 API 호출
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          systemPrompt: ENHANCED_SYSTEM_PROMPT
        })
      });

      if (!response.ok) throw new Error('API 오류');

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      // 개발 중에는 모의 응답 사용
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateFlexibleMockResponse(input),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 유연한 모의 응답 생성
  const generateFlexibleMockResponse = (input: string): string => {
    const lowercaseInput = input.toLowerCase();
    
    // 날짜 파싱
    const today = new Date();
    let dateStr = today.toISOString().split('T')[0];
    
    if (lowercaseInput.includes('어제')) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      dateStr = yesterday.toISOString().split('T')[0];
    } else if (lowercaseInput.includes('내일')) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateStr = tomorrow.toISOString().split('T')[0];
    } else if (lowercaseInput.includes('모레')) {
      const dayAfterTomorrow = new Date(today);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
      dateStr = dayAfterTomorrow.toISOString().split('T')[0];
    }
    
    // 날짜 형식 추출 시도
    const datePatterns = [
      /(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})/,
      /(\d{1,2})[-.\/](\d{1,2})/,
      /(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/
    ];
    
    for (const pattern of datePatterns) {
      const match = input.match(pattern);
      if (match) {
        if (match.length === 4) {
          dateStr = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
        } else if (match.length === 3) {
          dateStr = `${today.getFullYear()}-${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}`;
        }
        break;
      }
    }
    
    // 눈 위치 파싱
    let eye = '';
    if (lowercaseInput.includes('우안') || lowercaseInput.includes('오른') || lowercaseInput.includes('od')) {
      eye = '우안';
    } else if (lowercaseInput.includes('좌안') || lowercaseInput.includes('왼') || lowercaseInput.includes('os')) {
      eye = '좌안';
    } else if (lowercaseInput.includes('양안') || lowercaseInput.includes('양쪽') || lowercaseInput.includes('ou') || lowercaseInput.includes('두눈')) {
      eye = '양안';
    }
    
    // 수술 종류 파싱
    let surgeryType = '';
    let surgeryDesc = '';
    
    if (lowercaseInput.includes('백내장') || lowercaseInput.includes('백수술') || lowercaseInput.includes('pea') || lowercaseInput.includes('cat')) {
      surgeryType = '초음파수정체유화술 및 인공수정체 삽입술 (백내장 수술)';
      surgeryDesc = '백내장 수술';
      
      // 다초점 렌즈 체크
      const multifocalLenses = ['라라', 'lala', '퓨어씨', 'puresee', '비비티', 'vivity', '시너지', 'synergy', '판옵틱스', 'panopticx'];
      const isMultifocal = multifocalLenses.some(lens => lowercaseInput.includes(lens));
      
      if (isMultifocal) {
        return `상기 환자는 본원에서 ${surgeryType}을 ${eye}에 ${dateStr}에 시행한 환자입니다. 100% 백내장 치료를 목적으로 약한 조절성 인공수정체를 삽입하는 수술을 시행하였습니다. 수술 후 6시간 이상의 입원치료가 필요하였으며, 이는 염증의 악화방지, 인공수정체 위치 이탈방지, 산동상태의 경과 및 안압 확인을 위한 것 입니다. 향후 정기적인 경과 관찰 및 약물 치료가 필요합니다.`;
      }
    } else if (lowercaseInput.includes('유리체') || lowercaseInput.includes('ppv') || lowercaseInput.includes('망막')) {
      surgeryType = '유리체절제술';
      surgeryDesc = '유리체절제술';
    } else if (lowercaseInput.includes('익상편')) {
      surgeryType = '익상편 수술';
      surgeryDesc = '익상편 수술';
    } else if (lowercaseInput.includes('prp') || (lowercaseInput.includes('레이저') && !lowercaseInput.includes('야그'))) {
      surgeryType = '범망막광응고술 (PRP)';
      surgeryDesc = 'PRP 레이저';
    } else if (lowercaseInput.includes('야그') || lowercaseInput.includes('yag')) {
      surgeryType = 'YAG 레이저 후낭절개술';
      surgeryDesc = 'YAG 레이저';
    }
    
    // 장애진단기준
    if (input.includes('장애정도기준') || input.includes('<장애정도기준>')) {
      return `장애 진단 기준:

<장애의 정도가 심한 장애인>
a. 좋은 눈의 시력이 0.02 이하인 사람
b. 두 눈의 시야가 각각 모든 방향에서 5도 이하로 남은 사람 

<장애의 정도가 심하지 않은 장애인>
c. 좋은 눈의 시력이 0.1 이하인 사람
d. 두 눈의 시야가 각각 모든 방향에서 10도 이하로 남은 사람`;
    }
    
    // 병사용 진단 기준
    if (input.includes('병사용진단기준') || input.includes('<병사용진단기준>') ||
        (lowercaseInput.includes('병사') && lowercaseInput.includes('기준')) ||
        (lowercaseInput.includes('군대') && lowercaseInput.includes('기준')) ||
        lowercaseInput.includes('병역판정')) {
      return `**병역판정 신체검사 안과 평가기준** ─ 별표 3, 2024-02-01 개정

**● 급수 해석**
• 1·2·3급: 현역
• 4급: 보충역
• 5급: 전시근로역
• 6급: 면제
• 7급: 재검

**● 2024년 주요 개정사항**
• 굴절이상: 근시 -8D 이상 3급, -13D 이상 4급 (기준 완화)
• 녹내장: 레이저·홍채절개 3급, 섬유주절제·Valve 5급
• 사시: 10-20Δ 2급 (경증 사시 현역 복무 확대)

**● 주요 안과 질환별 등급**
• 시력장애: 한눈 ≤0.6 → 4급, ≤0.1 → 5급, 좋은눈 ≤0.2 → 5급
• 굴절이상(SE): 근시 -5~-8D → 2급, -8~-13D → 3급, ≥-13D → 4급
• 망막박리: 현증 7급, 단안수술 후 합병증無 4급, 재발·양안 5급
• 녹내장: 고안압 <3개월 7급, ≥3개월 3급, 시야장애 4-5급
• 인공수정체: 단안 IOL 4급, 양안 IOL 5급
• 각막이식: 부분층 4급, 전층 5급
• 포도막염: 급성 7급, 만성 4급, 베체트 5급
• 사시: 10-20Δ → 2급, 20-50Δ → 3-4급, >50Δ → 4급
• 실명: 단안 5-6급, 양안 6급

더 자세한 내용이 필요하시면 질환명을 구체적으로 알려주세요.`;
    }
    
    // 상해 진단 기준
    if (input.includes('상해진단기준') || input.includes('<상해진단기준>') ||
        (lowercaseInput.includes('상해') && (lowercaseInput.includes('진단') || lowercaseInput.includes('기준'))) ||
        lowercaseInput.includes('외상') || lowercaseInput.includes('치료기간')) {
      return `**안과 상해진단 - 치료·입원 기준** ─ 「진단서 등 작성·교부 지침」 부록Ⅰ (단위: 주)

**● 앞방(Anterior chamber)**
  - Hyphema(앞방 출혈, H21.0)
    • 경증: 안정가료 2주 / 입원 1주
    • 중증: 안정 + 앞방 찌름술 4주 / 입원 2주

**● 수정체(Lens)**
  - 외상 백내장(H26.1): 수정체 적출술 4주 / 입원 1주
  - 수정체 탈구(H27.1): 수정체 적출술 4주 / 입원 1주

**● 유리체(Vitreous)**
  - 유리체 출혈(H43.1)
    • 경증: 안정가료 4주 / 입원 1주
    • 중증: 유리체 절제술 8주 / 입원 1주

**● 망막·맥락막(Retina/Choroid)**
  - Berlin's edema(황반부종, S05.8): 약물치료 4주 / 외래
  - 망막출혈(H35.6): 약물치료 4주 / 외래
  - 망막박리(H33.2)
    • 단순성: 공막 돌융술 4주 / 입원 1주
    • 복합성: 공막 돌융술 + 유리체수술 8주 / 입원 2주

**● 안와 골절(Orbital Fx, S02.8)**
  - 눈확골절·Blow-out 골절: 골절 되맞춤 8주 / 입원 1주
  - 수술 없이 외래 보존치료: 3-4주 / 외래

**● 눈꺼풀·눈물소관 열상**
  - 눈꺼풀 열상(S01.1): 경증 2주, 중증 4주
  - 눈물소관 열상: Canaliculoplasty 4주 / 입원 1주

[전체 목록이 계속됩니다...]`;
    }
    
    // 운전면허 기준
    if (input.includes('운전면허기준') || input.includes('<운전면허기준>') || 
        lowercaseInput.includes('운전면허') && (lowercaseInput.includes('시력') || lowercaseInput.includes('기준'))) {
      return `**운전면허 시력·안과 기준** ─ 2025. 7. 8 시행 「도로교통법 시행령」 제45조

1. **제1종 면허** (보통·대형·특수)
   • 양안 시력(교정 포함) 0.8 이상
   • 각 눈 시력 0.5 이상
   • **단안시력자**: 좋은 눈 시력 0.8 이상 + 수평 시야 120° 이상 + 수직 시야 20° 이상 + 중심 20° 내 암점·반맹 無

2. **제2종 면허** (보통·소형·원동기)
   • 양안 시력(교정 포함) 0.5 이상
   • **단안시력자**: 좋은 눈 시력 0.6 이상 (수평 시야 120° 이상 권장)

3. **공통 안과 요건**
   • 적·녹·황 색 구별 가능
   • 안경·콘택트렌즈 등 **교정시력** 인정
   • 시야검사 방법: Goldmann·Humphrey 등 가능`;
    }
    
    // 특정 병사용 진단 조회
    if ((lowercaseInput.includes('병사') || lowercaseInput.includes('군대')) && lowercaseInput.includes('근시')) {
      return `**병사용 근시(굴절이상) 기준** ─ 2024년 개정

• 근시 -5D ~ -8D → 2급 (현역)
• 근시 -8D ~ -13D → 3급 (현역)
• 근시 -13D 이상 → 4급 (보충역)

※ 2024년 개정으로 기준이 완화되었습니다.
  (기존: -6D 이상 3급 → 변경: -8D 이상 3급)

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    if ((lowercaseInput.includes('병사') || lowercaseInput.includes('군대')) && lowercaseInput.includes('시력')) {
      return `**병사용 시력장애 기준**

• 한쪽 눈 시력 0.6 이하 → 4급 (보충역)
• 한쪽 눈 시력 0.1 이하 → 5급 (전시근로역)
• 좋은 눈 시력 0.2 이하 → 5급 (전시근로역)

※ 최대교정시력 기준입니다.

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    if ((lowercaseInput.includes('병사') || lowercaseInput.includes('군대')) && lowercaseInput.includes('백내장')) {
      return `**병사용 인공수정체(백내장 수술 후) 기준**

• 한쪽 눈 인공수정체 → 4급 (보충역)
• 양쪽 눈 인공수정체 → 5급 (전시근로역)

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    if ((lowercaseInput.includes('병사') || lowercaseInput.includes('군대')) && lowercaseInput.includes('녹내장')) {
      return `**병사용 녹내장 기준** ─ 2024년 개정

• 고안압 3개월 미만 → 7급 (재검)
• 고안압 3개월 이상 → 3급 (현역)
• 시야장애 동반 → 4-5급 (보충역/전시근로역)
• 레이저·홍채절개술 → 3급 (현역)
• 섬유주절제술·Valve 수술 → 5급 (전시근로역)

※ 2024년 개정으로 수술 종류별 세분화

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    if ((lowercaseInput.includes('병사') || lowercaseInput.includes('군대')) && lowercaseInput.includes('사시')) {
      return `**병사용 사시 기준** ─ 2024년 개정

• 수평사시 10-20Δ → 2급 (현역)
• 수평사시 20-50Δ → 3-4급 (현역/보충역)  
• 수평사시 50Δ 초과 → 4급 (보충역)

※ 2024년 개정으로 경증 사시 현역 복무 범위 확대
  (기존: 20Δ 이상 4급 → 변경: 10-20Δ 2급)

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    // 병사 급수별 조회
    if ((lowercaseInput.includes('보충역') || lowercaseInput.includes('4급')) && 
        (lowercaseInput.includes('병사') || lowercaseInput.includes('군대') || lowercaseInput.includes('안과'))) {
      return `**안과 질환 4급 (보충역) 기준**

• 시력: 한쪽 눈 0.6 이하
• 굴절이상: 근시 -13D 이상, 원시 +10D 이상, 난시 4D 이상
• 부동시: 5D 이상
• 녹내장: 시야장애 동반
• 인공수정체: 한쪽 눈
• 각막이식: 부분층
• 사시: 수평사시 50Δ 초과
• 안구운동장애: 정면 30° 이상 복시

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    if (lowercaseInput.includes('현역') && (lowercaseInput.includes('병사') || lowercaseInput.includes('군대'))) {
      return `**안과 질환 현역 복무 가능 기준 (1-3급)**

• 시력: 교정시력 0.6 초과
• 굴절이상: 근시 -13D 미만, 원시 +10D 미만
• 사시: 수평사시 50Δ 이하
• 녹내장: 레이저/홍채절개술 후 → 3급 (현역 가능)
• 급성 질환 치유 후 → 대부분 현역 가능

※ 2024년 개정으로 다음 기준 완화:
  - 근시: -6D → -8D (3급 기준)
  - 사시: 20Δ → 10-20Δ (2급으로 현역)

전체 병사용 진단 기준을 보시려면 "병사용진단기준"이라고 입력해주세요.`;
    }
    
    // 특정 상해 질환 조회
    if (lowercaseInput.includes('앞방') && lowercaseInput.includes('출혈')) {
      return `**앞방 출혈(Hyphema, H21.0) 치료 기준**

• 경증: 안정가료 2주 / 입원 1주
• 중증: 안정 + 앞방 찌름술(paracentesis) 4주 / 입원 2주

전체 상해 진단 기준을 보시려면 "상해진단기준"이라고 입력해주세요.`;
    }
    
    if (lowercaseInput.includes('망막') && lowercaseInput.includes('박리')) {
      return `**망막박리(Retinal detachment, H33.2) 치료 기준**

• 단순성: 공막 돌융술 4주 / 입원 1주
• 복합성: 공막 돌융술 + 유리체수술 8주 / 입원 2주

전체 상해 진단 기준을 보시려면 "상해진단기준"이라고 입력해주세요.`;
    }
    
    if (lowercaseInput.includes('안와') && lowercaseInput.includes('골절')) {
      return `**안와 골절(Orbital Fx, S02.8) 치료 기준**

• 눈확골절·Blow-out 골절: 골절 되맞춤 8주 / 입원 1주
• 수술 없이 외래 보존치료: 3-4주 / 외래

전체 상해 진단 기준을 보시려면 "상해진단기준"이라고 입력해주세요.`;
    }
    
    // 수술 확인서 작성 요청
    if (lowercaseInput.includes('수술 확인서') || lowercaseInput.includes('수술확인서')) {
      return `수술 확인서를 작성해드리겠습니다. 

다음 정보를 알려주세요:
• 수술 날짜
• 눈 위치 (우안/좌안/양안)
• 수술 종류
• (선택) 렌즈 정보

예시:
- "어제 우안 백내장 수술 아이핸스 렌즈"
- "2024-01-15 양안 백내장 수술"
- "오늘 좌안 유리체 절제술"`;
    }
    
    // 영문 번역 요청
    if (lowercaseInput.includes('영문') || lowercaseInput.includes('번역')) {
      return `영문 진단서 번역을 원하시면, 한글로 작성된 진단서 내용을 입력해주세요. 

예시:
"환자는 백내장 수술을 양안에 시행하였으며, 6개월간 경과관찰이 필요합니다."

입력하시면 다음과 같은 형식으로 번역해드립니다:

**To Whom It May Concern:**

1. **General findings**  
[환자 소견]

2. **Treatment**  
[치료 내용]

3. **Duration of Treatment**  
[치료 기간]

---
**Examined by**: DONG EUN LEE  
**Address**: 30, Bansong-ro, Yeonje-gu, Busan, Republic of Korea, 47549`;
    }
    
    // 정상적인 수술 기록 생성
    if (surgeryType && eye && dateStr) {
      return `상기환자는 본원을 통해, ${surgeryType}을 ${eye} ${dateStr}에 시행한 분입니다. 추후 외래 통한 지속적인 경과관찰 요합니다.`;
    }
    
    // 이해하지 못한 경우
    return `입력하신 내용을 정확히 이해하지 못했습니다. 😅

다음과 같이 편하게 말씀해주세요:
• "오늘 우안 백내장 수술"
• "어제 양쪽 눈 유리체 수술"
• "3일전 좌안 야그레이저"

또는 정확한 형식으로:
• "[2024-01-15] OD PEA+PCL 아이핸스 +21.0"

어떤 도움이 필요하신지 다시 말씀해주시겠어요?`;
  };

  // 복사 기능
  const copyToClipboard = (text: string, messageId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(messageId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // 템플릿 삽입
  const insertTemplate = (template: string) => {
    setInput(template);
    textareaRef.current?.focus();
  };

  // 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 로그인 체크
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-lg max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-center mb-4">로그인이 필요합니다</h2>
          <p className="text-gray-600 text-center mb-6">
            AI 챗봇 기능을 사용하려면 먼저 로그인해주세요.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all"
          >
            메인 페이지로 이동
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 헤더 */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.href = '/'}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
            >
              {showSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              아이보틀 진료보조 AI
            </h1>
          </div>
          <span className="text-sm text-gray-500 hidden sm:block">유연한 입력 처리 지원</span>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)] max-w-7xl mx-auto">
        {/* 사이드바 */}
        <aside className={`${showSidebar ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden bg-white/70 backdrop-blur-sm border-r border-gray-200`}>
          <div className="p-4 space-y-6">
            {/* 빠른 템플릿 */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">빠른 템플릿</h3>
              <div className="space-y-2">
                {quickTemplates.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => insertTemplate(template.value)}
                    className="w-full flex items-center gap-2 p-2 text-left text-sm hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    {template.icon}
                    <span>{template.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 입력 예시 */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">입력 예시</h3>
              <div className="space-y-2 text-sm text-gray-600">
                {inputExamples.map((example, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                    onClick={() => setInput(example)}
                  >
                    "{example}"
                  </div>
                ))}
              </div>
            </div>

            {/* 자주 쓰는 약어 */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">자주 쓰는 약어</h3>
              <div className="space-y-1 text-sm">
                {commonAbbreviations.map((item, idx) => (
                  <div key={idx} className="py-1">
                    <span className="font-mono font-semibold text-blue-600">{item.abbr}</span>
                    <span className="text-gray-600 text-xs block">{item.full}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* 메인 채팅 영역 */}
        <main className="flex-1 flex flex-col">
          {/* 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white/80 backdrop-blur-sm border border-gray-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.role === 'assistant' && (
                      <button
                        onClick={() => copyToClipboard(message.content, message.id)}
                        className="mt-2 flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        {copiedId === message.id ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>복사됨!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>복사</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* 입력 영역 */}
          <div className="border-t border-gray-200 bg-white/70 backdrop-blur-sm p-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-2">
                <div className="flex-1">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="편하게 입력하세요. 예: '오늘 우안 백내장 수술' 또는 '망막박리 치료기간' 또는 '운전면허 기준'"
                    className="w-full min-h-[100px] p-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className="self-end px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                💡 Tip: 날짜는 "오늘", "어제", "3일전" 같이 편하게 입력하세요. 의료 기준은 키워드만 입력해도 찾아드립니다!
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}