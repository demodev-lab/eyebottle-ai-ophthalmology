'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  User, Calendar, Eye, Syringe, Activity, FileText, 
  ChevronRight, ChevronLeft, Check, AlertCircle, ArrowRight
} from 'lucide-react';
import { EyeShotPatient, DrugType, DiseaseType } from '@/types/eyeshot-database';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface InjectionModalV2Props {
  patient: EyeShotPatient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface InjectionFormData {
  injection_date: string;
  eye: 'OD' | 'OS' | 'BOTH';
  drug: DrugType;
  disease: DiseaseType;
  visual_acuity?: number;
  cmt?: number;
  mnv_positive?: boolean;
  hba1c?: number;
  fluid_positive?: boolean;
  insurance_type: 'covered' | 'special' | 'uncovered';
  notes?: string;
}

const DRUG_OPTIONS = [
  { value: 'AV', label: '아바스틴', fullName: 'AVASTIN', color: 'bg-blue-100 text-blue-700' },
  { value: 'EY', label: '아일리아 2mg', fullName: 'EYLEA', color: 'bg-purple-100 text-purple-700' },
  { value: 'E8', label: '아일리아 8mg HD', fullName: 'EYLEA HD', color: 'bg-purple-100 text-purple-700' },
  { value: 'LT', label: '루센티스', fullName: 'LUCENTIS', color: 'bg-green-100 text-green-700' },
  { value: 'BS', label: '루센비에스', fullName: 'LUCENVIS', color: 'bg-teal-100 text-teal-700' },
  { value: 'BO', label: '비오뷰', fullName: 'BEOVU', color: 'bg-orange-100 text-orange-700' },
  { value: 'VB', label: '바비스모', fullName: 'VABYSMO', color: 'bg-pink-100 text-pink-700' },
  { value: 'OZ', label: '오저덱스', fullName: 'OZURDEX', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'TA', label: '트리암시놀론', fullName: 'TA', color: 'bg-gray-100 text-gray-700' }
];

const DISEASE_OPTIONS = [
  { value: 'AMD', label: '황반변성 (습성)', icon: '🔴' },
  { value: 'DME', label: '당뇨황반부종', icon: '🟡' },
  { value: 'BRVO', label: '망막분지정맥폐쇄', icon: '🟠' },
  { value: 'CRVO', label: '망막중심정맥폐쇄', icon: '🔵' },
  { value: 'mCNV', label: '근시성 맥락막신생혈관', icon: '🟣' },
  { value: 'UVEITIS', label: '포도막염', icon: '⚪' }
];

export function InjectionModalV2({ patient, open, onOpenChange, onSuccess }: InjectionModalV2Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<InjectionFormData>({
    injection_date: new Date().toISOString().split('T')[0],
    eye: 'OD',
    drug: 'EY' as DrugType,
    disease: 'AMD' as DiseaseType,
    insurance_type: 'covered'
  });

  const steps = [
    { number: 1, title: '기본 정보', icon: Calendar },
    { number: 2, title: '약물 및 질환', icon: Syringe },
    { number: 3, title: '검사 및 메모', icon: FileText }
  ];

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const userId = localStorage.getItem('eyeshot_current_user') || 'default-user';
      
      // Create injection record(s)
      if (formData.eye === 'BOTH') {
        // Create for both eyes
        const baseData = {
          patient_id: patient.id,
          user_id: userId,
          injection_date: formData.injection_date,
          drug_type: formData.drug,
          disease: formData.disease,
          visual_acuity: formData.visual_acuity,
          cmt: formData.cmt,
          mnv_positive: formData.mnv_positive,
          hba1c: formData.hba1c,
          fluid_positive: formData.fluid_positive,
          insurance_type: formData.insurance_type,
          insurance_valid: true,
          notes: formData.notes
        };
        
        injectionStorage.create({ ...baseData, injection_eye: 'OD' });
        injectionStorage.create({ ...baseData, injection_eye: 'OS' });
        toast.success(`양안 주사 기록이 저장되었습니다.`);
      } else {
        injectionStorage.create({
          patient_id: patient.id,
          user_id: userId,
          injection_date: formData.injection_date,
          injection_eye: formData.eye as 'OD' | 'OS',
          drug_type: formData.drug,
          disease: formData.disease,
          visual_acuity: formData.visual_acuity,
          cmt: formData.cmt,
          mnv_positive: formData.mnv_positive,
          hba1c: formData.hba1c,
          fluid_positive: formData.fluid_positive,
          insurance_type: formData.insurance_type,
          insurance_valid: true,
          notes: formData.notes
        });
        toast.success(`${formData.eye === 'OD' ? '우안' : '좌안'} 주사 기록이 저장되었습니다.`);
      }
      
      onSuccess?.();
      onOpenChange(false);
      
      // Reset form
      setCurrentStep(1);
      setFormData({
        injection_date: new Date().toISOString().split('T')[0],
        eye: 'OD',
        drug: 'EY' as DrugType,
        disease: 'AMD' as DiseaseType,
        insurance_type: 'covered'
      });
    } catch (error) {
      console.error('Failed to save injection:', error);
      toast.error('주사 기록 저장에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">새 주사 기록</DialogTitle>
        </DialogHeader>

        {/* Patient Info Card */}
        <Card className="bg-blue-50 border-blue-200 mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-blue-600" />
                <div>
                  <span className="font-medium">{patient.name}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    ({patient.gender === 'M' ? '남' : '여'}, {calculateAge(patient.birth_date)}세)
                  </span>
                </div>
              </div>
              <Badge variant="outline">차트: {patient.chart_number || '없음'}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            
            return (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors",
                    isActive ? "bg-blue-600 text-white" : 
                    isCompleted ? "bg-green-600 text-white" : 
                    "bg-gray-200 text-gray-500"
                  )}>
                    {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <span className={cn(
                    "text-sm font-medium",
                    isActive ? "text-blue-600" : "text-gray-500"
                  )}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={cn(
                    "flex-1 h-0.5 mx-2 mt-5",
                    currentStep > step.number ? "bg-green-600" : "bg-gray-200"
                  )} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Form Content */}
        <div className="min-h-[300px]">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="injection_date" className="text-base font-medium mb-2 block">
                  주사 날짜
                </Label>
                <Input
                  id="injection_date"
                  type="date"
                  value={formData.injection_date}
                  onChange={(e) => setFormData({...formData, injection_date: e.target.value})}
                  className="w-full"
                />
              </div>

              <div>
                <Label className="text-base font-medium mb-3 block">
                  주사 부위
                </Label>
                <RadioGroup 
                  value={formData.eye} 
                  onValueChange={(value) => setFormData({...formData, eye: value as 'OD' | 'OS' | 'BOTH'})}
                >
                  <div className="grid grid-cols-3 gap-4">
                    <Card className={cn(
                      "cursor-pointer transition-all",
                      formData.eye === 'OD' && "ring-2 ring-blue-600"
                    )}>
                      <CardContent className="p-4">
                        <RadioGroupItem value="OD" id="od" className="sr-only" />
                        <label htmlFor="od" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <Eye className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="font-medium">우안 (OD)</p>
                              <p className="text-sm text-gray-500">오른쪽 눈</p>
                            </div>
                          </div>
                        </label>
                      </CardContent>
                    </Card>

                    <Card className={cn(
                      "cursor-pointer transition-all",
                      formData.eye === 'OS' && "ring-2 ring-blue-600"
                    )}>
                      <CardContent className="p-4">
                        <RadioGroupItem value="OS" id="os" className="sr-only" />
                        <label htmlFor="os" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <Eye className="h-5 w-5 text-green-600" />
                            <div>
                              <p className="font-medium">좌안 (OS)</p>
                              <p className="text-sm text-gray-500">왼쪽 눈</p>
                            </div>
                          </div>
                        </label>
                      </CardContent>
                    </Card>

                    <Card className={cn(
                      "cursor-pointer transition-all",
                      formData.eye === 'BOTH' && "ring-2 ring-blue-600"
                    )}>
                      <CardContent className="p-4">
                        <RadioGroupItem value="BOTH" id="both" className="sr-only" />
                        <label htmlFor="both" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                              <Eye className="h-5 w-5 text-blue-600" />
                              <Eye className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium">양안</p>
                              <p className="text-sm text-gray-500">양쪽 눈</p>
                            </div>
                          </div>
                        </label>
                      </CardContent>
                    </Card>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label className="text-base font-medium mb-2 block">
                  보험 구분
                </Label>
                <Select 
                  value={formData.insurance_type} 
                  onValueChange={(value) => setFormData({...formData, insurance_type: value as 'covered' | 'special' | 'uncovered'})}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="covered">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-600" />
                        급여
                      </div>
                    </SelectItem>
                    <SelectItem value="special">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-600" />
                        특례
                      </div>
                    </SelectItem>
                    <SelectItem value="uncovered">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-600" />
                        비급여
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Drug & Disease */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-3 block">
                  약물 선택
                </Label>
                <div className="grid grid-cols-3 gap-3">
                  {DRUG_OPTIONS.map((drug) => (
                    <Card 
                      key={drug.value}
                      className={cn(
                        "cursor-pointer transition-all",
                        formData.drug === drug.value && "ring-2 ring-blue-600"
                      )}
                      onClick={() => setFormData({...formData, drug: drug.value as DrugType})}
                    >
                      <CardContent className="p-3">
                        <div className="text-sm font-medium">{drug.label}</div>
                        <div className="text-xs text-gray-500 mt-1">{drug.fullName}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-3 block">
                  질환 선택
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  {DISEASE_OPTIONS.map((disease) => (
                    <Card 
                      key={disease.value}
                      className={cn(
                        "cursor-pointer transition-all",
                        formData.disease === disease.value && "ring-2 ring-blue-600"
                      )}
                      onClick={() => setFormData({...formData, disease: disease.value as DiseaseType})}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{disease.icon}</span>
                          <span className="text-sm font-medium">{disease.label}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Tests & Notes */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="visual_acuity">시력 (선택)</Label>
                  <Input
                    id="visual_acuity"
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    placeholder="예: 0.8"
                    value={formData.visual_acuity || ''}
                    onChange={(e) => setFormData({...formData, visual_acuity: parseFloat(e.target.value) || undefined})}
                  />
                </div>

                <div>
                  <Label htmlFor="cmt">CMT (μm) (선택)</Label>
                  <Input
                    id="cmt"
                    type="number"
                    placeholder="예: 320"
                    value={formData.cmt || ''}
                    onChange={(e) => setFormData({...formData, cmt: parseInt(e.target.value) || undefined})}
                  />
                </div>

                {formData.disease === 'DME' && (
                  <div>
                    <Label htmlFor="hba1c">HbA1c (%) (선택)</Label>
                    <Input
                      id="hba1c"
                      type="number"
                      step="0.1"
                      placeholder="예: 7.2"
                      value={formData.hba1c || ''}
                      onChange={(e) => setFormData({...formData, hba1c: parseFloat(e.target.value) || undefined})}
                    />
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="notes">메모 (선택)</Label>
                <Textarea
                  id="notes"
                  placeholder="추가 메모나 특이사항을 입력하세요"
                  rows={4}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              {/* Summary Card */}
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-3">입력 정보 요약</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">날짜:</span>
                      <span>{new Date(formData.injection_date).toLocaleDateString('ko-KR')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">부위:</span>
                      <span>
                        {formData.eye === 'OD' ? '우안' : 
                         formData.eye === 'OS' ? '좌안' : '양안'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">약물:</span>
                      <span>{DRUG_OPTIONS.find(d => d.value === formData.drug)?.label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">질환:</span>
                      <span>{DISEASE_OPTIONS.find(d => d.value === formData.disease)?.label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">보험:</span>
                      <span>
                        {formData.insurance_type === 'covered' ? '급여' :
                         formData.insurance_type === 'special' ? '특례' : '비급여'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            이전
          </Button>

          {currentStep < 3 ? (
            <Button onClick={handleNext}>
              다음
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? '저장 중...' : '주사 기록 저장'}
              <Check className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}