'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, Download, Copy, Mail, Printer, 
  User, Building, Phone, AtSign, Save, X 
} from 'lucide-react';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { 
  generateReferralLetter, 
  generateSimpleReferralLetter,
  saveReferralTemplate,
  getReferralTemplates,
  ReferralLetterData
} from '@/lib/eyeshot/referral-templates';
import { toast } from 'sonner';

interface ReferralLetterModalProps {
  patient: EyeShotPatient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReferralLetterModal({ patient, open, onOpenChange }: ReferralLetterModalProps) {
  const [activeTab, setActiveTab] = useState<'quick' | 'detailed'>('quick');
  const [quickReason, setQuickReason] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Detailed form state
  const [detailedForm, setDetailedForm] = useState<Partial<ReferralLetterData>>({
    referringDoctor: {
      name: '',
      hospital: '',
      department: '안과',
      phone: '',
      email: ''
    },
    targetHospital: '',
    targetDoctor: '',
    reason: '',
    clinicalFindings: '',
    treatmentHistory: '',
    currentMedications: '',
    additionalNotes: '',
    date: new Date().toLocaleDateString('ko-KR')
  });
  
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const commonReasons = [
    '정밀 검사 의뢰',
    '수술적 치료 고려',
    '2차 소견 요청',
    '전문 치료 의뢰',
    '지속적 관리 필요',
    '타과 협진 요청'
  ];

  const handleQuickGenerate = () => {
    if (!quickReason) {
      toast.error('의뢰 사유를 입력해주세요.');
      return;
    }
    
    const letter = generateSimpleReferralLetter(
      patient,
      quickReason,
      doctorName || '담당의',
      hospitalName || '안과'
    );
    
    setGeneratedLetter(letter);
    setShowPreview(true);
  };

  const handleDetailedGenerate = () => {
    if (!detailedForm.reason || !detailedForm.clinicalFindings) {
      toast.error('필수 항목을 모두 입력해주세요.');
      return;
    }
    
    const letterData: ReferralLetterData = {
      patient,
      referringDoctor: detailedForm.referringDoctor as any,
      targetHospital: detailedForm.targetHospital,
      targetDoctor: detailedForm.targetDoctor,
      reason: detailedForm.reason || '',
      clinicalFindings: detailedForm.clinicalFindings || '',
      treatmentHistory: detailedForm.treatmentHistory || '',
      currentMedications: detailedForm.currentMedications,
      additionalNotes: detailedForm.additionalNotes,
      date: detailedForm.date || new Date().toLocaleDateString('ko-KR')
    };
    
    const letter = generateReferralLetter(letterData);
    setGeneratedLetter(letter);
    setShowPreview(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedLetter);
      toast.success('의뢰서가 클립보드에 복사되었습니다.');
    } catch (error) {
      toast.error('복사에 실패했습니다.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedLetter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `의뢰서_${patient.name}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('의뢰서가 다운로드되었습니다.');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>의뢰서 - ${patient.name}</title>
            <style>
              body { font-family: 'Malgun Gothic', sans-serif; padding: 20px; }
              pre { white-space: pre-wrap; font-family: inherit; }
            </style>
          </head>
          <body>
            <pre>${generatedLetter}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleSaveTemplate = () => {
    const templateName = prompt('템플릿 이름을 입력하세요:');
    if (templateName) {
      saveReferralTemplate(templateName, detailedForm);
      toast.success('템플릿이 저장되었습니다.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            진료 의뢰서 작성
          </DialogTitle>
        </DialogHeader>

        {!showPreview ? (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'quick' | 'detailed')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="quick">간편 작성</TabsTrigger>
              <TabsTrigger value="detailed">상세 작성</TabsTrigger>
            </TabsList>

            {/* Quick Form */}
            <TabsContent value="quick" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">환자 정보</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">이름:</span> {patient.name}
                    </div>
                    <div>
                      <span className="text-gray-600">성별:</span> {patient.gender === 'M' ? '남성' : '여성'}
                    </div>
                    <div>
                      <span className="text-gray-600">생년월일:</span> {patient.birth_date}
                    </div>
                    <div>
                      <span className="text-gray-600">차트번호:</span> {patient.chart_number || '없음'}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <div>
                  <Label>의뢰 사유 *</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {commonReasons.map((reason) => (
                      <Button
                        key={reason}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setQuickReason(reason)}
                        className={quickReason === reason ? 'bg-blue-50 border-blue-500' : ''}
                      >
                        {reason}
                      </Button>
                    ))}
                  </div>
                  <Textarea
                    value={quickReason}
                    onChange={(e) => setQuickReason(e.target.value)}
                    placeholder="의뢰 사유를 입력하세요"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>발신 의사명 (선택)</Label>
                    <Input
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="담당의"
                    />
                  </div>
                  <div>
                    <Label>발신 병원명 (선택)</Label>
                    <Input
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      placeholder="안과"
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleQuickGenerate}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  의뢰서 생성
                </Button>
              </div>
            </TabsContent>

            {/* Detailed Form */}
            <TabsContent value="detailed" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">발신 정보</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>의사명 *</Label>
                    <Input
                      value={detailedForm.referringDoctor?.name}
                      onChange={(e) => setDetailedForm({
                        ...detailedForm,
                        referringDoctor: { ...detailedForm.referringDoctor!, name: e.target.value }
                      })}
                    />
                  </div>
                  <div>
                    <Label>병원명 *</Label>
                    <Input
                      value={detailedForm.referringDoctor?.hospital}
                      onChange={(e) => setDetailedForm({
                        ...detailedForm,
                        referringDoctor: { ...detailedForm.referringDoctor!, hospital: e.target.value }
                      })}
                    />
                  </div>
                  <div>
                    <Label>진료과</Label>
                    <Input
                      value={detailedForm.referringDoctor?.department}
                      onChange={(e) => setDetailedForm({
                        ...detailedForm,
                        referringDoctor: { ...detailedForm.referringDoctor!, department: e.target.value }
                      })}
                    />
                  </div>
                  <div>
                    <Label>연락처</Label>
                    <Input
                      value={detailedForm.referringDoctor?.phone}
                      onChange={(e) => setDetailedForm({
                        ...detailedForm,
                        referringDoctor: { ...detailedForm.referringDoctor!, phone: e.target.value }
                      })}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">수신 정보</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>수신 병원</Label>
                    <Input
                      value={detailedForm.targetHospital}
                      onChange={(e) => setDetailedForm({ ...detailedForm, targetHospital: e.target.value })}
                      placeholder="수신 병원명"
                    />
                  </div>
                  <div>
                    <Label>수신 의사</Label>
                    <Input
                      value={detailedForm.targetDoctor}
                      onChange={(e) => setDetailedForm({ ...detailedForm, targetDoctor: e.target.value })}
                      placeholder="수신 의사명"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <div>
                  <Label>의뢰 사유 *</Label>
                  <Textarea
                    value={detailedForm.reason}
                    onChange={(e) => setDetailedForm({ ...detailedForm, reason: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label>임상 소견 *</Label>
                  <Textarea
                    value={detailedForm.clinicalFindings}
                    onChange={(e) => setDetailedForm({ ...detailedForm, clinicalFindings: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label>치료 경과</Label>
                  <Textarea
                    value={detailedForm.treatmentHistory}
                    onChange={(e) => setDetailedForm({ ...detailedForm, treatmentHistory: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label>현재 복용 약물</Label>
                  <Textarea
                    value={detailedForm.currentMedications}
                    onChange={(e) => setDetailedForm({ ...detailedForm, currentMedications: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleDetailedGenerate}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  의뢰서 생성
                </Button>
                <Button 
                  onClick={handleSaveTemplate}
                  variant="outline"
                >
                  <Save className="h-4 w-4 mr-2" />
                  템플릿 저장
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          // Preview
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">의뢰서 미리보기</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview(false)}
              >
                <X className="h-4 w-4 mr-2" />
                돌아가기
              </Button>
            </div>
            
            <Card>
              <CardContent className="p-4">
                <Textarea
                  ref={textareaRef}
                  value={generatedLetter}
                  onChange={(e) => setGeneratedLetter(e.target.value)}
                  className="font-mono text-sm min-h-[400px]"
                  rows={20}
                />
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleCopy} variant="outline">
                <Copy className="h-4 w-4 mr-2" />
                복사
              </Button>
              <Button onClick={handleDownload} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                다운로드
              </Button>
              <Button onClick={handlePrint} variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                인쇄
              </Button>
              <Button 
                onClick={() => {
                  onOpenChange(false);
                  setShowPreview(false);
                }}
                className="ml-auto bg-blue-600 hover:bg-blue-700"
              >
                완료
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}