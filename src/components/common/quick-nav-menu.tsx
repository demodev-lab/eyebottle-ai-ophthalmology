"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdmin } from '@/hooks/use-admin';
import {
  Bars3Icon,
  XMarkIcon,
  DocumentTextIcon,
  ChartBarIcon,
  UserCircleIcon,
  HomeIcon,
  FilmIcon,
  ChatBubbleLeftRightIcon,
  MicrophoneIcon,
  BookOpenIcon,
  ClipboardDocumentListIcon,
  HeartIcon,
  CogIcon,
  FolderIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { Syringe, Glasses } from 'lucide-react';
import { cn } from '@/lib/utils';

// 메뉴 아이템 타입 정의
interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  description: string;
  status?: 'active' | 'beta' | 'coming-soon';
}

// 주요 기능 메뉴 리스트 (랜딩 페이지 순서와 일치)
const menuItems: MenuItem[] = [
  // Home
  {
    name: '홈',
    href: '/',
    icon: HomeIcon,
    description: '아이보틀 메인 페이지',
    status: 'active'
  },
  
  // Main features - 랜딩 페이지 순서대로
  {
    name: '근시케어 차트',
    href: '/myocare/dashboard',
    icon: Glasses as any,  // 안경 아이콘
    description: '환자별 진행도 시각화',
    status: 'active'
  },
  {
    name: '검진결과 작성',
    href: '/exam-results',
    icon: DocumentTextIcon,
    description: '당뇨·고혈압망막병증, 종합검진',
    status: 'active'
  },
  
  // Beta features
  {
    name: '아이보틀 챗봇',
    href: '/chatbot',
    icon: ChatBubbleLeftRightIcon,
    description: '수술확인서·진단서 자동 생성',
    status: 'beta'
  },
  {
    name: '눈주사케어 차트',
    href: '/eyeshot/dashboard',
    icon: Syringe as any,  // 주사기 아이콘
    description: '안주사 통합 관리 시스템',
    status: 'beta'
  },
  
  // Additional features
  {
    name: '안과 만화',
    href: '/cartoons',
    icon: FilmIcon,
    description: '눈 건강 정보를 재미있게!',
    status: 'active'
  },
  {
    name: '환자 안내자료',
    href: '/patient-guides',
    icon: BookOpenIcon,
    description: '수술 전후 안내자료',
    status: 'active'
  },
  
  {
    name: '진료녹음 메모',
    href: '/recording',
    icon: MicrophoneIcon,
    description: 'Windows 데스크톱 앱',
    status: 'active'
  },

  // Coming soon features
  {
    name: '문진 도우미',
    href: '#',
    icon: ClipboardDocumentListIcon,
    description: '증상별 검사 안내',
    status: 'coming-soon'
  },

  
  // Settings
  {
    name: '병원 정보 설정',
    href: '/settings/hospital',
    icon: BuildingOfficeIcon,
    description: '검진 결과서에 표시될 병원 정보',
    status: 'active'
  }
];

// 관리자 메뉴 리스트
const adminMenuItems: MenuItem[] = [
  {
    name: '챗봇 관리',
    href: '/chatbot/admin',
    icon: ChatBubbleLeftRightIcon,
    description: '프롬프트 편집, API 설정',
    status: 'active'
  },
  {
    name: '만화 관리',
    href: '/cartoons/admin',
    icon: FilmIcon,
    description: '안과 만화 업로드 및 관리',
    status: 'active'
  },
  {
    name: '환자 가이드 관리',
    href: '/patient-guides/admin',
    icon: FolderIcon,
    description: '환자 안내자료 관리',
    status: 'active'
  },
  {
    name: '설정',
    href: '/admin/settings',
    icon: CogIcon,
    description: '시스템 설정',
    status: 'coming-soon'
  }
];

/**
 * 빠른 탐색 메뉴 컴포넌트
 * 햄버거 메뉴를 통해 주요 기능에 빠르게 접근할 수 있는 슬라이드 메뉴
 * 
 * @component
 * @returns {JSX.Element} 햄버거 버튼과 슬라이드 메뉴
 */
