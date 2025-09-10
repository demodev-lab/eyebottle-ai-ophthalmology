"use client";

import { typography, responsiveTypography } from '@/lib/design-system/typography';
import { semanticColors } from '@/lib/design-system/colors';

export default function TestTypographyPage() {
  return (
    <div className="p-8 space-y-12 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">타이포그래피 시스템 테스트</h1>
      
      {/* Display 텍스트 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">Display 텍스트</h2>
        <div className="space-y-4">
          <div style={typography.display[1]}>Display 1 - 60px</div>
          <div style={typography.display[2]}>Display 2 - 44px</div>
          <div style={typography.display[3]}>Display 3 - 36px</div>
        </div>
      </section>

      {/* Heading 텍스트 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">Heading 텍스트</h2>
        <div className="space-y-4">
          <div style={typography.heading.h1}>Heading 1 - 40px</div>
          <div style={typography.heading.h2}>Heading 2 - 32px</div>
          <div style={typography.heading.h3}>Heading 3 - 24px</div>
          <div style={typography.heading.h4}>Heading 4 - 19px</div>
        </div>
      </section>

      {/* Body 텍스트 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">Body 텍스트</h2>
        <div className="space-y-3">
          <div style={typography.body[0]}>Body 0 - 24px: 일반 본문 텍스트입니다.</div>
          <div style={typography.body[1]}>Body 1 - 19px: 일반 본문 텍스트입니다.</div>
          <div style={typography.body[2]}>Body 2 - 17px: 일반 본문 텍스트입니다.</div>
          <div style={typography.body[3]}>Body 3 - 15px: 일반 본문 텍스트입니다.</div>
          <div style={typography.body[4]}>Body 4 - 13px: 일반 본문 텍스트입니다.</div>
        </div>
      </section>

      {/* Body Bold 텍스트 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">Body Bold 텍스트</h2>
        <div className="space-y-3">
          <div style={typography.bodyBold[0]}>Body 0 Bold - 24px: 강조된 본문 텍스트입니다.</div>
          <div style={typography.bodyBold[1]}>Body 1 Bold - 19px: 강조된 본문 텍스트입니다.</div>
          <div style={typography.bodyBold[2]}>Body 2 Bold - 17px: 강조된 본문 텍스트입니다.</div>
          <div style={typography.bodyBold[3]}>Body 3 Bold - 15px: 강조된 본문 텍스트입니다.</div>
          <div style={typography.bodyBold[4]}>Body 4 Bold - 13px: 강조된 본문 텍스트입니다.</div>
        </div>
      </section>

      {/* 채팅 UI 타이포그래피 예시 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">채팅 UI 타이포그래피 적용 예시</h2>
        <div className="space-y-6 max-w-3xl">
          {/* 사용자 메시지 */}
          <div className="flex justify-end">
            <div 
              className="px-4 py-3 rounded-xl max-w-md"
              style={{ 
                backgroundColor: semanticColors.chat.userBubble,
                color: semanticColors.chat.userText 
              }}
            >
              <div style={typography.body[3]}>
                안녕하세요! 백내장 수술 확인서를 작성해주세요.
              </div>
              <div 
                className="mt-2 text-right"
                style={{
                  ...typography.body[4],
                  opacity: 0.8
                }}
              >
                오후 2:30
              </div>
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
              <div style={typography.body[3]}>
                네, 백내장 수술 확인서를 작성해드리겠습니다. 환자명과 수술일을 알려주시겠어요?
              </div>
              <div 
                className="mt-2 flex items-center justify-between"
                style={typography.body[4]}
              >
                <span style={{ opacity: 0.6 }}>오후 2:31</span>
                <span style={typography.bodyBold[4]}>🤖 Gemini</span>
              </div>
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
            <div style={typography.body[2]}>
              메시지를 입력하세요...
            </div>
          </div>
        </div>
      </section>

      {/* 반응형 타이포그래피 */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-gray-700">반응형 타이포그래피</h2>
        <div className="p-6 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-4">브라우저 크기를 조절해보세요</p>
          <div className={responsiveTypography.title}>
            반응형 제목 (모바일: h3, 태블릿: h2, 데스크톱: h1)
          </div>
          <div className={responsiveTypography.subtitle + " mt-4"}>
            반응형 부제목 (모바일: h4, 태블릿: h3)
          </div>
          <div className={responsiveTypography.body + " mt-4"}>
            반응형 본문 텍스트입니다. 화면 크기에 따라 텍스트 크기가 자동으로 조절됩니다.
          </div>
        </div>
      </section>
    </div>
  );
}
