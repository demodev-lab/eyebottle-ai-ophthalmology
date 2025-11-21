'use client';

import { useState, useEffect } from 'react';
import { 
  Calendar,
  Clock,
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

interface InjectionSchedulerProps {
  patient?: EyeShotPatient;
  onScheduleUpdate?: (schedule: ScheduledInjection[]) => void;
}

interface ScheduledInjection {
  id: string;
  patientId: string;
  patientName: string;
  scheduledDate: string;
  eye: 'OS' | 'OD' | 'both';
  drug: string;
  disease: string;
  estimatedDose: number;
  status: 'scheduled' | 'overdue' | 'completed' | 'cancelled';
  notes?: string;
  reminder?: boolean;
  reminderDays?: number;
}

const INTERVAL_PRESETS = [
  { label: '4주 (28일)', days: 28 },
  { label: '6주 (42일)', days: 42 },
  { label: '8주 (56일)', days: 56 },
  { label: '12주 (84일)', days: 84 },
  { label: '16주 (112일)', days: 112 }
];

const DRUG_INTERVALS: Record<string, number> = {
  AVASTIN: 28,
  EYLEA: 56,
  LUCENTIS: 28,
  BEOVU: 56,
  VABYSMO: 112,
  OZURDEX: 112
};

export function InjectionScheduler({ 
  patient,
  onScheduleUpdate 
}: InjectionSchedulerProps) {
  const [scheduledInjections, setScheduledInjections] = useState<ScheduledInjection[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduledInjection | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<EyeShotPatient | null>(patient || null);
  const [allPatients, setAllPatients] = useState<EyeShotPatient[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    patientId: patient?.id || '',
    scheduledDate: '',
    eye: 'both' as 'OS' | 'OD' | 'both',
    drug: '',
    disease: '',
    notes: '',
    reminder: true,
    reminderDays: 3,
    intervalDays: 28
  });

  useEffect(() => {
    loadData();
  }, [patient]);

  const loadData = () => {
    setLoading(true);
    try {
      // Load all patients if not specific patient
      if (!patient) {
        const patients = patientStorage.getAll();
        setAllPatients(patients);
      }

      // Load and calculate scheduled injections
      const schedules = calculateScheduledInjections(patient);
      setScheduledInjections(schedules);
      onScheduleUpdate?.(schedules);
    } catch (error) {
      console.error('Error loading scheduler data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateScheduledInjections = (specificPatient?: EyeShotPatient): ScheduledInjection[] => {
    const schedules: ScheduledInjection[] = [];
    const patients = specificPatient ? [specificPatient] : patientStorage.getAll();
    const today = new Date();

    patients.forEach(patient => {
      // Get last injections for each eye
      const injections = injectionStorage.getByPatient(patient.id);
      
      const lastLeftInjection = injections
        .filter(inj => inj.injection_eye === 'OS')
        .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime())[0];

      const lastRightInjection = injections
        .filter(inj => inj.injection_eye === 'OD')
        .sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime())[0];

      // Calculate next injection for left eye
      if (lastLeftInjection) {
        const nextDate = calculateNextDate(lastLeftInjection);
        const status = getScheduleStatus(nextDate);
        
        schedules.push({
          id: `${patient.id}-left-next`,
          patientId: patient.id,
          patientName: patient.name,
          scheduledDate: nextDate.toISOString(),
          eye: 'OS',
          drug: lastLeftInjection.drug_type,
          disease: lastLeftInjection.disease,
          estimatedDose: lastLeftInjection.dose_number + 1,
          status,
          reminder: true,
          reminderDays: 3
        });
      }

      // Calculate next injection for right eye
      if (lastRightInjection) {
        const nextDate = calculateNextDate(lastRightInjection);
        const status = getScheduleStatus(nextDate);
        
        schedules.push({
          id: `${patient.id}-right-next`,
          patientId: patient.id,
          patientName: patient.name,
          scheduledDate: nextDate.toISOString(),
          eye: 'OD',
          drug: lastRightInjection.drug_type,
          disease: lastRightInjection.disease,
          estimatedDose: lastRightInjection.dose_number + 1,
          status,
          reminder: true,
          reminderDays: 3
        });
      }
    });

    // Sort by scheduled date
    schedules.sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );

    return schedules;
  };

  const calculateNextDate = (lastInjection: EyeShotInjection): Date => {
    const lastDate = new Date(lastInjection.injection_date);
    const intervalDays = DRUG_INTERVALS[lastInjection.drug_type] || 42; // Default 6 weeks
    
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + intervalDays);
    
    return nextDate;
  };

  const getScheduleStatus = (scheduledDate: Date): ScheduledInjection['status'] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    scheduledDate.setHours(0, 0, 0, 0);

    if (scheduledDate < today) {
      return 'overdue';
    } else if (scheduledDate.getTime() === today.getTime()) {
      return 'scheduled';
    } else {
      return 'scheduled';
    }
  };

  const handleAddSchedule = () => {
    if (!formData.patientId || !formData.scheduledDate) return;

    const patient = allPatients.find(p => p.id === formData.patientId) || selectedPatient;
    if (!patient) return;

    const newSchedule: ScheduledInjection = {
      id: `manual-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      scheduledDate: formData.scheduledDate,
      eye: formData.eye,
      drug: formData.drug,
      disease: formData.disease,
      estimatedDose: 1,
      status: getScheduleStatus(new Date(formData.scheduledDate)),
      notes: formData.notes,
      reminder: formData.reminder,
      reminderDays: formData.reminderDays
    };

    const updated = [...scheduledInjections, newSchedule].sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
    
    setScheduledInjections(updated);
    onScheduleUpdate?.(updated);
    setShowAddForm(false);
    resetForm();
  };

  const handleDeleteSchedule = (id: string) => {
    const updated = scheduledInjections.filter(s => s.id !== id);
    setScheduledInjections(updated);
    onScheduleUpdate?.(updated);
  };

  const handleCompleteSchedule = (schedule: ScheduledInjection) => {
    // Create actual injection record
    const injection: Omit<EyeShotInjection, 'id' | 'dose_number' | 'interval_weeks' | 'created_at'> = {
      patient_id: schedule.patientId,
      injection_date: schedule.scheduledDate,
      injection_eye: schedule.eye as 'OS' | 'OD',
      drug_type: schedule.drug as any,
      disease: schedule.disease as any,
      insurance_type: 'covered',
      notes: schedule.notes
    };

    injectionStorage.create(injection);

    // Update schedule status
    const updated = scheduledInjections.map(s => 
      s.id === schedule.id ? { ...s, status: 'completed' as const } : s
    );
    
    setScheduledInjections(updated);
    onScheduleUpdate?.(updated);
    
    // Recalculate schedules
    loadData();
  };

  const resetForm = () => {
    setFormData({
      patientId: patient?.id || '',
      scheduledDate: '',
      eye: 'both',
      drug: '',
      disease: '',
      notes: '',
      reminder: true,
      reminderDays: 3,
      intervalDays: 28
    });
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });
  };

  const getDaysUntil = (date: string): number => {
    const scheduled = new Date(date);
    const today = new Date();
    const diffTime = scheduled.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (status: ScheduledInjection['status']): string => {
    switch (status) {
      case 'overdue': return 'text-red-600 bg-red-50';
      case 'scheduled': return 'text-blue-600 bg-blue-50';
      case 'completed': return 'text-green-600 bg-green-50';
      case 'cancelled': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>주사 일정 관리</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>주사 일정 관리</CardTitle>
            <CardDescription>
              예정된 주사 일정 및 알림 설정
            </CardDescription>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="h-4 w-4 mr-2" />
            일정 추가
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {showAddForm && (
          <div className="mb-6 p-4 border rounded-lg bg-gray-50">
            <h4 className="font-semibold mb-4">새 일정 추가</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {!patient && (
                <div>
                  <Label>환자 선택</Label>
                  <Select
                    value={formData.patientId}
                    onValueChange={(value) => setFormData({ ...formData, patientId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="환자를 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {allPatients.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.chart_number})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label>예정일</Label>
                <Input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                />
              </div>

              <div>
                <Label>눈</Label>
                <Select
                  value={formData.eye}
                  onValueChange={(value) => setFormData({ ...formData, eye: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="both">양안</SelectItem>
                    <SelectItem value="OS">좌안</SelectItem>
                    <SelectItem value="OD">우안</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>약물</Label>
                <Select
                  value={formData.drug}
                  onValueChange={(value) => setFormData({ ...formData, drug: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="약물 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AVASTIN">AVASTIN</SelectItem>
                    <SelectItem value="EYLEA">EYLEA</SelectItem>
                    <SelectItem value="LUCENTIS">LUCENTIS</SelectItem>
                    <SelectItem value="BEOVU">BEOVU</SelectItem>
                    <SelectItem value="VABYSMO">VABYSMO</SelectItem>
                    <SelectItem value="OZURDEX">OZURDEX</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Label>메모</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="일정 관련 메모"
                  rows={2}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="reminder"
                  checked={formData.reminder}
                  onCheckedChange={(checked) => setFormData({ ...formData, reminder: checked })}
                />
                <Label htmlFor="reminder">알림 설정</Label>
              </div>

              {formData.reminder && (
                <div>
                  <Label>알림 시기</Label>
                  <Select
                    value={formData.reminderDays.toString()}
                    onValueChange={(value) => setFormData({ ...formData, reminderDays: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1일 전</SelectItem>
                      <SelectItem value="3">3일 전</SelectItem>
                      <SelectItem value="7">1주일 전</SelectItem>
                      <SelectItem value="14">2주일 전</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => {
                setShowAddForm(false);
                resetForm();
              }}>
                취소
              </Button>
              <Button onClick={handleAddSchedule}>
                일정 추가
              </Button>
            </div>
          </div>
        )}

        {/* Scheduled injections list */}
        <div className="space-y-3">
          {scheduledInjections.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>예정된 주사 일정이 없습니다</p>
              <p className="text-sm mt-1">
                최근 주사 기록을 기반으로 자동 계산되거나 수동으로 추가할 수 있습니다
              </p>
            </div>
          ) : (
            scheduledInjections.map((schedule) => {
              const daysUntil = getDaysUntil(schedule.scheduledDate);
              const isOverdue = schedule.status === 'overdue';
              const isToday = daysUntil === 0;

              return (
                <div
                  key={schedule.id}
                  className={`p-4 rounded-lg border ${
                    isOverdue ? 'border-red-200 bg-red-50' : 
                    isToday ? 'border-blue-200 bg-blue-50' : 
                    'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold">{schedule.patientName}</h4>
                        <Badge className={getStatusColor(schedule.status)}>
                          {schedule.status === 'overdue' ? '지연' :
                           schedule.status === 'scheduled' ? '예정' :
                           schedule.status === 'completed' ? '완료' : '취소'}
                        </Badge>
                        {schedule.eye !== 'both' && (
                          <div className="flex items-center gap-1">
                            <Eye className={`h-4 w-4 ${
                              schedule.eye === 'OS' ? 'text-blue-600' : 'text-green-600'
                            }`} />
                            <span className="text-sm">
                              {schedule.eye === 'OS' ? '좌안' : '우안'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(schedule.scheduledDate)}
                        </div>
                        {schedule.status === 'scheduled' && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {isToday ? '오늘' : 
                             isOverdue ? `${Math.abs(daysUntil)}일 지연` :
                             `${daysUntil}일 후`}
                          </div>
                        )}
                        {schedule.drug && (
                          <Badge variant="outline">
                            {schedule.drug}
                          </Badge>
                        )}
                        {schedule.estimatedDose > 0 && (
                          <span>{schedule.estimatedDose}회차 예정</span>
                        )}
                      </div>

                      {schedule.notes && (
                        <p className="text-sm text-gray-500 mt-2">{schedule.notes}</p>
                      )}

                      {schedule.reminder && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                          <Bell className="h-3 w-3" />
                          {schedule.reminderDays}일 전 알림 설정됨
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {schedule.status === 'scheduled' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCompleteSchedule(schedule)}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            완료
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteSchedule(schedule.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick interval buttons */}
        {patient && scheduledInjections.length > 0 && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium mb-3">빠른 일정 추가</h4>
            <div className="flex flex-wrap gap-2">
              {INTERVAL_PRESETS.map((preset) => {
                const lastInjection = injectionStorage.getLastInjection(patient.id);
                if (!lastInjection) return null;

                const nextDate = new Date(lastInjection.injection_date);
                nextDate.setDate(nextDate.getDate() + preset.days);

                return (
                  <Button
                    key={preset.label}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        patientId: patient.id,
                        scheduledDate: nextDate.toISOString().split('T')[0],
                        intervalDays: preset.days
                      });
                      setShowAddForm(true);
                    }}
                  >
                    {preset.label} 후
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}