export function QuickNavMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { isAdmin } = useAdmin();
  
  // refs for focus management
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  /**
   * 메뉴 토글 함수
   */
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  /**
   * 메뉴 닫기 함수
   */
  const closeMenu = useCallback(() => {
    setIsOpen(false);
    // 포커스를 트리거 버튼으로 복원
    if (lastFocusedElement.current) {
      lastFocusedElement.current.focus();
    }
  }, []);

  /**
   * 포커스 트랩 구현
   * Tab/Shift+Tab 키로 메뉴 내에서만 포커스가 순환하도록 함
   */
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen || !menuRef.current) return;
    
    // ESC 키로 메뉴 닫기
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }
    
    // Tab 키 처리
    if (e.key === 'Tab') {
      const focusableElements = menuRef.current.querySelectorAll<HTMLElement>(
        'a[href]:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length === 0) return;
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      // Shift+Tab: 이전 요소로
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } 
      // Tab: 다음 요소로
      else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, [isOpen, closeMenu]);

  // 컴포넌트 마운트 확인
  useEffect(() => {
    setMounted(true);
  }, []);

  // 키보드 이벤트 리스너
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // 메뉴 열릴 때 포커스 관리 및 스크롤 방지
  useEffect(() => {
    if (isOpen) {
      // 현재 포커스된 요소 저장
      lastFocusedElement.current = document.activeElement as HTMLElement;
      
      // body 스크롤 방지
      document.body.style.overflow = 'hidden';
      
      // 메뉴 내 첫 번째 포커스 가능한 요소로 포커스 이동
      setTimeout(() => {
        if (menuRef.current) {
          const firstFocusable = menuRef.current.querySelector<HTMLElement>(
            'a[href]:not([disabled]), button:not([disabled])'
          );
          if (firstFocusable) {
            firstFocusable.focus();
          }
        }
      }, 100);
    } else {
      // 스크롤 복원
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  /**
   * 상태별 배지 렌더링
   * @param {string} status - 메뉴 아이템 상태
   * @param {string} name - 메뉴 아이템 이름
   * @returns {JSX.Element | null} 상태 배지 컴포넌트
   */
  const getStatusBadge = (status?: string, name?: string) => {
    // 특정 메뉴에 Live 표시
    const liveMenus = ['근시케어 차트', '검진결과 작성'];
    if (liveMenus.includes(name || '')) {
      return (
        <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
          </span>
          Live
        </span>
      );
    }
    
    // 특정 메뉴에 NEW 표시
    const newMenus = ['안과 만화', '환자 안내자료'];
    if (newMenus.includes(name || '')) {
      return (
        <span className="text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-green-500 px-2 py-0.5 rounded-full">
          NEW
        </span>
      );
    }
    
    switch (status) {
      case 'beta':
        return (
          <span className="text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-indigo-500 px-2 py-0.5 rounded-full">
            Beta
          </span>
        );
      case 'coming-soon':
        return (
          <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
            준비중
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* 햄버거 버튼 */}
      <button
        ref={triggerRef}
        onClick={toggleMenu}
        className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        aria-label="주요 기능 메뉴 열기"
        aria-expanded={isOpen}
        aria-controls="quick-nav-menu"
      >
        {isOpen ? (
          <XMarkIcon className="w-6 h-6" />
        ) : (
          <Bars3Icon className="w-6 h-6" />
        )}
      </button>

      {/* 포털로 렌더링되는 메뉴 */}
      {mounted && isOpen && createPortal(
        <>
          {/* 오버레이 - z-40 사용 (Tailwind 표준) */}
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              closeMenu();
            }}
            aria-hidden="true"
          />

          {/* 슬라이드 메뉴 - z-50 사용 (Tailwind 표준) */}
          <div 
            ref={menuRef}
            id="quick-nav-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="nav-menu-title"
            className={cn(
              "fixed top-0 right-0 h-full w-80 bg-white/95 backdrop-blur-md shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-slate-200 flex flex-col",
              "translate-x-0"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 메뉴 헤더 */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-blue-50/90 to-indigo-50/90 backdrop-blur-sm">
              <h2 id="nav-menu-title" className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">E</span>
                </div>
                <span>주요 기능</span>
              </h2>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  closeMenu();
                }}
                className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-white/90 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                aria-label="메뉴 닫기"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* 메뉴 리스트 */}
            <div className="relative flex-1 overflow-hidden">
              {/* 상단 그라데이션 */}
              <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-white/95 to-transparent pointer-events-none z-10" />
              
              {/* 스크롤 가능한 컨텐츠 */}
              <div className="overflow-y-auto py-4 scrollbar-custom h-full">
                <nav className="space-y-1 px-4" aria-label="주요 기능 메뉴">
                  {/* 홈 */}
                  {menuItems.slice(0, 1).map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => {
                          e.stopPropagation();
                          closeMenu();
                        }}
                        className={cn(
                          "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-500/30",
                          isActive
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-800 hover:bg-slate-200/80 hover:text-slate-900"
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className={cn(
                          "w-5 h-5 flex-shrink-0",
                          isActive ? "text-white" : "text-slate-600 group-hover:text-slate-800"
                        )} aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            {getStatusBadge(item.status, item.name)}
                          </div>
                          <p className={cn(
                            "text-xs truncate",
                            isActive ? "text-blue-100" : "text-slate-600"
                          )}>
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}

                  {/* 구분선 */}
                  <div className="my-4 mx-4 border-t border-slate-200" role="separator" />

                  {/* 주요 기능 섹션 헤더 */}
                  <div className="px-4 mb-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">주요 기능</p>
                  </div>

                  {/* 주요 기능 메뉴 */}
                  {menuItems.slice(1, -1).map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    const isDisabled = item.status === 'coming-soon' || item.href === '#';
                    
                    // 비활성 메뉴 아이템
                    if (isDisabled) {
                      return (
                        <div
                          key={item.name}
                          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 cursor-not-allowed bg-slate-100/80"
                          aria-disabled="true"
                        >
                          <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <p className="text-sm font-medium truncate">{item.name}</p>
                              {getStatusBadge(item.status, item.name)}
                            </div>
                            <p className="text-xs text-slate-500 truncate">{item.description}</p>
                          </div>
                        </div>
                      );
                    }

                    // 활성 메뉴 아이템
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => {
                          e.stopPropagation();
                          closeMenu();
                        }}
                        className={cn(
                          "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-500/30",
                          isActive
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-800 hover:bg-slate-200/80 hover:text-slate-900"
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className={cn(
                          "w-5 h-5 flex-shrink-0",
                          isActive ? "text-white" : "text-slate-600 group-hover:text-slate-800"
                        )} aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            {getStatusBadge(item.status, item.name)}
                          </div>
                          <p className={cn(
                            "text-xs truncate",
                            isActive ? "text-blue-100" : "text-slate-600"
                          )}>
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}

                  {/* 구분선 */}
                  <div className="my-4 mx-4 border-t border-slate-200" role="separator" />

                  {/* 설정 섹션 헤더 */}
                  <div className="px-4 mb-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">설정</p>
                  </div>

                  {/* 설정 메뉴 - 병원 정보 설정 */}
                  {menuItems.slice(-1).map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => {
                          e.stopPropagation();
                          closeMenu();
                        }}
                        className={cn(
                          "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-500/30",
                          isActive
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-800 hover:bg-slate-200/80 hover:text-slate-900"
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className={cn(
                          "w-5 h-5 flex-shrink-0",
                          isActive ? "text-white" : "text-slate-600 group-hover:text-slate-800"
                        )} aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            {getStatusBadge(item.status, item.name)}
                          </div>
                          <p className={cn(
                            "text-xs truncate",
                            isActive ? "text-blue-100" : "text-slate-600"
                          )}>
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
            
                  {/* 관리자 메뉴 섹션 */}
                  {isAdmin && (
                    <>
                      {/* 구분선 */}
                      <div className="my-4 mx-4 border-t border-slate-200" role="separator" />
                
                      {/* 관리자 섹션 헤더 */}
                      <div className="px-4 mb-2">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">관리자 메뉴</p>
                      </div>
                
                      {/* 관리자 메뉴 아이템 */}
                      {adminMenuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        const isDisabled = item.status === 'coming-soon' || item.href === '#';
                        
                        // 비활성 관리자 메뉴
                        if (isDisabled) {
                          return (
                            <div
                              key={item.name}
                              className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 cursor-not-allowed bg-slate-100/80"
                              aria-disabled="true"
                            >
                              <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                  <p className="text-sm font-medium truncate">{item.name}</p>
                                  {getStatusBadge(item.status, item.name)}
                                </div>
                                <p className="text-xs text-slate-500 truncate">{item.description}</p>
                              </div>
                            </div>
                          );
                        }

                        // 활성 관리자 메뉴
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={(e) => {
                              e.stopPropagation();
                              closeMenu();
                            }}
                            className={cn(
                              "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-500/30",
                              isActive
                                ? "bg-slate-700 text-white shadow-md"
                                : "text-slate-800 hover:bg-slate-200/80 hover:text-slate-900"
                            )}
                            aria-current={isActive ? 'page' : undefined}
                          >
                            <Icon className={cn(
                              "w-5 h-5 flex-shrink-0",
                              isActive ? "text-white" : "text-slate-600 group-hover:text-slate-800"
                            )} aria-hidden="true" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium truncate">{item.name}</p>
                                {getStatusBadge(item.status, item.name)}
                              </div>
                              <p className={cn(
                                "text-xs truncate",
                                isActive ? "text-slate-300" : "text-slate-600"
                              )}>
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </>
                  )}
                </nav>
              </div>
          
              {/* 하단 그라데이션 */}
              <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-white/95 to-transparent pointer-events-none z-10" />
            </div>

            {/* 메뉴 푸터 */}
            <div className="border-t border-slate-200 p-4 bg-slate-100/90 backdrop-blur-sm">
              <p className="text-xs text-slate-700 text-center font-medium">
                💡 더 많은 기능이 곧 추가됩니다!
              </p>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
} 