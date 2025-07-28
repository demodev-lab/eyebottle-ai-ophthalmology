'use client';

import { useState, useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Tables } from '@/types/supabase';

interface EditPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Tables<'patients'>;
  onSave: (updates: Partial<Tables<'patients'>>) => Promise<void>;
}

export function EditPatientModal({ isOpen, onClose, patient, onSave }: EditPatientModalProps) {
  const [formData, setFormData] = useState({
    patient_name: patient.patient_name,
    birth_date: patient.birth_date,
    chart_number: patient.chart_number || '',
    gender: patient.gender as 'M' | 'F',
    phone: patient.phone || '',
    guardian_name: patient.guardian_name || '',
    guardian_phone: patient.guardian_phone || '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when patient prop changes
  useEffect(() => {
    setFormData({
      patient_name: patient.patient_name,
      birth_date: patient.birth_date,
      chart_number: patient.chart_number || '',
      gender: patient.gender as 'M' | 'F',
      phone: patient.phone || '',
      guardian_name: patient.guardian_name || '',
      guardian_phone: patient.guardian_phone || '',
    });
  }, [patient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.group('[EditPatientModal] Submitting form');
    console.log('Form data:', formData);
    console.log('Patient ID:', patient.id);
    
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
      // Only send changed fields
      const updates: Partial<Tables<'patients'>> = {};
      
      if (formData.patient_name.trim() !== patient.patient_name) {
        updates.patient_name = formData.patient_name.trim();
      }
      if (formData.birth_date !== patient.birth_date) {
        updates.birth_date = formData.birth_date;
      }
      if (formData.chart_number.trim() !== (patient.chart_number || '')) {
        updates.chart_number = formData.chart_number.trim() || null;
      }
      if (formData.gender !== patient.gender) {
        updates.gender = formData.gender;
      }
      if (formData.phone.trim() !== (patient.phone || '')) {
        updates.phone = formData.phone.trim() || null;
      }
      if (formData.guardian_name.trim() !== (patient.guardian_name || '')) {
        updates.guardian_name = formData.guardian_name.trim() || null;
      }
      if (formData.guardian_phone.trim() !== (patient.guardian_phone || '')) {
        updates.guardian_phone = formData.guardian_phone.trim() || null;
      }

      if (Object.keys(updates).length === 0) {
        console.log('No changes detected');
        onClose();
        console.groupEnd();
        return;
      }

      console.log('Updates to apply:', updates);
      await onSave(updates);
      
      console.log('Patient updated successfully');
      onClose();
    } catch (error) {
      console.error('Error updating patient:', error);
      setErrors({ submit: '환자 정보 수정 중 오류가 발생했습니다.' });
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
            <DialogTitle>환자 정보 수정</DialogTitle>
            <DialogDescription>
              환자의 정보를 수정해주세요.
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
              {loading ? '수정 중...' : '수정'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}