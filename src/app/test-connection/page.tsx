'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useAuth, useUser } from '@clerk/nextjs';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';

interface DbTestResult {
  user: any;
  patients: any[];
  settings: any;
  timestamp: string;
}

export default function TestConnectionPage() {
  const { isLoaded: clerkLoaded, userId: clerkUserId } = useAuth();
  const { user: clerkUser } = useUser();
  const { supabaseUser, isLoading: supabaseLoading, error: supabaseError } = useSupabaseAuth();
  const [dbTest, setDbTest] = useState<DbTestResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  const testDatabaseConnection = useCallback(async () => {
    console.group('🔍 DB 연결 테스트');
    
    try {
      // Supabase 클라이언트 생성 시도
      console.log('Creating Supabase client...');
      const supabase = createClient();
      console.log('Supabase client created successfully');
    
      // 환경변수 확인
      console.log('Environment check:', {
        hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        url: process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30) + '...',
      });
      // 1. 사용자 정보 조회
      console.log('1. 현재 Supabase 사용자:', supabaseUser);
      
      // 2. 환자 목록 조회 테스트
      console.log('2. 환자 목록 조회 시도...');
      const { data: patients, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', supabaseUser?.id || '')
        .limit(5);
        
      if (patientsError) {
        console.error('환자 조회 오류:', patientsError);
        setTestError(`환자 조회 오류: ${patientsError.message}`);
      } else {
        console.log('환자 목록:', patients);
      }
      
      // 3. 설정 조회 테스트
      console.log('3. 설정 조회 시도...');
      const { data: settings, error: settingsError } = await supabase
        .from('myopia_threshold_settings')
        .select('*')
        .eq('user_id', supabaseUser?.id || '')
        .single();
        
      if (settingsError && settingsError.code !== 'PGRST116') {
        console.error('설정 조회 오류:', settingsError);
      } else {
        console.log('설정:', settings);
      }
      
      setDbTest({
        user: supabaseUser,
        patients: patients || [],
        settings: settings || null,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('DB 테스트 오류:', error);
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
      setTestError(errorMessage);
      
      // 추가 에러 정보 로깅
      if (error instanceof Error) {
        console.error('Error stack:', error.stack);
        console.error('Error name:', error.name);
      }
    }
    
    console.groupEnd();
  }, [supabaseUser]);

  useEffect(() => {
    if (supabaseUser) {
      testDatabaseConnection();
    }
  }, [supabaseUser, testDatabaseConnection]);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">DB 연결 테스트</h1>
      
      <div className="space-y-4">
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Clerk 상태</h2>
          <pre className="text-sm">
            {JSON.stringify({
              loaded: clerkLoaded,
              userId: clerkUserId,
              userEmail: clerkUser?.primaryEmailAddress?.emailAddress
            }, null, 2)}
          </pre>
        </div>
        
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Supabase 상태</h2>
          <pre className="text-sm">
            {JSON.stringify({
              loading: supabaseLoading,
              user: supabaseUser,
              error: supabaseError?.message
            }, null, 2)}
          </pre>
        </div>
        
        {dbTest && (
          <div className="bg-green-100 p-4 rounded">
            <h2 className="font-semibold mb-2">DB 테스트 결과</h2>
            <pre className="text-sm">
              {JSON.stringify(dbTest, null, 2)}
            </pre>
          </div>
        )}
        
        {testError && (
          <div className="bg-red-100 p-4 rounded">
            <h2 className="font-semibold mb-2">오류</h2>
            <p className="text-red-700">{testError}</p>
          </div>
        )}
        
        <button
          onClick={testDatabaseConnection}
          disabled={!supabaseUser}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          DB 연결 재테스트
        </button>
      </div>
    </div>
  );
}