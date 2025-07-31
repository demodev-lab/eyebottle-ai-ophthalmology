import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { koKR } from '@clerk/localizations';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import { SupabaseAuthProvider } from '@/components/auth/supabase-auth-provider';
import { EnvCheck } from '@/components/env-check';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '아이보틀(Eyebottle) - 안과 진료를 혁신하는 AI 웹사이트',
  description:
    '반복 진료 작업을 AI로 3배 빠르게! 문서작업과 데이터 시각화를 한 곳에서. 안과 전문의를 위한 혁신적인 AI 도구입니다.',
  keywords:
    '아이보틀, 안과, AI, 진료, 자동화, 네컷안과툰, 진단서, 근시진행트래커',
  authors: [{ name: '아이보틀 팀' }],
  openGraph: {
    title: '아이보틀(Eyebottle) - 안과 진료 AI 혁신',
    description:
      '반복 진료 작업을 AI로 3배 빠르게! 안과 전문의를 위한 혁신적인 도구',
    type: 'website',
    images: [
      {
        url: '/assets/logos/eyebottle-logo.png',
        width: 1200,
        height: 630,
        alt: '아이보틀 로고',
      },
    ],
  },
  icons: {
    icon: '/assets/logos/eyebottle-logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={koKR}>
      <html lang="ko" suppressHydrationWarning={true}>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
          suppressHydrationWarning={true}
        >
          <Script id="headers-polyfill" strategy="beforeInteractive">
            {`
              // Headers API polyfill for production environment
              if (typeof window !== 'undefined') {
                console.log('[Headers Polyfill] Checking Headers API compatibility...');
                
                // Test if Headers API has issues
                let needsPolyfill = false;
                
                try {
                  const testHeaders = new Headers();
                  testHeaders.set('test', 'value');
                  // Some environments fail on certain values
                  testHeaders.set('test', undefined);
                } catch (e) {
                  needsPolyfill = true;
                  console.warn('[Headers Polyfill] Native Headers API has issues, applying polyfill');
                }
                
                // Also check if Headers exists and has required methods
                if (needsPolyfill || !window.Headers || !window.Headers.prototype.append) {
                  console.warn('[Headers Polyfill] Applying Headers polyfill');
                  
                  // Store original Headers if it exists
                  const OriginalHeaders = window.Headers;
                  
                  // Headers polyfill implementation
                  class HeadersPolyfill {
                    constructor(init) {
                      this.headers = {};
                      
                      if (init) {
                        if (init instanceof HeadersPolyfill || (OriginalHeaders && init instanceof OriginalHeaders)) {
                          // Copy from another Headers instance
                          init.forEach((value, key) => {
                            this.append(key, value);
                          });
                        } else if (Array.isArray(init)) {
                          // Array of key-value pairs
                          init.forEach(([key, value]) => {
                            this.append(key, value);
                          });
                        } else if (typeof init === 'object') {
                          // Plain object
                          Object.entries(init).forEach(([key, value]) => {
                            this.append(key, value);
                          });
                        }
                      }
                    }
                    
                    append(key, value) {
                      // Safely handle null/undefined values
                      if (key && value != null && value !== 'undefined' && value !== 'null') {
                        const normalizedKey = key.toLowerCase();
                        const stringValue = String(value);
                        
                        if (this.headers[normalizedKey]) {
                          this.headers[normalizedKey] += ', ' + stringValue;
                        } else {
                          this.headers[normalizedKey] = stringValue;
                        }
                      }
                    }
                    
                    set(key, value) {
                      // Safely handle null/undefined values
                      if (key && value != null && value !== 'undefined' && value !== 'null') {
                        this.headers[key.toLowerCase()] = String(value);
                      }
                    }
                    
                    get(key) {
                      return this.headers[key.toLowerCase()] || null;
                    }
                    
                    has(key) {
                      return key.toLowerCase() in this.headers;
                    }
                    
                    delete(key) {
                      delete this.headers[key.toLowerCase()];
                    }
                    
                    forEach(callback) {
                      Object.entries(this.headers).forEach(([key, value]) => {
                        callback(value, key, this);
                      });
                    }
                    
                    entries() {
                      return Object.entries(this.headers)[Symbol.iterator]();
                    }
                    
                    keys() {
                      return Object.keys(this.headers)[Symbol.iterator]();
                    }
                    
                    values() {
                      return Object.values(this.headers)[Symbol.iterator]();
                    }
                    
                    // Make it iterable
                    *[Symbol.iterator]() {
                      for (const [key, value] of Object.entries(this.headers)) {
                        yield [key, value];
                      }
                    }
                  }
                  
                  // Override global Headers
                  window.Headers = HeadersPolyfill;
                  console.log('[Headers Polyfill] Successfully applied');
                } else {
                  console.log('[Headers Polyfill] Native Headers API is working correctly');
                }
              }
            `}
          </Script>
          <EnvCheck />
          <SupabaseAuthProvider>{children}</SupabaseAuthProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
