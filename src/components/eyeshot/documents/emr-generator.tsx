"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Copy, FileText, Download } from "lucide-react";
import { generateEMRText, DEFAULT_EMR_TEMPLATE } from "@/lib/eyeshot/emr-template";
import { EyeShotPatient, EyeShotInjection } from "@/types/eyeshot-database";

interface EMRGeneratorProps {
  patient: EyeShotPatient;
  injections: EyeShotInjection[];
}

export function EMRGenerator({ patient, injections }: EMRGeneratorProps) {
  const [selectedInjection, setSelectedInjection] = useState<EyeShotInjection | null>(null);
  const [customTemplate, setCustomTemplate] = useState("");
  const [generatedEMR, setGeneratedEMR] = useState("");
  const [showTemplate, setShowTemplate] = useState(false);

  const handleGenerateEMR = () => {
    if (!selectedInjection) return;
    
    const emrText = generateEMRText(
      patient, 
      selectedInjection, 
      customTemplate || undefined
    );
    setGeneratedEMR(emrText);
  };

  const handleCopyToClipboard = async () => {
    if (generatedEMR) {
      await navigator.clipboard.writeText(generatedEMR);
      // TODO: 토스트 알림 추가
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
    }
  };

  if (injections.length === 0) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <FileText className="h-12 w-12 mx-auto text-gray-400" />
              <div>
                <h3 className="font-medium text-gray-900">주사 기록이 필요합니다</h3>
                <p className="text-sm text-gray-500 mt-1">
                  EMR을 생성하려면 먼저 주사 기록을 등록해주세요.
                </p>
              </div>
              <Button variant="outline" size="sm">
                주사 기록 추가
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 주사 기록 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            EMR 생성
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">주사 기록 선택</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded-md"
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
                  {injection.injection_date} - {injection.eye} ({injection.drug})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleGenerateEMR}
              disabled={!selectedInjection}
              className="flex-1"
            >
              <FileText className="h-4 w-4 mr-2" />
              EMR 생성
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowTemplate(!showTemplate)}
            >
              템플릿 편집
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 템플릿 편집 */}
      {showTemplate && (
        <Card>
          <CardHeader>
            <CardTitle>EMR 템플릿 편집</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder={DEFAULT_EMR_TEMPLATE}
              value={customTemplate}
              onChange={(e) => setCustomTemplate(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">
              {`{patientName}, {patientAge}, {drugKorean}, {diseaseKorean} 등의 변수를 사용할 수 있습니다.`}
            </p>
          </CardContent>
        </Card>
      )}

      {/* 생성된 EMR */}
      {generatedEMR && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>생성된 EMR</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyToClipboard}>
                  <Copy className="h-4 w-4 mr-1" />
                  복사
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-1" />
                  다운로드
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm font-mono">
                {generatedEMR}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}