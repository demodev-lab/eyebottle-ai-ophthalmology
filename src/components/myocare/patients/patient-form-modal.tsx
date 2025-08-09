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
import { User, Phone, Hash, Users, UserCheck, Edit2 } from 'lucide-react';
import type { Tables } from '@/types/supabase';

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  patient?: Tables<'patients'> | null;
  onSave: (data: any) => Promise<void>;
}

export function PatientFormModal({ 
  isOpen, 
  onClose, 
  mode, 
  patient, 
  onSave 
}: PatientFormModalProps) {
  const initialFormData = {
    patient_name: '',
    birth_date: '',
    chart_number: '',
    gender: 'M' as 'M' | 'F',
    phone: '',
    guardian_name: '',
    guardian_phone: '',
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when patient prop changes (for edit mode)
  useEffect(() => {
    if (mode === 'edit' && patient) {
      setFormData({
        patient_name: patient.patient_name || '',
        birth_date: patient.birth_date || '',
        chart_number: patient.chart_number || '',
        gender: (patient.gender as 'M' | 'F') || 'M',
        phone: patient.phone || '',
        guardian_name: patient.guardian_name || '',
        guardian_phone: patient.guardian_phone || '',
      });
    } else {
      setFormData(initialFormData);
    }
  }, [patient, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.group(`[PatientFormModal] Submitting form - ${mode}`);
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
      if (mode === 'create') {
        // 새 환자 등록
        await onSave({
          patient_name: formData.patient_name.trim(),
          birth_date: formData.birth_date,
          chart_number: formData.chart_number.trim() || null,
          gender: formData.gender,
          phone: formData.phone.trim() || null,
          guardian_name: formData.guardian_name.trim() || null,
          guardian_phone: formData.guardian_phone.trim() || null,
        });
      } else {
        // 환자 정보 수정 - 변경된 필드만 전송
        const updates: Partial<Tables<'patients'>> = {};
        
        if (formData.patient_name.trim() !== patient?.patient_name) {
          updates.patient_name = formData.patient_name.trim();
        }
        if (formData.birth_date !== patient?.birth_date) {
          updates.birth_date = formData.birth_date;
        }
        if (formData.chart_number.trim() !== (patient?.chart_number || '')) {
          updates.chart_number = formData.chart_number.trim() || null;
        }
        if (formData.gender !== patient?.gender) {
          updates.gender = formData.gender;
        }
        if (formData.phone.trim() !== (patient?.phone || '')) {
          updates.phone = formData.phone.trim() || null;
        }
        if (formData.guardian_name.trim() !== (patient?.guardian_name || '')) {
          updates.guardian_name = formData.guardian_name.trim() || null;
        }
        if (formData.guardian_phone.trim() !== (patient?.guardian_phone || '')) {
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
      }
      
      console.log('Operation successful');
      
      // Reset form only for create mode
      if (mode === 'create') {
        setFormData(initialFormData);
      }
      
      onClose();
    } catch (error) {
      console.error('Error:', error);
      setErrors({ submit: mode === 'create' ? '환자 등록 중 오류가 발생했습니다.' : '환자 정보 수정 중 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 -m-6 p-6 mb-6 rounded-t-lg">
            <DialogTitle className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                {mode === 'create' ? (
                  <UserCheck className="h-5 w-5 text-white" />
                ) : (
                  <Edit2 className="h-5 w-5 text-white" />
                )}
              </div>
              {mode === 'create' ? '새 환자 등록' : '환자 정보 수정'}
            </DialogTitle>
            <DialogDescription className="text-slate-600 mt-1">
              {mode === 'create' ? '환자의 기본 정보를 입력해주세요.' : '환자의 정보를 수정해주세요.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            {/* 기본 정보 섹션 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User className="h-4 w-4" />
                기본 정보
              </h3>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="patient_name" className="text-sm font-medium text-slate-700 mb-1.5 block">
                    이름 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="patient_name"
                    value={formData.patient_name}
                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    className={`${errors.patient_name ? 'border-red-500' : 'border-slate-200'} focus:border-blue-500`}
                    placeholder="홍길동"
                  />
                  {errors.patient_name && (
                    <p className="text-sm text-red-500 mt-1">{errors.patient_name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="birth_date" className="text-sm font-medium text-slate-700 mb-1.5 block">
                      생년월일 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="birth_date"
                      type="date"
                      value={formData.birth_date}
                      onChange={(e) => {
                        const value = e.target.value;
                        // 연도가 4자리를 넘지 않도록 제한
                        if (value) {
                          const year = value.split('-')[0];
                          if (year.length > 4) {
                            return;
                          }
                        }
                        setFormData({ ...formData, birth_date: value });
                      }}
                      max="9999-12-31"
                      min="1900-01-01"
                      className={`${errors.birth_date ? 'border-red-500' : 'border-slate-200'} focus:border-blue-500`}
                    />
                    {errors.birth_date && (
                      <p className="text-sm text-red-500 mt-1">{errors.birth_date}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="gender" className="text-sm font-medium text-slate-700 mb-1.5 block">
                      성별 <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => setFormData({ ...formData, gender: value as 'M' | 'F' })}
                    >
                      <SelectTrigger className="border-slate-200 focus:border-blue-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M">남성</SelectItem>
                        <SelectItem value="F">여성</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="chart_number" className="text-sm font-medium text-slate-700 mb-1.5 block">
                      차트번호
                    </Label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                      <Input
                        id="chart_number"
                        value={formData.chart_number}
                        onChange={(e) => setFormData({ ...formData, chart_number: e.target.value })}
                        className="pl-9 border-slate-200 focus:border-blue-500"
                        placeholder="선택사항"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-slate-700 mb-1.5 block">
                      연락처
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="pl-9 border-slate-200 focus:border-blue-500"
                        placeholder="010-0000-0000"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 보호자 정보 섹션 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Users className="h-4 w-4" />
                보호자 정보 <span className="text-xs text-slate-500 font-normal">(미성년자의 경우)</span>
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="guardian_name" className="text-sm font-medium text-slate-700 mb-1.5 block">
                    보호자 이름
                  </Label>
                  <Input
                    id="guardian_name"
                    value={formData.guardian_name}
                    onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                    className="border-slate-200 focus:border-blue-500"
                    placeholder="보호자명"
                  />
                </div>

                <div>
                  <Label htmlFor="guardian_phone" className="text-sm font-medium text-slate-700 mb-1.5 block">
                    보호자 연락처
                  </Label>
                  <Input
                    id="guardian_phone"
                    type="tel"
                    value={formData.guardian_phone}
                    onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                    className="border-slate-200 focus:border-blue-500"
                    placeholder="010-0000-0000"
                  />
                </div>
              </div>
            </div>

            {errors.submit && (
              <p className="text-sm text-red-500 text-center bg-red-50 p-2 rounded">{errors.submit}</p>
            )}
          </div>
          
          <DialogFooter className="mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="border-slate-300 hover:bg-slate-50"
            >
              취소
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              {loading ? (mode === 'create' ? '등록 중...' : '수정 중...') : (mode === 'create' ? '환자 등록' : '정보 수정')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}