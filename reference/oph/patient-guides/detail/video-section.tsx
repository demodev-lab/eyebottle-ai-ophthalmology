"use client";

import { PlayIcon } from "@heroicons/react/24/solid";

interface VideoSectionProps {
  youtubeUrl: string;
  title: string;
}

export function VideoSection({ youtubeUrl, title }: VideoSectionProps) {
  // YouTube URL을 embed URL로 변환
  const embedUrl = youtubeUrl
    .replace('youtube.com/watch?v=', 'youtube.com/embed/')
    .replace('youtu.be/', 'youtube.com/embed/');

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
          <PlayIcon className="w-4 h-4 text-red-600" />
        </div>
        동영상 자료
      </h2>
      <div className="rounded-xl overflow-hidden shadow-lg border border-slate-200/50">
        <div className="aspect-w-16 aspect-h-9 bg-slate-900">
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-[500px]"
          />
        </div>
      </div>
    </div>
  );
}