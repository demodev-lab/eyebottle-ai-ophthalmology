import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 생년월일로부터 나이를 계산합니다
 * @param birthDate - 생년월일 (YYYY-MM-DD 형식 문자열 또는 Date 객체)
 * @returns 만 나이
 */
export function calculateAge(birthDate: string | Date): number {
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  // 생일이 아직 지나지 않은 경우 나이에서 1을 뺍니다
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}

/**
 * 바이트 크기를 사람이 읽기 쉬운 형식으로 변환합니다
 * @param bytes - 바이트 크기
 * @returns 포맷된 파일 크기 문자열 (예: "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 환자 안내자료를 정렬합니다
 * @param guides - 정렬할 안내자료 배열
 * @param sortOption - 정렬 옵션
 * @returns 정렬된 안내자료 배열
 */
export function sortGuides<T extends {
  created_at?: string;
  updated_at?: string;
  view_count?: number;
  download_count?: number;
  title?: string;
}>(guides: T[], sortOption: 'latest' | 'oldest' | 'most_viewed' | 'most_downloaded' | 'alphabetical'): T[] {
  const sorted = [...guides];

  switch (sortOption) {
    case 'latest':
      return sorted.sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at || 0).getTime();
        const dateB = new Date(b.updated_at || b.created_at || 0).getTime();
        return dateB - dateA;
      });

    case 'oldest':
      return sorted.sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateA - dateB;
      });

    case 'most_viewed':
      return sorted.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));

    case 'most_downloaded':
      return sorted.sort((a, b) => (b.download_count || 0) - (a.download_count || 0));

    case 'alphabetical':
      return sorted.sort((a, b) => {
        const titleA = (a.title || '').toLowerCase();
        const titleB = (b.title || '').toLowerCase();
        return titleA.localeCompare(titleB, 'ko');
      });

    default:
      return sorted;
  }
}