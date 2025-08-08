"use client";

import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

export function GuideDisclaimer() {
  return (
    <div className={cn(
      "mt-8 p-6 rounded-xl",
      "bg-gradient-to-r from-blue-50 to-indigo-50",
      "border border-blue-200/50"
    )}>
      <div className="flex items-start gap-3">
        <InformationCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm text-blue-800 font-medium mb-1">
            안내사항
          </p>
          <p className="text-sm text-blue-700">
            이 자료는 일반적인 정보 제공을 목적으로 하며, 
            개인의 상황에 따라 다를 수 있습니다. 자세한 내용은 담당 의료진과 상담하시기 바랍니다.
          </p>
        </div>
      </div>
    </div>
  );
}