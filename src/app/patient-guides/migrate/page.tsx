"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  migratePatientGuidesToSupabase,
  checkMigrationStatus
} from "@/lib/patient-guide-migration";
import { createSampleGuides } from "@/lib/patient-guide-storage";
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  CloudArrowUpIcon,
  DocumentIcon,
} from "@heroicons/react/24/outline";

export default function MigrationPage() {
  const [migrating, setMigrating] = useState(false);
  const [status, setStatus] = useState<{
    localCount: number;
    supabaseCount: number;
    isMigrated: boolean;
  } | null>(null);
  const [result, setResult] = useState<{
    success: boolean;
    migratedCount: number;
    totalCount: number;
    errors: string[];
  } | null>(null);

  const checkStatus = async () => {
    const statusData = await checkMigrationStatus();
    setStatus(statusData);
  };

  const createSamples = () => {
    createSampleGuides();
    checkStatus();
  };

  const runMigration = async () => {
    setMigrating(true);
    try {
      const migrationResult = await migratePatientGuidesToSupabase();
      setResult(migrationResult);
      await checkStatus();
    } catch (error) {
      console.error('Migration failed:', error);
      setResult({
        success: false,
        migratedCount: 0,
        totalCount: 0,
        errors: ['마이그레이션 중 예상치 못한 오류가 발생했습니다.'],
      });
    } finally {
      setMigrating(false);
    }
  };

  // 초기 상태 확인
  useState(() => {
    checkStatus();
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">
          환자 안내자료 데이터 마이그레이션
        </h1>

        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <DocumentIcon className="w-6 h-6" />
            현재 상태
          </h2>

          {status ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium text-blue-900">
                  LocalStorage 데이터
                </span>
                <span className="text-lg font-bold text-blue-600">
                  {status.localCount}개
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium text-green-900">
                  Supabase 데이터
                </span>
                <span className="text-lg font-bold text-green-600">
                  {status.supabaseCount}개
                </span>
              </div>

              {status.isMigrated ? (
                <div className="flex items-center gap-2 p-3 bg-green-100 text-green-800 rounded-lg">
                  <CheckCircleIcon className="w-5 h-5" />
                  <span className="font-medium">
                    마이그레이션이 완료된 것으로 보입니다.
                  </span>
                </div>
              ) : status.localCount === 0 ? (
                <div className="flex items-center gap-2 p-3 bg-yellow-100 text-yellow-800 rounded-lg">
                  <ExclamationTriangleIcon className="w-5 h-5" />
                  <span className="font-medium">
                    LocalStorage에 데이터가 없습니다.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-yellow-100 text-yellow-800 rounded-lg">
                  <ExclamationTriangleIcon className="w-5 h-5" />
                  <span className="font-medium">
                    마이그레이션이 필요합니다.
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              상태를 확인하는 중...
            </div>
          )}
        </Card>

        {/* 마이그레이션 결과 */}
        {result && (
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">마이그레이션 결과</h2>

            <div className={`p-4 rounded-lg ${
              result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}>
              {result.success ? (
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-6 h-6" />
                  <div>
                    <p className="font-semibold">
                      마이그레이션이 성공적으로 완료되었습니다!
                    </p>
                    <p className="text-sm mt-1">
                      {result.migratedCount}개의 안내자료가 Supabase로 이동되었습니다.
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ExclamationTriangleIcon className="w-6 h-6" />
                    <p className="font-semibold">
                      마이그레이션 중 일부 오류가 발생했습니다.
                    </p>
                  </div>
                  <p className="text-sm mb-2">
                    {result.migratedCount}/{result.totalCount}개 성공
                  </p>
                  {result.errors.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <p className="text-sm font-medium">오류 목록:</p>
                      {result.errors.map((error, idx) => (
                        <p key={idx} className="text-xs pl-4">
                          • {error}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        )}

        {/* 액션 버튼들 */}
        <div className="flex gap-3">
          <Button
            onClick={checkStatus}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowPathIcon className="w-4 h-4" />
            상태 새로고침
          </Button>

          {status?.localCount === 0 && (
            <Button
              onClick={createSamples}
              variant="outline"
              className="flex items-center gap-2"
            >
              <DocumentIcon className="w-4 h-4" />
              샘플 데이터 생성
            </Button>
          )}

          <Button
            onClick={runMigration}
            disabled={
              migrating ||
              !status ||
              status.localCount === 0 ||
              status.isMigrated
            }
            className="flex items-center gap-2"
          >
            {migrating ? (
              <>
                <ArrowPathIcon className="w-4 h-4 animate-spin" />
                마이그레이션 진행 중...
              </>
            ) : (
              <>
                <CloudArrowUpIcon className="w-4 h-4" />
                Supabase로 마이그레이션
              </>
            )}
          </Button>
        </div>

        {/* 안내 메시지 */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">
            마이그레이션 안내
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• LocalStorage의 데이터를 Supabase로 이동시킵니다.</li>
            <li>• 기존 데이터는 유지되며, 중복 시 덮어쓰기됩니다.</li>
            <li>• 마이그레이션 후에는 Supabase를 기본 저장소로 사용합니다.</li>
            <li>• 파일 URL은 그대로 유지되며, 추후 Supabase Storage로 이동 예정입니다.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}