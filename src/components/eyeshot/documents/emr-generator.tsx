"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, FileText, Download, Settings } from "lucide-react";
import { generateEMRFromTemplate } from "@/lib/eyeshot/emr-template";
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { EyeShotPatient, EyeShotInjection } from "@/types/eyeshot-database";
import { toast } from 'sonner';

interface EMRGeneratorProps {
  patient: EyeShotPatient;
  injections: EyeShotInjection[];
}

export function EMRGenerator({ patient, injections }: EMRGeneratorProps) {
  const { user } = useUser();
  const router = useRouter();
  const [selectedInjection, setSelectedInjection] = useState<EyeShotInjection | null>(null);
  const [generatedEMR, setGeneratedEMR] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerateEMR = () => {
    if (!selectedInjection || !user?.id) return;
    
    const emrText = generateEMRFromTemplate(
      patient, 
      selectedInjection, 
      user.id
    );
    setGeneratedEMR(emrText);
  };

  const handleCopyToClipboard = async () => {
    if (generatedEMR) {
      await navigator.clipboard.writeText(generatedEMR);
      setCopied(true);
      toast.success('EMR 텍스트가 클립보드에 복사되었습니다.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (generatedEMR) {
      const blob = new Blob([generatedEMR], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `EMR_${patient.name}_${selectedInjection?.injection_date || 'unknown'}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('EMR 파일이 다운로드되었습니다.');
    }
  };

  const handleOpenSettings = () => {
    router.push('/eyeshot/settings?tab=templates');
  };

  if (injections.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <FileText className="h-12 w-12 mx-auto text-gray-400" />
              <div>
                <h3 className="font-medium text-gray-900">주사 기록이 필요합니다</h3>
                <p className="text-sm text-gray-500 mt-1">
                  EMR을 생성하려면 먼저 주사 기록을 등록해주세요.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 주사 기록 선택 */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-slate-50">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <FileText className="h-5 w-5 text-blue-600" />
              EMR 생성
            </CardTitle>
            <Button 
              variant="outline"
              size="sm"
              onClick={handleOpenSettings}
              className="border-blue-200 hover:bg-blue-50"
            >
              <Settings className="h-4 w-4 mr-2" />
              템플릿 설정
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div>
            <label className="block text-sm font-semibold mb-2 text-slate-700">주사 기록 선택</label>
            <select 
              className="w-full p-3 border border-slate-300 rounded-lg font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              value={selectedInjection?.id || ""}
              onChange={(e) => {
                const injection = injections.find(i => i.id === e.target.value);
                setSelectedInjection(injection || null);
                setGeneratedEMR(""); // 기존 EMR 초기화
              }}
            >
              <option value="">주사 기록을 선택하세요</option>
              {injections.map((injection) => (
                <option key={injection.id} value={injection.id}>
                  {injection.injection_date} - {injection.injection_eye} ({injection.drug_type})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleGenerateEMR}
              disabled={!selectedInjection || !user?.id}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <FileText className="h-4 w-4 mr-2" />
              EMR 생성
            </Button>
          </div>

          {!user?.id && (
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-sm text-amber-800">
                로그인이 필요합니다. EMR 템플릿 설정을 사용하려면 먼저 로그인해주세요.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 생성된 EMR */}
      {generatedEMR && (
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900">생성된 EMR</CardTitle>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleCopyToClipboard}
                  className={copied ? "border-green-500 text-green-700" : ""}
                >
                  <Copy className="h-4 w-4 mr-1" />
                  {copied ? '복사됨' : '복사'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-1" />
                  다운로드
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-lg border border-slate-200">
              <pre className="whitespace-pre-wrap text-sm font-mono text-slate-800">
                {generatedEMR}
              </pre>
            </div>
            <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-700">
                💡 설정 페이지에서 EMR 템플릿 항목을 수정할 수 있습니다.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}