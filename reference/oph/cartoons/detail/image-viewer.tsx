"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, FilmIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CartoonImage } from "@/types/cartoon";

interface ImageViewerProps {
  title: string;
  images: CartoonImage[];
  thumbnail?: string;
}

export function ImageViewer({ title, images, thumbnail }: ImageViewerProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const handlePreviousImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  const handleNextImage = () => {
    if (currentImageIndex < images.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const currentImage = images[currentImageIndex];

  return (
    <Card className="border-0 shadow-xl bg-white overflow-hidden print:shadow-none print:border-0">
      <CardContent className="p-0">
        <div className="relative bg-slate-100 cartoon-images print:bg-white">
          {images.length > 0 ? (
            <>
              {/* 일반 보기 모드 - 현재 이미지만 표시 */}
              <div className="aspect-[4/5] flex items-center justify-center print:hidden">
                <img
                  src={currentImage?.url || thumbnail || ""}
                  alt={`${title} - ${currentImageIndex + 1}`}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              
              {/* 네비게이션 버튼 */}
              {images.length > 1 && (
                <div className="navigation-buttons print:hidden">
                  <button
                    onClick={handlePreviousImage}
                    disabled={currentImageIndex === 0}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-all hover:scale-110"
                  >
                    <ChevronLeft className="w-6 h-6 text-slate-700" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    disabled={currentImageIndex === images.length - 1}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-all hover:scale-110"
                  >
                    <ChevronRight className="w-6 h-6 text-slate-700" />
                  </button>
                </div>
              )}
              
              {/* 페이지 인디케이터 */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm print:hidden">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}
            </>
          ) : (
            <div className="aspect-[4/5] flex items-center justify-center">
              <FilmIcon className="w-24 h-24 text-slate-300" />
            </div>
          )}
        </div>
        
        {/* 썸네일 리스트 */}
        {images.length > 1 && (
          <div className="thumbnail-list print:hidden">
            <div className="p-6 border-t bg-slate-50">
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border-2 transition-all transform hover:scale-105 ${
                      index === currentImageIndex
                        ? "border-blue-500 shadow-xl ring-4 ring-blue-500/30"
                        : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`썸네일 ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}