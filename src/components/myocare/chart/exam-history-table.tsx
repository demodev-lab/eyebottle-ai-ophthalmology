'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Save, X, Edit2, Trash2 } from 'lucide-react';
import { Tables } from '@/types/supabase';
import { TreatmentMethod, TREATMENT_METHOD_LABELS } from '@/types/database';
import { calculateSE, calculateAge } from '@/lib/calculations';
import { differenceInDays } from 'date-fns';
import { DATE_CONSTANTS } from '@/constants';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

interface EditingData {
  visit_date?: string;
  od_sphere?: string;
  od_cylinder?: string;
  od_axial_length?: string;
  os_sphere?: string;
  os_cylinder?: string;
  os_axial_length?: string;
  treatment_method?: TreatmentMethod;
  new_prescription?: boolean;
}

interface ExamHistoryTableProps {
  visits: MyopiaRecordWithData[];
  patient: Tables<'patients'>;
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  onSave: (visitId: string, data: EditingData) => Promise<void>;
  onDelete: (visitId: string) => Promise<void>;
  onVisitsUpdate?: () => void;
}

export function ExamHistoryTable({ 
  visits, 
  patient, 
  thresholdSettings,
  onSave,
  onDelete,
  onVisitsUpdate
}: ExamHistoryTableProps) {
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<EditingData>({});

  // 두 검사 간의 진행 속도 계산
  const calculateProgressionBetweenVisits = (prevVisit: MyopiaRecordWithData, currentVisit: MyopiaRecordWithData) => {
    const prevDate = new Date(prevVisit.exam_date);
    const currentDate = new Date(currentVisit.exam_date);
    const daysDiff = differenceInDays(currentDate, prevDate);
    
    if (daysDiff < DATE_CONSTANTS.MIN_EXAM_INTERVAL_DAYS) {
      return { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
    }
    
    const yearsDiff = daysDiff / DATE_CONSTANTS.DAYS_IN_YEAR;
    
    const prevOdData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const prevOsData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    const currentOdData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const currentOsData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    
    // SE 진행 속도 계산
    let se_od: number | undefined;
    let se_os: number | undefined;
    
    const prevOdSE = calculateSE(prevOdData?.sphere ?? 0, prevOdData?.cylinder ?? 0);
    const currentOdSE = calculateSE(currentOdData?.sphere ?? 0, currentOdData?.cylinder ?? 0);
    const prevOsSE = calculateSE(prevOsData?.sphere ?? 0, prevOsData?.cylinder ?? 0);
    const currentOsSE = calculateSE(currentOsData?.sphere ?? 0, currentOsData?.cylinder ?? 0);
    
    if (prevOdSE !== undefined && currentOdSE !== undefined) {
      se_od = (currentOdSE - prevOdSE) / yearsDiff;
    }
    
    if (prevOsSE !== undefined && currentOsSE !== undefined) {
      se_os = (currentOsSE - prevOsSE) / yearsDiff;
    }
    
    // AL 진행 속도 계산
    let al_od: number | undefined;
    let al_os: number | undefined;
    
    if (prevOdData?.axial_length !== undefined && prevOdData.axial_length !== null && 
        currentOdData?.axial_length !== undefined && currentOdData.axial_length !== null) {
      al_od = (currentOdData.axial_length - prevOdData.axial_length) / yearsDiff;
    }
    
    if (prevOsData?.axial_length !== undefined && prevOsData.axial_length !== null && 
        currentOsData?.axial_length !== undefined && currentOsData.axial_length !== null) {
      al_os = (currentOsData.axial_length - prevOsData.axial_length) / yearsDiff;
    }
    
    return { se_od, se_os, al_od, al_os };
  };

  const handleStartEdit = (visit: MyopiaRecordWithData) => {
    const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
    const treatment = visit.myopia_treatments[0];
    
    setEditingVisitId(visit.id);
    setEditingData({
      visit_date: visit.exam_date,
      od_sphere: odData?.sphere?.toString() || '',
      od_cylinder: odData?.cylinder?.toString() || '',
      od_axial_length: odData?.axial_length?.toString() || '',
      os_sphere: osData?.sphere?.toString() || '',
      os_cylinder: osData?.cylinder?.toString() || '',
      os_axial_length: osData?.axial_length?.toString() || '',
      treatment_method: treatment?.treatment_method as TreatmentMethod || undefined,
      new_prescription: treatment?.new_prescription || false,
    });
  };

  const handleSave = async (visitId: string) => {
    await onSave(visitId, editingData);
    setEditingVisitId(null);
    setEditingData({});
    onVisitsUpdate?.();
  };

  const handleCancel = () => {
    setEditingVisitId(null);
    setEditingData({});
  };

  const handleDelete = async (visitId: string) => {
    if (confirm('이 검사 기록을 삭제하시겠습니까?')) {
      await onDelete(visitId);
      onVisitsUpdate?.();
    }
  };

  return (
    <Card className="border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">검사 이력</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto relative">
          <table className="w-full">
            <thead className="sticky top-0 z-10 bg-white shadow-sm">
              <tr className="border-b border-slate-200 bg-slate-100">
                <th className="text-left p-3 font-bold text-sm text-slate-700 w-6">#</th>
                <th className="text-left p-3 font-bold text-sm text-slate-700 min-w-[90px]">검사일</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700" colSpan={2}>우안 (OD)</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700" colSpan={2}>좌안 (OS)</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 w-16">우안<br/>AL</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 w-16">좌안<br/>AL</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 min-w-[120px]">SE 진행<br/>(D/yr)</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 min-w-[120px]">AL 진행<br/>(mm/yr)</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 w-14">안경</th>
                <th className="text-left p-3 font-bold text-sm text-slate-700 min-w-[100px]">치료</th>
                <th className="text-center p-3 font-bold text-sm text-slate-700 w-16 print:hidden">관리</th>
              </tr>
              <tr className="border-b border-slate-200 bg-slate-100">
                <th className="p-1"></th>
                <th className="p-1"></th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">SPH/CYL</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">S.E.</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">SPH/CYL</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">S.E.</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">(mm)</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">(mm)</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">OD / OS</th>
                <th className="text-center p-1 text-xs text-slate-600 font-medium">OD / OS</th>
                <th className="p-1"></th>
                <th className="p-1"></th>
                <th className="p-1 print:hidden"></th>
              </tr>
            </thead>
            <tbody>
              {[...visits].reverse().map((visit, index) => {
                const actualIndex = visits.length - 1 - index;
                const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
                const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
                const treatment = visit.myopia_treatments[0];
                const odSE = calculateSE(odData?.sphere ?? 0, odData?.cylinder ?? 0);
                const osSE = calculateSE(osData?.sphere ?? 0, osData?.cylinder ?? 0);
                const age = calculateAge(patient.birth_date, visit.exam_date);
                const isEditing = editingVisitId === visit.id;
                
                // 진행 속도 계산 (이전 검사와 비교)
                let progression: { se_od: number | undefined; se_os: number | undefined; al_od: number | undefined; al_os: number | undefined } = { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
                if (actualIndex > 0) {
                  progression = calculateProgressionBetweenVisits(visits[actualIndex - 1], visits[actualIndex]);
                }
                
                return (
                  <tr key={visit.id} className="border-b border-slate-100 hover:bg-blue-50 transition-colors">
                    <td className="p-3 text-sm text-slate-600 font-medium">{visits.length - index}</td>
                    <td className="p-3 font-medium text-sm">
                      {isEditing ? (
                        <Input
                          type="date"
                          value={editingData.visit_date || visit.exam_date}
                          onChange={(e) => setEditingData({ ...editingData, visit_date: e.target.value })}
                          className="w-32"
                        />
                      ) : (
                        visit.exam_date
                      )}
                    </td>
                    <td className="p-3 text-center text-sm">
                      {isEditing ? (
                        <div className="flex gap-1">
                          <Input
                            type="text"
                            value={editingData.od_sphere || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '' || value === '-' || /^-?\d*\.?\d*$/.test(value)) {
                                setEditingData({ 
                                  ...editingData, 
                                  od_sphere: value
                                });
                              }
                            }}
                            className="w-12 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                          <span>/</span>
                          <Input
                            type="text"
                            value={editingData.od_cylinder || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '' || value === '-' || /^-?\d*\.?\d*$/.test(value)) {
                                setEditingData({ 
                                  ...editingData, 
                                  od_cylinder: value
                                });
                              }
                            }}
                            className="w-12 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                        </div>
                      ) : (
                        odData?.sphere !== undefined && odData.sphere !== null ? (
                          <span>
                            {odData.sphere.toFixed(2)}/
                            {odData.cylinder !== undefined && odData.cylinder !== null ? odData.cylinder.toFixed(2) : '0.00'}
                          </span>
                        ) : '-'
                      )}
                    </td>
                    <td className="p-3 text-center text-sm font-bold text-blue-700">
                      {odSE !== undefined ? odSE.toFixed(2) : '-'}
                    </td>
                    <td className="p-3 text-center text-sm">
                      {isEditing ? (
                        <div className="flex gap-1">
                          <Input
                            type="text"
                            value={editingData.os_sphere || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '' || value === '-' || /^-?\d*\.?\d*$/.test(value)) {
                                setEditingData({ 
                                  ...editingData, 
                                  os_sphere: value
                                });
                              }
                            }}
                            className="w-12 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                          <span>/</span>
                          <Input
                            type="text"
                            value={editingData.os_cylinder || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '' || value === '-' || /^-?\d*\.?\d*$/.test(value)) {
                                setEditingData({ 
                                  ...editingData, 
                                  os_cylinder: value
                                });
                              }
                            }}
                            className="w-12 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                        </div>
                      ) : (
                        osData?.sphere !== undefined && osData.sphere !== null ? (
                          <span>
                            {osData.sphere.toFixed(2)}/
                            {osData.cylinder !== undefined && osData.cylinder !== null ? osData.cylinder.toFixed(2) : '0.00'}
                          </span>
                        ) : '-'
                      )}
                    </td>
                    <td className="p-3 text-center text-sm font-bold text-blue-700">
                      {osSE !== undefined ? osSE.toFixed(2) : '-'}
                    </td>
                    <td className="p-3 text-center text-sm">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={editingData.od_axial_length || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              setEditingData({ 
                                ...editingData, 
                                od_axial_length: value
                              });
                            }
                          }}
                          className="w-14 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="0.00"
                        />
                      ) : (
                        <span className="font-bold text-blue-700 text-sm">
                          {odData?.axial_length !== undefined && odData.axial_length !== null ? odData.axial_length.toFixed(2) : '-'}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center text-sm">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={editingData.os_axial_length || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              setEditingData({ 
                                ...editingData, 
                                os_axial_length: value
                              });
                            }
                          }}
                          className="w-14 text-xs text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="0.00"
                        />
                      ) : (
                        <span className="font-bold text-blue-700 text-sm">
                          {osData?.axial_length !== undefined && osData.axial_length !== null ? osData.axial_length.toFixed(2) : '-'}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {actualIndex === 0 ? (
                        <span className="text-slate-400 text-sm">-</span>
                      ) : (
                        <div className="flex justify-center items-center gap-1">
                          {progression.se_od !== undefined && (
                            <span className={`font-bold text-sm ${
                              Math.abs(progression.se_od) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'text-red-700' :
                              Math.abs(progression.se_od) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'text-amber-600' : 
                              'text-emerald-600'
                            }`}>
                              {progression.se_od.toFixed(2)}
                            </span>
                          )}
                          {progression.se_od !== undefined && progression.se_os !== undefined && (
                            <span className="text-slate-400 text-sm">/</span>
                          )}
                          {progression.se_os !== undefined && (
                            <span className={`font-bold text-sm ${
                              Math.abs(progression.se_os) >= (thresholdSettings?.se_red_threshold || 1.50) ? 'text-red-700' :
                              Math.abs(progression.se_os) >= (thresholdSettings?.se_yellow_threshold || 0.75) ? 'text-amber-600' : 
                              'text-emerald-600'
                            }`}>
                              {progression.se_os.toFixed(2)}
                            </span>
                          )}
                          {!progression.se_od && !progression.se_os && (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {actualIndex === 0 ? (
                        <span className="text-slate-400 text-sm">-</span>
                      ) : (
                        <div className="flex justify-center items-center gap-1">
                          {progression.al_od !== undefined && (
                            <span className={`font-bold text-sm ${
                              progression.al_od >= (thresholdSettings?.al_red_threshold || 0.60) ? 'text-red-700' :
                              progression.al_od >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'text-amber-600' : 
                              'text-emerald-600'
                            }`}>
                              {progression.al_od.toFixed(2)}
                            </span>
                          )}
                          {progression.al_od !== undefined && progression.al_os !== undefined && (
                            <span className="text-slate-400 text-sm">/</span>
                          )}
                          {progression.al_os !== undefined && (
                            <span className={`font-bold text-sm ${
                              progression.al_os >= (thresholdSettings?.al_red_threshold || 0.60) ? 'text-red-700' :
                              progression.al_os >= (thresholdSettings?.al_yellow_threshold || 0.30) ? 'text-amber-600' : 
                              'text-emerald-600'
                            }`}>
                              {progression.al_os.toFixed(2)}
                            </span>
                          )}
                          {!progression.al_od && !progression.al_os && (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {isEditing ? (
                        <input
                          type="checkbox"
                          checked={editingData.new_prescription ?? treatment?.new_prescription ?? false}
                          onChange={(e) => setEditingData({ ...editingData, new_prescription: e.target.checked })}
                          className="h-5 w-5"
                        />
                      ) : (
                        treatment?.new_prescription ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 bg-emerald-100 text-emerald-700 rounded-full font-bold text-sm">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-400 text-sm">-</span>
                        )
                      )}
                    </td>
                    <td className="p-3">
                      {isEditing ? (
                        <Select
                          value={editingData.treatment_method || treatment?.treatment_method || ''}
                          onValueChange={(value) => setEditingData({ ...editingData, treatment_method: value as TreatmentMethod })}
                        >
                          <SelectTrigger className="w-28 text-xs h-7">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(TREATMENT_METHOD_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        treatment?.treatment_method && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 font-semibold text-xs border border-blue-200">
                            {TREATMENT_METHOD_LABELS[treatment.treatment_method as TreatmentMethod]}
                          </span>
                        )
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {isEditing ? (
                        <div className="flex justify-center gap-1 print:hidden">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-green-600 hover:bg-green-50"
                            onClick={() => handleSave(visit.id)}
                          >
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-slate-600 hover:bg-slate-100"
                            onClick={handleCancel}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex justify-center gap-1 print:hidden">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-blue-600 hover:bg-blue-50"
                            onClick={() => handleStartEdit(visit)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(visit.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}