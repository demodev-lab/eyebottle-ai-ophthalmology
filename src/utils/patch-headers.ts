// Patch Headers API before Supabase client initialization
export function patchHeaders() {
  if (typeof window !== 'undefined' && window.Headers) {
    console.log('[Headers Patch] Patching Headers API for compatibility');
    
    const OriginalHeaders = window.Headers;
    const originalSet = OriginalHeaders.prototype.set;
    const originalAppend = OriginalHeaders.prototype.append;
    
    // Override the set method
    OriginalHeaders.prototype.set = function(key: string, value: any) {
      if (key && value != null && value !== 'undefined' && value !== 'null') {
        try {
          return originalSet.call(this, key, String(value));
        } catch (e) {
          console.warn('[Headers Patch] Ignored error in set:', e);
        }
      }
    };
    
    // Override the append method
    OriginalHeaders.prototype.append = function(key: string, value: any) {
      if (key && value != null && value !== 'undefined' && value !== 'null') {
        try {
          return originalAppend.call(this, key, String(value));
        } catch (e) {
          console.warn('[Headers Patch] Ignored error in append:', e);
        }
      }
    };
    
    console.log('[Headers Patch] Successfully patched Headers methods');
  }
}

// Apply patch immediately when this module is imported
patchHeaders();