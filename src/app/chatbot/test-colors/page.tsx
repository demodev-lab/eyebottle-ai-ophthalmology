"use client";

import { colors, semanticColors } from '@/lib/design-system/colors';

export default function TestColorsPage() {
  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold">색상 시스템 테스트</h1>
      
      {/* Gray 팔레트 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Gray 팔레트</h2>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(colors.gray).map(([key, value]) => (
            <div key={key} className="text-center">
              <div 
                className="w-full h-20 rounded-lg border"
                style={{ backgroundColor: value }}
              />
              <p className="mt-2 text-sm">gray-{key}</p>
              <p className="text-xs text-gray-500">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Beige 팔레트 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Beige 팔레트 (Primary)</h2>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(colors.beige).map(([key, value]) => (
            <div key={key} className="text-center">
              <div 
                className="w-full h-20 rounded-lg border"
                style={{ backgroundColor: value }}
              />
              <p className="mt-2 text-sm">beige-{key}</p>
              <p className="text-xs text-gray-500">{value}</p>
              {key === '60' && <span className="text-xs font-bold text-beige-60">PRIMARY</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Navy 팔레트 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Navy 팔레트 (Secondary)</h2>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(colors.navy).map(([key, value]) => (
            <div key={key} className="text-center">
              <div 
                className="w-full h-20 rounded-lg border"
                style={{ backgroundColor: value }}
              />
              <p className="mt-2 text-sm">navy-{key}</p>
              <p className="text-xs text-gray-500">{value}</p>
              {key === '60' && <span className="text-xs font-bold text-navy-60">SECONDARY</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Accent 색상 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Accent 색상</h2>
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(colors.accent).map(([key, value]) => (
            <div key={key} className="text-center">
              <div 
                className="w-full h-20 rounded-lg border"
                style={{ backgroundColor: value }}
              />
              <p className="mt-2 text-sm">{key}</p>
              <p className="text-xs text-gray-500">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 채팅 색상 테스트 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">채팅 UI 색상 예시</h2>
        <div className="space-y-4 max-w-2xl">
          {/* 사용자 메시지 */}
          <div className="flex justify-end">
            <div 
              className="px-4 py-3 rounded-xl max-w-md"
              style={{ 
                backgroundColor: semanticColors.chat.userBubble,
                color: semanticColors.chat.userText 
              }}
            >
              사용자 메시지 버블 예시입니다. (beige-60 배경)
            </div>
          </div>
          
          {/* AI 메시지 */}
          <div className="flex justify-start">
            <div 
              className="px-4 py-3 rounded-xl max-w-md"
              style={{ 
                backgroundColor: semanticColors.chat.assistantBubble,
                color: semanticColors.chat.assistantText 
              }}
            >
              AI 어시스턴트 메시지 버블 예시입니다. (gray-5 배경)
            </div>
          </div>
          
          {/* 입력창 */}
          <div 
            className="p-4 rounded-lg border-2"
            style={{ 
              backgroundColor: semanticColors.chat.inputBg,
              borderColor: semanticColors.chat.inputBorder 
            }}
          >
            <p className="text-sm text-gray-500">입력창 스타일 예시</p>
          </div>
        </div>
      </div>
    </div>
  );
}
