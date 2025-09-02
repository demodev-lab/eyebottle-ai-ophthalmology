'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { InlineError } from '@/components/eyeshot/common';
import { EyeShotPatient } from '@/types/eyeshot-database';
import { Calendar, User, CreditCard, Shield } from 'lucide-react';

interface PatientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: EyeShotPatient | null;
  onSubmit: (data: Omit<EyeShotPatient, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  mode?: 'create' | 'edit';
}

interface FormData {
  name: string;
  gender: 'M' | 'F';
  birth_date: string;
  chart_number?: string;
  phone?: string;
  is_protected: boolean;
}

export function PatientForm({
  open,
  onOpenChange,
  patient,
  onSubmit,
  mode = 'create'
}: PatientFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm<FormData>({
    defaultValues: {
      name: patient?.name || '',
      gender: patient?.gender || 'M',
      birth_date: patient?.birth_date || '',
      chart_number: patient?.chart_number || '',
      phone: patient?.phone || '',
      is_protected: patient?.is_protected || false
    }
  });

  const watchGender = watch('gender');
  const watchIsProtected = watch('is_protected');

  const handleFormSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await onSubmit({
        ...data,
        user_id: '' // Will be filled by the storage function
      });
      reset();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '환자 정보 저장에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return '';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return `${age}세`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-emerald-600" />
            {mode === 'create' ? '새 환자 등록' : '환자 정보 수정'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* 환자명 */}
          <div className="space-y-2">
            <Label htmlFor="name" className="required">
              환자명
            </Label>
            <Input
              id="name"
              {...register('name', {
                required: '환자명을 입력해주세요.',
                minLength: {
                  value: 2,
                  message: '환자명은 2자 이상이어야 합니다.'
                }
              })}
              placeholder="홍길동"
              disabled={isLoading}
            />
            {errors.name && <InlineError message={errors.name.message!} />}
          </div>

          {/* 성별 */}
          <div className="space-y-2">
            <Label htmlFor="gender" className="required">
              성별
            </Label>
            <Select
              value={watchGender}
              onValueChange={(value: 'M' | 'F') => setValue('gender', value)}
              disabled={isLoading}
            >
              <SelectTrigger id="gender">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="M">남성</SelectItem>
                <SelectItem value="F">여성</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 생년월일 */}
          <div className="space-y-2">
            <Label htmlFor="birth_date" className="required">
              생년월일
            </Label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="birth_date"
                  type="date"
                  {...register('birth_date', {
                    required: '생년월일을 입력해주세요.'
                  })}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
              {watch('birth_date') && (
                <span className="text-sm text-slate-600 px-3 py-2 bg-slate-50 rounded-md">
                  {calculateAge(watch('birth_date'))}
                </span>
              )}
            </div>
            {errors.birth_date && <InlineError message={errors.birth_date.message!} />}
          </div>

          {/* 차트 번호 */}
          <div className="space-y-2">
            <Label htmlFor="chart_number">
              차트 번호
              <span className="ml-2 text-xs text-slate-500">(선택)</span>
            </Label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="chart_number"
                {...register('chart_number')}
                placeholder="병원 차트 번호"
                className="pl-10"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* 연락처 */}
          <div className="space-y-2">
            <Label htmlFor="phone">
              연락처
              <span className="ml-2 text-xs text-slate-500">(선택)</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              {...register('phone', {
                pattern: {
                  value: /^[0-9-]+$/,
                  message: '올바른 전화번호 형식이 아닙니다.'
                }
              })}
              placeholder="010-0000-0000"
              disabled={isLoading}
            />
            {errors.phone && <InlineError message={errors.phone.message!} />}
          </div>

          {/* 보호환자 여부 */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="is_protected" className="flex items-center gap-2 cursor-pointer">
                <Shield className="h-4 w-4 text-blue-600" />
                보호환자
              </Label>
              <p className="text-xs text-slate-600">
                의료급여 수급권자 등 본인부담금 감면 대상
              </p>
            </div>
            <Switch
              id="is_protected"
              checked={watchIsProtected}
              onCheckedChange={(checked) => setValue('is_protected', checked)}
              disabled={isLoading}
            />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isLoading ? '저장 중...' : mode === 'create' ? '등록' : '수정'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}