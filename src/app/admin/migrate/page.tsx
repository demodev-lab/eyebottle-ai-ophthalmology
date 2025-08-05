'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, Loader2, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { migrateDataToSupabase } from '@/scripts/migrate-data-to-supabase';

export default function MigratePage() {
  const [migrating, setMigrating] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
    errors?: string[];
  } | null>(null);

  const handleMigration = async () => {
    const confirmed = window.confirm(
      '정말로 LocalStorage 데이터를 Supabase로 마이그레이션하시겠습니까?\n\n' +
      '이 작업은 되돌릴 수 없으며, 중복 데이터는 건너뜁니다.'
    );
    
    if (!confirmed) return;
    
    setMigrating(true);
    setResult(null);
    
    try {
      const migrationResult = await migrateDataToSupabase();
      setResult(migrationResult);
    } catch (error) {
      setResult({
        success: false,
        message: '마이그레이션 중 예기치 않은 오류가 발생했습니다.',
        errors: [error instanceof Error ? error.message : String(error)]
      });
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">데이터 마이그레이션</h1>
        <p className="text-gray-600">
          LocalStorage에 저장된 MyoCare 데이터를 Supabase 데이터베이스로 마이그레이션합니다.
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              마이그레이션 안내
            </CardTitle>
            <CardDescription>
              마이그레이션 전에 다음 사항을 확인해주세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold">마이그레이션 대상 데이터</h3>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>환자 정보 (이름, 차트번호, 생년월일 등)</li>
                <li>검사 기록 (시력, 굴절력, 안축장 등)</li>
                <li>치료 방법 및 진행 상황</li>
                <li>사용자 설정 (임계값, 색상 설정 등)</li>
              </ul>
            </div>
            
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>주의사항:</strong>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Clerk를 통해 로그인된 상태여야 합니다.</li>
                  <li>중복된 데이터는 자동으로 건너뜁니다.</li>
                  <li>마이그레이션 후 LocalStorage 데이터는 수동으로 삭제해야 합니다.</li>
                  <li>대량의 데이터가 있는 경우 시간이 걸릴 수 있습니다.</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            <div className="pt-4">
              <Button 
                onClick={handleMigration} 
                disabled={migrating}
                className="w-full"
                size="lg"
              >
                {migrating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    마이그레이션 진행 중...
                  </>
                ) : (
                  <>
                    <ArrowRight className="mr-2 h-4 w-4" />
                    마이그레이션 시작
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card className={result.success ? 'border-green-200' : 'border-red-200'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.success ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    마이그레이션 완료
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    마이그레이션 실패
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700">{result.message}</p>
              
              {result.details && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">마이그레이션 결과</h4>
                  <ul className="space-y-1 text-sm">
                    <li>사용자: {result.details.users || 0}건</li>
                    <li>환자: {result.details.patients || 0}건</li>
                    <li>검사 기록: {result.details.visits || 0}건</li>
                    <li>설정: {result.details.settings || 0}건</li>
                  </ul>
                </div>
              )}
              
              {result.errors && result.errors.length > 0 && (
                <div className="bg-red-50 rounded-lg p-4">
                  <h4 className="font-semibold text-red-800 mb-2">오류 내역</h4>
                  <ul className="space-y-1 text-sm text-red-700">
                    {result.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}