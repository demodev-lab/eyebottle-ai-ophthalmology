"use client";

import Link from "next/link";
import {
  MicrophoneIcon,
  ArrowDownTrayIcon,
  CheckCircleIcon,
  CloudIcon,
  ClockIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";
import { StickyAppHeader } from "@/components/common/app-header";

export default function RecordingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-orange-50/40">
      {/* 헤더 */}
      <StickyAppHeader />

      {/* 메인 콘텐츠 */}
      <main className="container mx-auto px-6 lg:px-8 py-20 lg:py-28">
        {/* 히어로 섹션 */}
        <div className="max-w-5xl mx-auto text-center mb-20">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-200 rounded-3xl shadow-lg mb-8">
            <MicrophoneIcon className="w-12 h-12 text-amber-600" />
          </div>

          <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
            아이보틀 진료 녹음
          </h1>

          <p className="text-xl text-slate-600 mb-8 leading-relaxed max-w-3xl mx-auto">
            진료 중 환자와의 대화를 <strong>자동으로 녹음</strong>하고 체계적으로 관리하는<br />
            <strong>Windows 데스크톱 애플리케이션</strong>
          </p>

          {/* 다운로드 버튼 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <a
              href="https://apps.microsoft.com/detail/9ndzb0qsl928?hl=ko-KR&gl=KR"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-blue-700 hover:to-indigo-700 ring-1 ring-blue-600/20"
            >
              <ArrowDownTrayIcon className="w-6 h-6 mr-2 group-hover:animate-bounce" />
              Microsoft Store에서 다운로드
            </a>

            <a
              href="https://github.com/Eyebottle/eyebottlelee"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-10 py-5 bg-white text-slate-700 text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-slate-200 hover:border-slate-300"
            >
              <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
              GitHub 저장소
            </a>
          </div>

          {/* 버전 정보 */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-slate-200 shadow-sm">
            <span className="text-sm text-slate-600">
              최신 버전: <strong className="text-slate-800">v1.3.0</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-sm text-slate-600">
              플랫폼: <strong className="text-slate-800">Windows 10/11</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-sm text-slate-600">
              라이선스: <strong className="text-slate-800">MIT (무료)</strong>
            </span>
          </div>
        </div>

        {/* 주요 기능 섹션 */}
        <section className="max-w-6xl mx-auto mb-20">
          <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">주요 기능</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 자동 녹음 시스템 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-red-100 to-rose-200 rounded-xl mb-6">
                <ClockIcon className="w-7 h-7 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">자동 녹음 시스템</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>진료 시간표 기반 자동 녹음 시작/정지</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>10분 단위 자동 파일 분할</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>요일별 AM/PM 시간 설정 가능</span>
                </li>
              </ul>
            </div>

            {/* 스마트 파일 관리 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-100 to-sky-200 rounded-xl mb-6">
                <CloudIcon className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">스마트 파일 관리</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span><strong>WAV → AAC 자동 변환</strong> (용량 83% 절감)</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>날짜별 자동 폴더 정리</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>OneDrive 자동 백업 연동</span>
                </li>
              </ul>
            </div>

            {/* 자동 실행 관리자 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-purple-100 to-violet-200 rounded-xl mb-6">
                <Cog6ToothIcon className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">자동 실행 관리자</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>EMR, PACS 뷰어 순차 실행</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>드래그 앤 드롭 순서 조정</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>개별 프로그램 활성화/비활성화</span>
                </li>
              </ul>
            </div>

            {/* 진료 최적화 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-100 to-emerald-200 rounded-xl mb-6">
                <ChartBarIcon className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">진료 최적화</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>마이크 자동 진단 및 입력 레벨 감지</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>실시간 볼륨 미터 모니터링</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>시스템 트레이 백그라운드 동작</span>
                </li>
              </ul>
            </div>

            {/* Voice Activity Detection */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-amber-100 to-orange-200 rounded-xl mb-6">
                <MicrophoneIcon className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Voice Activity Detection</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>조절 가능한 민감도 설정</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>64/48/32kbps 품질 프리셋</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Makeup Gain 지원 (+0~12dB)</span>
                </li>
              </ul>
            </div>

            {/* 사용자 경험 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-100 to-blue-200 rounded-xl mb-6">
                <DocumentTextIcon className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">직관적 사용자 경험</h3>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>3탭 인터페이스 (대시보드/설정/자동실행)</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>주간 일정 캘린더 뷰</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>내장 종합 도움말 센터</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 프라이버시 섹션 */}
        <section className="max-w-4xl mx-auto mb-20">
          <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl p-10 shadow-xl border border-slate-300">
            <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center">🔒 프라이버시 & 제어</h2>
            <p className="text-lg text-slate-700 leading-relaxed text-center mb-6">
              모든 녹음 파일은 <strong>사용자의 PC에 로컬 저장</strong>되며,<br />
              외부 서버로 전송되지 않습니다.
            </p>
            <p className="text-base text-slate-600 leading-relaxed text-center">
              모든 자동화 기능은 언제든지 On/Off 전환 가능하며,<br />
              사용자가 완전한 제어권을 갖습니다.
            </p>
          </div>
        </section>

        {/* 기술 스택 */}
        <section className="max-w-4xl mx-auto mb-20">
          <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">기술 스택</h2>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">프레임워크 & 언어</h3>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                    Flutter 3.35.3 (Windows Desktop)
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                    Dart
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">주요 의존성</h3>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    record (6.1.1) - 오디오 캡처
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    path_provider (2.1.4) - 파일 경로 관리
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    cron (0.5.1) - 작업 스케줄링
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    system_tray (2.0.3) - 시스템 통합
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    logger (2.4.0) - 파일 기반 로깅
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA 섹션 */}
        <section className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-12 shadow-xl border border-blue-200">
            <h2 className="text-4xl font-bold text-slate-900 mb-6">지금 시작하세요</h2>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              진료 녹음을 자동화하고 워크플로우를 3배 빠르게 만들어보세요
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://apps.microsoft.com/detail/9ndzb0qsl928?hl=ko-KR&gl=KR"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-blue-700 hover:to-indigo-700"
              >
                <ArrowDownTrayIcon className="w-6 h-6 mr-2" />
                무료 다운로드
              </a>

              <Link
                href="/"
                className="inline-flex items-center justify-center px-10 py-5 bg-white text-slate-700 text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-slate-200 hover:border-slate-300"
              >
                홈으로 돌아가기
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
