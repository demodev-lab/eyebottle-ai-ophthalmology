'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  PhotoIcon, 
  CloudArrowUpIcon, 
  TrashIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';

interface LogoUploadProps {
  currentLogoUrl?: string;
  onLogoSelect: (file: File) => void;
  onLogoRemove: () => void;
}

export function LogoUpload({ currentLogoUrl, onLogoSelect, onLogoRemove }: LogoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    // 파일 타입 체크
    if (!file.type.startsWith('image/')) {
      toast.error('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // 파일 크기 체크 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    onLogoSelect(file);
    toast.success('로고가 선택되었습니다. 저장 버튼을 눌러 적용하세요.');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    onLogoRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* 현재 로고 미리보기 */}
      {currentLogoUrl && (
        <div className="relative inline-block">
          <div className="border-2 border-purple-200 rounded-xl p-6 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg">
            <img
              src={currentLogoUrl}
              alt="병원 로고"
              className="max-w-[200px] max-h-[200px] object-contain"
            />
          </div>
          <button
            onClick={handleRemove}
            className="absolute -top-2 -right-2 p-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full hover:from-red-600 hover:to-pink-600 shadow-lg transition-all transform hover:scale-110"
            title="로고 삭제"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 업로드 영역 */}
      {!currentLogoUrl && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
            ${isDragging 
              ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 scale-105' 
              : 'border-purple-300 hover:border-purple-400 bg-gradient-to-br from-purple-50/50 to-pink-50/50 hover:from-purple-50 hover:to-pink-50'
            }
          `}
          onClick={handleButtonClick}
        >
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
            <CloudArrowUpIcon className="w-10 h-10 text-purple-600" />
          </div>
          <p className="text-sm font-medium text-slate-700 mb-2">
            이미지를 드래그하여 놓거나 클릭하여 선택하세요
          </p>
          <p className="text-xs text-slate-500 mb-4">
            지원 형식: JPG, PNG, SVG (최대 5MB)
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleButtonClick();
            }}
            className="mx-auto border-purple-300 hover:border-purple-400 hover:bg-purple-50"
          >
            <PhotoIcon className="w-4 h-4 mr-2 text-purple-600" />
            파일 선택
          </Button>
        </div>
      )}

      {/* 변경 버튼 (로고가 있을 때) */}
      {currentLogoUrl && (
        <div className="flex space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleButtonClick}
            className="flex-1 border-purple-200 hover:border-purple-300 hover:bg-purple-50 transition-all"
          >
            <PhotoIcon className="w-4 h-4 mr-2 text-purple-600" />
            다른 로고 선택
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleRemove}
            className="flex-1 border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 hover:text-red-700 transition-all"
          >
            <TrashIcon className="w-4 h-4 mr-2" />
            로고 삭제
          </Button>
        </div>
      )}

      {/* 숨겨진 파일 input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}