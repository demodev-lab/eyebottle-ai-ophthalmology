// Headers API polyfill for production environment compatibility
// This must be loaded before any other modules that use Headers API

// Check if we're in a browser environment and Headers API needs patching
if (typeof window !== 'undefined') {
  console.log('[Headers Polyfill] Checking Headers API compatibility...');
  
  // Test if Headers API has issues
  let needsPolyfill = false;
  
  try {
    const testHeaders = new Headers();
    testHeaders.set('test', 'value');
    // Some environments fail on certain values
    testHeaders.set('test', undefined as any);
  } catch {
    needsPolyfill = true;
    console.warn('[Headers Polyfill] Native Headers API has issues, applying polyfill');
  }
  
  if (needsPolyfill || !window.Headers || !window.Headers.prototype.append) {
    console.warn('[Headers Polyfill] Applying Headers polyfill');
    
    // Store original Headers if it exists
    const OriginalHeaders = window.Headers;
    
    // Simple Headers polyfill
    class HeadersPolyfill {
      private headers: Record<string, string> = {};
      
      constructor(init?: HeadersInit | Record<string, string>) {
        if (init) {
          if (init instanceof HeadersPolyfill || (OriginalHeaders && init instanceof OriginalHeaders)) {
            // Copy from another Headers instance
            (init as any).forEach((value: string, key: string) => {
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
      
      append(key: string, value: string) {
        // Safely handle null/undefined values
        if (key && value !== null && value !== undefined && value !== 'undefined' && value !== 'null') {
          const normalizedKey = key.toLowerCase();
          const stringValue = String(value);
          
          if (this.headers[normalizedKey]) {
            this.headers[normalizedKey] += ', ' + stringValue;
          } else {
            this.headers[normalizedKey] = stringValue;
          }
        }
      }
      
      set(key: string, value: string) {
        // Safely handle null/undefined values
        if (key && value !== null && value !== undefined && value !== 'undefined' && value !== 'null') {
          this.headers[key.toLowerCase()] = String(value);
        }
      }
      
      get(key: string) {
        return this.headers[key.toLowerCase()] || null;
      }
      
      has(key: string) {
        return key.toLowerCase() in this.headers;
      }
      
      delete(key: string) {
        delete this.headers[key.toLowerCase()];
      }
      
      forEach(callback: (value: string, key: string, parent: HeadersPolyfill) => void) {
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
      *[Symbol.iterator](): Iterator<[string, string]> {
        for (const [key, value] of Object.entries(this.headers)) {
          yield [key, value];
        }
      }
    }
    
    // Override global Headers
    (window as any).Headers = HeadersPolyfill;
    console.log('[Headers Polyfill] Successfully applied');
  } else {
    console.log('[Headers Polyfill] Native Headers API is working correctly');
  }
}

// Export empty object to make this a module
export {};