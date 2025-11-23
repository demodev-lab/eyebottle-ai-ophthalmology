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
import { DEMO_VIDEO_URLS, DEMO_VIDEO_TITLES } from "@/constants/demo-videos";

export default function RecordingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-orange-50/40">
      {/* 헤더 */}
      <StickyAppHeader
        pageTitle="진료 녹음"
        showDemoVideo={true}
        demoVideoUrl={DEMO_VIDEO_URLS.RECORDING}
        demoVideoTitle={DEMO_VIDEO_TITLES.RECORDING}
      />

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

        {/* 핵심 기능 하이라이트 */}
        <section className="max-w-5xl mx-auto mb-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">핵심 기능</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 자동 녹음 */}
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-200 rounded-2xl mx-auto mb-4">
                <MicrophoneIcon className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">자동 녹음</h3>
              <p className="text-slate-600">진료 시간표 기반 자동 녹음 시작/정지</p>
            </div>

            {/* 스마트 압축 */}
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-sky-200 rounded-2xl mx-auto mb-4">
                <CloudIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">스마트 압축</h3>
              <p className="text-slate-600">WAV→AAC 변환으로 용량 83% 절감</p>
            </div>

            {/* 자동 백업 */}
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-200 rounded-2xl mx-auto mb-4">
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">자동 백업</h3>
              <p className="text-slate-600">OneDrive 연동으로 안전하게 보관</p>
            </div>
          </div>
        </section>

        {/* 스크린샷 미리보기 섹션 */}
        <section className="max-w-6xl mx-auto mb-20">
          <h2 className="text-4xl font-bold text-slate-900 mb-6 text-center">앱 화면 미리보기</h2>
          <p className="text-lg text-slate-600 text-center mb-12 leading-relaxed">
            직관적인 인터페이스로 쉽고 빠르게 진료 녹음을 관리하세요
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 스크린샷 1 - 대시보드 */}
            <div className="group bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
              <div className="aspect-video bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                <div className="text-center p-6">
                  <MicrophoneIcon className="w-16 h-16 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">대시보드 화면</p>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-slate-800 mb-2">실시간 녹음 상태</h3>
                <p className="text-sm text-slate-600">현재 녹음 상태와 볼륨 레벨을 한눈에 확인</p>
              </div>
            </div>

            {/* 스크린샷 2 - 설정 */}
            <div className="group bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
              <div className="aspect-video bg-gradient-to-br from-blue-200 to-indigo-300 flex items-center justify-center">
                <div className="text-center p-6">
                  <Cog6ToothIcon className="w-16 h-16 text-blue-500 mx-auto mb-3" />
                  <p className="text-blue-700 font-medium">설정 화면</p>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-slate-800 mb-2">진료 시간표 설정</h3>
                <p className="text-sm text-slate-600">요일별 AM/PM 진료 시간 자동 설정</p>
              </div>
            </div>

            {/* 스크린샷 3 - 자동 실행 */}
            <div className="group bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
              <div className="aspect-video bg-gradient-to-br from-purple-200 to-pink-300 flex items-center justify-center">
                <div className="text-center p-6">
                  <ClockIcon className="w-16 h-16 text-purple-500 mx-auto mb-3" />
                  <p className="text-purple-700 font-medium">자동 실행 관리</p>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-slate-800 mb-2">프로그램 자동 실행</h3>
                <p className="text-sm text-slate-600">EMR, PACS 뷰어 순차적 자동 실행</p>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              💡 실제 스크린샷은 곧 업데이트될 예정입니다
            </p>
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
