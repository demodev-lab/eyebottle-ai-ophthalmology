'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { EyeShotPatient, DrugType, DiseaseType } from '@/types/eyeshot-database';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Calendar, 
  Eye, 
  Syringe, 
  Activity,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';
import { getCurrentUser } from '@/lib/eyeshot/storage';

interface InjectionFormProps {
  patient: EyeShotPatient;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit?: () => void;
}

interface InjectionFormData {
  injection_date: string;
  eye: 'OD' | 'OS';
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

// 약물 목록과 한글 이름
const DRUG_OPTIONS = [
  { value: 'AV', label: '아바스틴 (AVASTIN)' },
  { value: 'EY', label: '아일리아 2mg (EYLEA)' },
  { value: 'E8', label: '아일리아 8mg (EYLEA HD)' },
  { value: 'LT', label: '루센티스 (LUCENTIS)' },
  { value: 'BS', label: '루센비에스 (LUCENVIS)' },
  { value: 'BO', label: '비오뷰 (BEOVU)' },
  { value: 'VB', label: '바비스모 (VABYSMO)' },
  { value: 'OZ', label: '오저덱스 (OZURDEX)' },
  { value: 'TA', label: '트리암시놀론 (TA)' }
];

// 질환 목록과 한글 이름
const DISEASE_OPTIONS = [
  { value: 'AMD', label: '황반변성 (습성)' },
  { value: 'DME', label: '당뇨황반부종' },
  { value: 'BRVO', label: '망막분지정맥폐쇄' },
  { value: 'CRVO', label: '망막중심정맥폐쇄' },
  { value: 'mCNV', label: '근시성 맥락막신생혈관' },
  { value: 'UVEITIS', label: '포도막염' }
];

export function InjectionForm({ patient, open, onOpenChange, onSubmit }: InjectionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<InjectionFormData>({
    defaultValues: {
      injection_date: new Date().toISOString().split('T')[0],
      eye: 'OD',
      insurance_type: 'covered'
    }
  });

  const selectedDrug = watch('drug');
  const selectedDisease = watch('disease');
  const selectedEye = watch('eye');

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

  const onFormSubmit = async (data: InjectionFormData) => {
    if (!data.drug || !data.disease) {
      toast.error('약물과 질환을 선택해주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        throw new Error('사용자 정보를 찾을 수 없습니다.');
      }

      // 주사 기록 생성
      const injectionData = {
        patient_id: patient.id,
        user_id: currentUser,
        injection_date: data.injection_date,
        injection_eye: data.eye,  // 필드명을 타입 정의와 일치시킴
        drug_type: data.drug,      // 필드명을 타입 정의와 일치시킴
        disease: data.disease,
        visual_acuity: data.visual_acuity,
        cmt: data.cmt,
        mnv_positive: data.mnv_positive,
        hba1c: data.hba1c,
        fluid_positive: data.fluid_positive,
        insurance_type: data.insurance_type,
        insurance_valid: true, // TODO: 실제 보험 검증 로직
        notes: data.notes
      };

      const newInjection = injectionStorage.create(injectionData);
      
      toast.success(`${patient.name} 환자의 주사 기록이 저장되었습니다.`);
      
      // 폼 초기화
      reset();
      
      // 콜백 실행
      onSubmit?.();
      onOpenChange?.(false);
      
    } catch (error) {
      console.error('주사 기록 저장 실패:', error);
      toast.error('주사 기록 저장에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => onOpenChange?.(false)} />
        
        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit(onFormSubmit)}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <Syringe className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      새 주사 기록 추가
                    </h3>
                    <p className="text-sm text-gray-500">
                      {patient.name} ({patient.gender === 'M' ? '남성' : '여성'}, {calculateAge(patient.birth_date)}세)
                    </p>
                  </div>
                </div>
                
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{patient.name}</span>
                          <Badge variant="outline">
                            차트번호: {patient.chart_number || '없음'}
                          </Badge>
                          {patient.is_protected && (
                            <Badge variant="secondary">보호환자</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          생년월일: {new Date(patient.birth_date).toLocaleDateString('ko-KR')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                {/* 기본 정보 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 주사 날짜 */}
                  <div>
                    <Label htmlFor="injection_date" className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      주사 날짜 *
                    </Label>
                    <Input
                      id="injection_date"
                      type="date"
                      {...register('injection_date', { required: '주사 날짜를 입력해주세요' })}
                    />
                    {errors.injection_date && (
                      <p className="text-red-500 text-sm mt-1">{errors.injection_date.message}</p>
                    )}
                  </div>

                  {/* 눈 선택 */}
                  <div>
                    <Label className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      주사 부위 *
                    </Label>
                    <Select 
                      value={selectedEye} 
                      onValueChange={(value: 'OD' | 'OS') => setValue('eye', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="눈을 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OD">우안 (OD)</SelectItem>
                        <SelectItem value="OS">좌안 (OS)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 약물 선택 */}
                  <div>
                    <Label className="flex items-center gap-2">
                      <Syringe className="h-4 w-4" />
                      약물 *
                    </Label>
                    <Select 
                      value={selectedDrug} 
                      onValueChange={(value: DrugType) => setValue('drug', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="약물을 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        {DRUG_OPTIONS.map(drug => (
                          <SelectItem key={drug.value} value={drug.value}>
                            {drug.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.drug && (
                      <p className="text-red-500 text-sm mt-1">약물을 선택해주세요</p>
                    )}
                  </div>

                  {/* 질환 선택 */}
                  <div>
                    <Label className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      질환 *
                    </Label>
                    <Select 
                      value={selectedDisease} 
                      onValueChange={(value: DiseaseType) => setValue('disease', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="질환을 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        {DISEASE_OPTIONS.map(disease => (
                          <SelectItem key={disease.value} value={disease.value}>
                            {disease.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.disease && (
                      <p className="text-red-500 text-sm mt-1">질환을 선택해주세요</p>
                    )}
                  </div>
                </div>

                {/* 보험 구분 */}
                <div>
                  <Label>보험 구분</Label>
                  <Select 
                    value={watch('insurance_type')} 
                    onValueChange={(value: 'covered' | 'special' | 'uncovered') => setValue('insurance_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="covered">급여</SelectItem>
                      <SelectItem value="special">특례</SelectItem>
                      <SelectItem value="uncovered">비급여</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* 고급 옵션 토글 */}
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="w-full"
                  >
                    {showAdvanced ? '기본 정보만 보기' : '검사 데이터 입력 (선택사항)'}
                  </Button>
                </div>

                {/* 검사 데이터 (고급 옵션) */}
                {showAdvanced && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900">검사 데이터</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="visual_acuity">시력</Label>
                        <Input
                          id="visual_acuity"
                          type="number"
                          step="0.1"
                          min="0"
                          max="2"
                          placeholder="예: 0.8"
                          {...register('visual_acuity', { valueAsNumber: true })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="cmt">중심황반두께 (CMT)</Label>
                        <Input
                          id="cmt"
                          type="number"
                          min="0"
                          placeholder="μm 단위 (예: 320)"
                          {...register('cmt', { valueAsNumber: true })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="hba1c">당화혈색소 (HbA1c)</Label>
                        <Input
                          id="hba1c"
                          type="number"
                          step="0.1"
                          min="0"
                          max="20"
                          placeholder="% 단위 (예: 7.2)"
                          {...register('hba1c', { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 메모 */}
                <div>
                  <Label htmlFor="notes" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    메모 (선택사항)
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="추가적인 메모나 특이사항을 입력하세요"
                    rows={3}
                    {...register('notes')}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:ml-3 sm:w-auto"
              >
                {isSubmitting ? '저장 중...' : '주사 기록 저장'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange?.(false)}
                className="mt-3 w-full sm:mt-0 sm:w-auto"
              >
                취소
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
