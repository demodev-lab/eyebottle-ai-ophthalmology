"use client";

import Link from "next/link";
import { Eye, Download, Printer, FilmIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cartoon } from "@/types/cartoon";
import { StatDisplay } from "@/components/common/stat-display";

interface InfoSidebarProps {
  cartoon: Cartoon;
  relatedCartoons: Cartoon[];
}

export function InfoSidebar({ cartoon, relatedCartoons }: InfoSidebarProps) {
  return (
    <div className="space-y-6 sidebar print:hidden">
      {/* 만화 정보 */}
      <Card className="border-0 shadow-xl bg-white">
        <CardContent className="p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-800">만화 정보</h2>
          
          {cartoon.description && (
            <p className="text-slate-600">{cartoon.description}</p>
          )}
          
          {/* 태그 */}
          <div className="flex flex-wrap gap-2">
            {cartoon.tags.map(tag => (
              <Badge 
                key={tag.id} 
                variant="secondary"
                className="h-8 px-3 text-sm font-medium bg-blue-50 text-blue-700 border-blue-200"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
          
          {/* 통계 */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 stats-section">
            <StatDisplay
              icon={Eye}
              value={cartoon.viewCount}
              label="조회수"
              color="blue"
            />
            <StatDisplay
              icon={Download}
              value={cartoon.downloadCount}
              label="다운로드"
              color="green"
            />
            <StatDisplay
              icon={Printer}
              value={cartoon.printCount}
              label="인쇄"
              color="purple"
            />
          </div>
        </CardContent>
      </Card>

      {/* 관련 만화 */}
      {relatedCartoons.length > 0 && (
        <Card className="border-0 shadow-xl bg-white related-cartoons">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">관련 만화</h3>
            <div className="space-y-3">
              {relatedCartoons.map(related => (
                <Link
                  key={related.id}
                  href={`/cartoons/${related.id}`}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg overflow-hidden flex-shrink-0">
                    {related.thumbnail ? (
                      <img
                        src={related.thumbnail}
                        alt={related.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FilmIcon className="w-8 h-8 text-blue-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-800 line-clamp-2">
                      {related.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      조회 {related.viewCount.toLocaleString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}