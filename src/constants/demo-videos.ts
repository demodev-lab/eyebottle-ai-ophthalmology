/**
 * 데모 영상 URL 중앙 관리
 * 모든 페이지의 YouTube 데모 버튼과 랜딩 페이지 데모 리스트에서 사용
 */

// 데모 영상 URL 상수
export const DEMO_VIDEO_URLS = {
  // 전체 기능 데모
  OVERVIEW: "https://www.youtube.com/watch?v=cNOpvUdBHLE",
  
  // 검진결과 작성
  EXAM_RESULTS: "https://youtu.be/viqOYiEOBNI?si=DCX41YBhlBs2GKgB",
  
  // 근시케어 차트
  MYOCARE: "https://youtu.be/pgTEwTZTKlk?si=vHAW42IClD6Q2Nvx",
  
  // AI 챗봇
  CHATBOT: "https://www.youtube.com/watch?v=BQRXBcGam-Q",
  
  // 안과 만화
  CARTOONS: "https://youtu.be/DEMO_CARTOON_GALLERY",

  // 진료 녹음 (Windows 데스크톱 앱)
  RECORDING: "https://www.youtube.com/watch?v=SFE0mMWbA-Y&list=RDSFE0mMWbA-Y&start_radio=1",
} as const;

// 데모 영상 제목
export const DEMO_VIDEO_TITLES = {
  OVERVIEW: "전체 기능 데모",
  EXAM_RESULTS: "검진결과 데모영상",
  MYOCARE: "근시케어 데모영상",
  CHATBOT: "아이보틀 챗봇 데모영상",
  CARTOONS: "안과 만화 데모영상",
  RECORDING: "진료 녹음 데모영상",
} as const;

// 랜딩 페이지 데모 영상 데이터 타입
export interface DemoVideo {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  duration: string;
  category: string;
}

// 랜딩 페이지 데모 영상 리스트
export const LANDING_DEMO_VIDEOS: DemoVideo[] = [
  {
    id: "overview-demo",
    title: "전체 기능 데모",
    description: "아이보틀의 모든 기능을 한눈에 살펴보세요. 안과 진료실에서 실제로 사용하는 방법을 소개합니다.",
    url: DEMO_VIDEO_URLS.OVERVIEW,
    thumbnail: "https://picsum.photos/480/270?random=0",
    duration: "8:45",
    category: "전체 기능"
  },
  {
    id: "exam-results",
    title: "검진결과 작성 - 사용법 가이드",
    description: "당뇨망막병증, 고혈압망막병증, 종합검진 결과서를 쉽고 빠르게 작성하는 방법을 알아보세요.",
    url: DEMO_VIDEO_URLS.EXAM_RESULTS,
    thumbnail: "https://picsum.photos/480/270?random=1",
    duration: "5:32",
    category: "검진결과"
  },
  {
    id: "myocare-chart",
    title: "근시케어 차트 - 데이터 분석",
    description: "환자별 근시 진행도 분석과 위험도 예측 기능을 소개합니다.",
    url: DEMO_VIDEO_URLS.MYOCARE,
    thumbnail: "https://picsum.photos/480/270?random=2",
    duration: "3:45",
    category: "근시케어"
  },
  {
    id: "ai-chatbot",
    title: "아이보틀 챗봇 (Beta)",
    description: "수술확인서와 진단서를 AI로 자동 작성하는 혁신적인 기능입니다.",
    url: DEMO_VIDEO_URLS.CHATBOT,
    thumbnail: "https://picsum.photos/480/270?random=3",
    duration: "Beta",
    category: "AI 챗봇"
  }
];