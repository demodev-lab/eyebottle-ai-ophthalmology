import { Card } from "@/components/ui/card";

export function CartoonCardSkeleton() {
  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
      {Array.from({ length: 12 }).map((_, index) => {
        const aspectRatios = ['aspect-square', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/3]'];
        const randomAspect = aspectRatios[index % aspectRatios.length];
        
        return (
          <div key={index} className="break-inside-avoid mb-4">
            <Card className="relative border-0 bg-white/80 shadow-lg overflow-hidden">
              {/* 이미지 스켈레톤 */}
              <div className={`${randomAspect} bg-gradient-to-br from-slate-200 to-slate-300 animate-pulse`} />
              
              {/* 콘텐츠 스켈레톤 */}
              <div className="p-4 space-y-3">
                {/* 제목 */}
                <div className="h-6 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse" />
                
                {/* 태그 */}
                <div className="flex gap-2 mt-3">
                  <div className="h-6 w-16 bg-slate-200 rounded animate-pulse" />
                  <div className="h-6 w-20 bg-slate-200 rounded animate-pulse" />
                </div>
                
                {/* 하단 정보 */}
                <div className="flex justify-between items-center pt-3 border-t border-slate-200/50">
                  <div className="h-4 w-12 bg-slate-200 rounded animate-pulse" />
                  <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
                </div>
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

export function CartoonDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* 헤더 스켈레톤 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-10 w-64 bg-slate-200 rounded animate-pulse" />
            <div className="h-6 w-96 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-11 w-24 bg-slate-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
        <div className="h-2 bg-slate-200 rounded-full animate-pulse" />
      </div>

      {/* 메인 콘텐츠 스켈레톤 */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* 이미지 뷰어 */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-xl">
            <div className="aspect-[4/5] bg-gradient-to-br from-slate-200 to-slate-300 animate-pulse" />
            <div className="p-6 border-t">
              <div className="flex gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="w-24 h-24 bg-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* 사이드바 */}
        <div className="space-y-6">
          <Card className="border-0 shadow-xl">
            <div className="p-6 space-y-4">
              <div className="h-6 w-32 bg-slate-200 rounded animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse" />
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-20 bg-slate-200 rounded animate-pulse" />
                <div className="h-8 w-20 bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}