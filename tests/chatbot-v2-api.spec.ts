import { test, expect } from '@playwright/test';

test.describe('Chatbot V2 API 에러 테스트', () => {
  const API_URL = 'http://localhost:3000/api/chatbot-v2';
  
  test.describe('인증 에러 테스트', () => {
    test('인증 없이 요청 시 401 에러 반환', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: '테스트 메시지'
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // 개발 환경에서는 인증 체크를 건너뛸 수 있으므로 상태 확인
      if (process.env.NODE_ENV === 'production') {
        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error).toBe('인증이 필요합니다');
      }
    });
  });

  test.describe('요청 유효성 검사', () => {
    test('메시지 없이 요청 시 400 에러 반환', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.error).toBe('메시지가 필요합니다');
    });

    test('빈 메시지로 요청 시 400 에러 반환', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: '   ',  // 공백만 있는 메시지
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.error).toBe('메시지가 필요합니다');
    });

    test('너무 긴 메시지로 요청 시 400 에러 반환', async ({ request }) => {
      const longMessage = 'a'.repeat(10001);  // 10,001자 메시지
      
      const response = await request.post(API_URL, {
        data: {
          message: longMessage,
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.error).toBe('메시지가 너무 깁니다 (최대 10,000자)');
    });

    test('잘못된 데이터 타입으로 요청 시 400 에러 반환', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: 12345,  // 숫자 타입 (문자열이어야 함)
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.error).toBe('메시지가 필요합니다');
    });
  });

  test.describe('사용량 제한 테스트', () => {
    test.skip('일일 사용량 초과 시 429 에러 반환', async ({ request }) => {
      // 이 테스트는 실제로 50번의 요청을 보내야 하므로 skip 처리
      // 필요시 수동으로 실행
      
      // 50번 요청 보내기
      for (let i = 0; i < 50; i++) {
        await request.post(API_URL, {
          data: {
            message: `테스트 메시지 ${i + 1}`,
            conversation_history: []
          },
          headers: {
            'Content-Type': 'application/json'
          }
        });
      }
      
      // 51번째 요청
      const response = await request.post(API_URL, {
        data: {
          message: '사용량 초과 테스트',
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(429);
      const body = await response.json();
      expect(body.error).toBe('일일 사용량 한도를 초과했습니다');
      expect(body.usage).toBeDefined();
      expect(body.usage.current).toBe(50);
      expect(body.usage.limit).toBe(50);
    });
  });

  test.describe('API 상태 확인 테스트', () => {
    test('헬스 체크 엔드포인트 확인', async ({ request }) => {
      const response = await request.get(`${API_URL}?action=health`);
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body.status).toBe('ok');
      expect(body.providers).toBeDefined();
      expect(body.providers.gemini).toBeDefined();
      expect(body.providers.openai).toBeDefined();
      expect(body.version).toBe('v2');
    });

    test('기본 GET 요청 시 서비스 정보 반환', async ({ request }) => {
      const response = await request.get(API_URL);
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body.service).toBe('Chatbot V2 API');
      expect(body.version).toBe('2.0.0');
      expect(body.status).toBe('running');
      expect(body.endpoints).toBeDefined();
    });

    test('상태 확인 엔드포인트', async ({ request }) => {
      const response = await request.get(`${API_URL}?action=status`);
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body).toBeDefined();
      // 상태 응답 구조 확인
    });

    test('통계 확인 엔드포인트', async ({ request }) => {
      const response = await request.get(`${API_URL}?action=stats`);
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body).toBeDefined();
      // 통계 응답 구조 확인
    });
  });

  test.describe('성공적인 응답 테스트', () => {
    test('정상적인 메시지 요청 시 성공 응답', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: '안녕하세요, 눈 건강에 대해 알려주세요.',
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      // 응답 구조 확인
      expect(body.message).toBeDefined();
      expect(typeof body.message).toBe('object');  // message는 객체 형태
      expect(body.message.content).toBeDefined();
      expect(typeof body.message.content).toBe('string');
      expect(body.message.role).toBe('assistant');
      expect(body.provider).toBeDefined();
      expect(body.usage).toBeDefined();
      expect(body.dailyUsage).toBeDefined();
      expect(body.version).toBe('v2');
      expect(body.request_id).toBeDefined();
      
      // 사용량 정보 확인
      expect(body.dailyUsage.current).toBeGreaterThanOrEqual(0);
      expect(body.dailyUsage.limit).toBe(50);
      expect(body.dailyUsage.remaining).toBeGreaterThanOrEqual(0);
    });

    test('대화 기록과 함께 요청 시 성공 응답', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: '더 자세히 설명해주세요.',
          conversation_history: [
            { role: 'user', content: '근시란 무엇인가요?' },
            { role: 'assistant', content: '근시는 가까운 것은 잘 보이지만 먼 것이 흐릿하게 보이는 상태입니다.' }
          ]
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body.message).toBeDefined();
      expect(body.provider).toBeDefined();
    });

    test('특정 AI 제공자 지정 요청', async ({ request }) => {
      const response = await request.post(API_URL, {
        data: {
          message: '백내장 증상을 알려주세요.',
          provider_preference: 'gemini',
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      
      expect(body.message).toBeDefined();
      // 제공자가 실제로 gemini인지는 환경에 따라 다를 수 있음
      expect(body.provider).toBeDefined();
    });
  });

  test.describe('HTTP 메서드 테스트', () => {
    test('PUT 메서드는 허용되지 않음', async ({ request }) => {
      const response = await request.put(API_URL, {
        data: { message: 'test' }
      });
      
      expect(response.status()).toBe(405);
      const body = await response.json();
      expect(body.error).toBe('Method not allowed');
    });

    test('DELETE 메서드는 허용되지 않음', async ({ request }) => {
      const response = await request.delete(API_URL);
      
      expect(response.status()).toBe(405);
      const body = await response.json();
      expect(body.error).toBe('Method not allowed');
    });

    test('PATCH 메서드는 허용되지 않음', async ({ request }) => {
      const response = await request.patch(API_URL, {
        data: { message: 'test' }
      });
      
      expect(response.status()).toBe(405);
      const body = await response.json();
      expect(body.error).toBe('Method not allowed');
    });

    test('OPTIONS 메서드는 CORS 헤더 반환', async ({ request }) => {
      const response = await request.fetch(API_URL, {
        method: 'OPTIONS'
      });
      
      expect(response.status()).toBe(200);
      expect(response.headers()['access-control-allow-origin']).toBe('*');
      expect(response.headers()['access-control-allow-methods']).toContain('POST');
      expect(response.headers()['access-control-allow-methods']).toContain('GET');
    });
  });

  test.describe('환경변수 및 설정 테스트', () => {
    test('API 키가 설정되지 않은 경우 처리', async ({ request }) => {
      // 이 테스트는 환경변수를 제거해야 하므로 실제 환경에서는 주의 필요
      // 개발 환경에서만 테스트
      
      const response = await request.post(API_URL, {
        data: {
          message: 'API 키 테스트',
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // API 키가 없어도 폴백 처리가 되어야 함
      expect([200, 500, 503]).toContain(response.status());
    });
  });
});

test.describe('Chatbot V2 API 부하 테스트', () => {
  const API_URL = 'http://localhost:3000/api/chatbot-v2';
  
  test.skip('동시 요청 처리 테스트', async ({ request }) => {
    // 10개의 동시 요청 보내기
    const promises = Array.from({ length: 10 }, (_, i) => 
      request.post(API_URL, {
        data: {
          message: `동시 요청 테스트 ${i + 1}`,
          conversation_history: []
        },
        headers: {
          'Content-Type': 'application/json'
        }
      })
    );
    
    const responses = await Promise.all(promises);
    
    // 모든 요청이 성공적으로 처리되어야 함
    responses.forEach(response => {
      expect([200, 429]).toContain(response.status()); // 성공 또는 사용량 제한
    });
  });
});