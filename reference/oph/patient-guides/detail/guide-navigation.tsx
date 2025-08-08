"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

export function GuideNavigation() {
  return (
    <div className="mb-6 no-print">
      <Link 
        href="/patient-guides"
        className={cn(
          "inline-flex items-center gap-2",
          "text-slate-600 hover:text-blue-600",
          "px-4 py-2 rounded-lg",
          "hover:bg-blue-50",
          "transition-all duration-200"
        )}
      >
        <ArrowLeftIcon className="w-5 h-5" />
        <span className="font-medium">목록으로 돌아가기</span>
      </Link>
    </div>
  );
}