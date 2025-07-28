'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Tables } from '@/types/supabase';

interface NewPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (patient: Omit<Tables<'patients'>, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
}

export function NewPatientModal({ isOpen, onClose, onSave }: NewPatientModalProps) {
  const [formData, setFormData] = useState({
    patient_name: '',
    birth_date: '',
    chart_number: '',
    gender: 'M' as 'M' | 'F',
    phone: '',
    guardian_name: '',
    guardian_phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.group('[NewPatientModal] Submitting form');
    console.log('Form data:', formData);
    
    // 유효성 검사
    const newErrors: Record<string, string> = {};
    if (!formData.patient_name.trim()) {
      newErrors.patient_name = '이름은 필수입니다.';
    }
    if (!formData.birth_date) {
      newErrors.birth_date = '생년월일은 필수입니다.';
    }

    if (Object.keys(newErrors).length > 0) {
      console.log('Validation errors:', newErrors);
      setErrors(newErrors);
      console.groupEnd();
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await onSave({
        patient_name: formData.patient_name.trim(),
        birth_date: formData.birth_date,
        chart_number: formData.chart_number.trim() || null,
        gender: formData.gender,
        phone: formData.phone.trim() || null,
        guardian_name: formData.guardian_name.trim() || null,
        guardian_phone: formData.guardian_phone.trim() || null,
      });
      
      console.log('Patient created successfully');
      
      // Reset form
      setFormData({
        patient_name: '',
        birth_date: '',
        chart_number: '',
        gender: 'M',
        phone: '',
        guardian_name: '',
        guardian_phone: '',
      });
      
      onClose();
    } catch (error) {
      console.error('Error creating patient:', error);
      setErrors({ submit: '환자 등록 중 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>새 환자 등록</DialogTitle>
            <DialogDescription>
              환자의 기본 정보를 입력해주세요.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="patient_name" className="text-right">
                이름 *
              </Label>
              <div className="col-span-3">
                <Input
                  id="patient_name"
                  value={formData.patient_name}
                  onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                  className={errors.patient_name ? 'border-red-500' : ''}
                />
                {errors.patient_name && (
                  <p className="text-sm text-red-500 mt-1">{errors.patient_name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="birth_date" className="text-right">
                생년월일 *
              </Label>
              <div className="col-span-3">
                <Input
                  id="birth_date"
                  type="date"
                  value={formData.birth_date}
                  onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                  className={errors.birth_date ? 'border-red-500' : ''}
                />
                {errors.birth_date && (
                  <p className="text-sm text-red-500 mt-1">{errors.birth_date}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="gender" className="text-right">
                성별 *
              </Label>
              <div className="col-span-3">
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value as 'M' | 'F' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">남성</SelectItem>
                    <SelectItem value="F">여성</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="chart_number" className="text-right">
                차트번호
              </Label>
              <div className="col-span-3">
                <Input
                  id="chart_number"
                  value={formData.chart_number}
                  onChange={(e) => setFormData({ ...formData, chart_number: e.target.value })}
                  placeholder="선택사항"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">
                연락처
              </Label>
              <div className="col-span-3">
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="010-0000-0000"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="guardian_name" className="text-right">
                보호자
              </Label>
              <div className="col-span-3">
                <Input
                  id="guardian_name"
                  value={formData.guardian_name}
                  onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                  placeholder="미성년자인 경우"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="guardian_phone" className="text-right">
                보호자 연락처
              </Label>
              <div className="col-span-3">
                <Input
                  id="guardian_phone"
                  type="tel"
                  value={formData.guardian_phone}
                  onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                  placeholder="010-0000-0000"
                />
              </div>
            </div>

            {errors.submit && (
              <div className="col-span-4">
                <p className="text-sm text-red-500 text-center">{errors.submit}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              취소
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '등록 중...' : '등록'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}