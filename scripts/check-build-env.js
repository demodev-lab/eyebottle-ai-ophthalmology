#!/usr/bin/env node

console.log('=====================================');
console.log('🔍 Build Environment Check');
console.log('=====================================');
console.log('Build Time:', new Date().toISOString());
console.log('Node Version:', process.version);
console.log('');
console.log('📌 Supabase Configuration:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || '[NOT SET]');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '[SET]' : '[NOT SET]');
console.log('');
console.log('📌 Clerk Configuration:');
console.log('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? '[SET]' : '[NOT SET]');
console.log('CLERK_SECRET_KEY:', process.env.CLERK_SECRET_KEY ? '[SET]' : '[NOT SET]');
console.log('');
console.log('📌 Other Environment Variables:');
console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? '[SET]' : '[NOT SET]');
console.log('NODE_ENV:', process.env.NODE_ENV || '[NOT SET]');
console.log('VERCEL:', process.env.VERCEL || '[NOT SET]');
console.log('VERCEL_ENV:', process.env.VERCEL_ENV || '[NOT SET]');
console.log('=====================================');

// URL 검증
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url.includes('iuacabgctbotwykvykqb')) {
    console.error('⚠️  WARNING: Old Supabase URL detected!');
    console.error('   Current:', url);
    console.error('   Expected: https://qcwczjxopjlbaeufcatn.supabase.co');
  } else if (url.includes('qcwczjxopjlbaeufcatn')) {
    console.log('✅ Correct Supabase URL is being used');
  }
}