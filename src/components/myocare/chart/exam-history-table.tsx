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
import type { MyopiaRecordWithData, EditingData } from '@/types/myopia';
import { calculateSE, calculateProgressionRateSupabase, getRiskText } from '@/lib/calculations';
import { RiskLevel } from '@/types/database';
import { calculateProgressionBetween } from '@/lib/myocare/progression-calculator';
import { getProgressionColorClass } from '@/lib/myocare/risk-assessment';

// 치료법별 색상 코딩 함수
const getTreatmentColorClass = (treatmentMethod: string) => {
  if (treatmentMethod.includes('atropine')) {
    if (treatmentMethod.includes('05') || treatmentMethod.includes('042')) {
      return 'from-blue-50 to-blue-100 text-blue-700 border-blue-200'; // 파랑
    } else if (treatmentMethod.includes('063')) {
      return 'from-yellow-50 to-yellow-100 text-yellow-700 border-yellow-200'; // 노랑
    } else if (treatmentMethod.includes('125')) {
      return 'from-red-50 to-red-100 text-red-700 border-red-200'; // 빨강
    }
  }
  return 'from-green-50 to-green-100 text-green-700 border-green-200'; // 초록 (기타 치료)
};

interface ExamHistoryTableProps {
  visits: MyopiaRecordWithData[];
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  onSave: (visitId: string, data: EditingData) => Promise<void>;
  onDelete: (visitId: string) => Promise<void>;
  onVisitsUpdate?: () => void;
}

export function ExamHistoryTable({ 
  visits, 
  thresholdSettings,
  onSave,
  onDelete,
  onVisitsUpdate
}: ExamHistoryTableProps) {
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<EditingData>({});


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
    <Card className="border-0 shadow-md print:shadow-none print:border print:break-inside-avoid">
      <CardHeader className="print:py-2 print:px-3">
        <CardTitle className="text-xl print:text-base">검사 이력</CardTitle>
      </CardHeader>
      <CardContent className="p-0 print:p-0">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto relative print:max-h-none print:overflow-visible">
          <table className="w-full print:text-[7px]">
            <thead className="sticky top-0 z-10 bg-white shadow-sm print:static">
              <tr className="border-b border-slate-200 bg-slate-100">
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:p-1 print:text-[10px]">#</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:p-1 print:text-[10px]">검사일</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">우안<br/>SPH/CYL</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">우안<br/>SE</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">좌안<br/>SPH/CYL</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">좌안<br/>SE</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">우안<br/>AL</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">좌안<br/>AL</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">SE 진행<br/>(D/yr)</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 print:p-1 print:text-[10px]">AL 진행<br/>(mm/yr)</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:p-1 print:text-[10px]">치료</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:p-1 print:text-[10px]">위험도</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:p-1 print:text-[10px]">안경</th>
                <th className="text-center p-2 font-semibold text-sm text-slate-700 whitespace-nowrap print:hidden">관리</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((visit, index) => {
                const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
                const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
                const treatment = visit.myopia_treatments[0];
                const odSE = calculateSE(odData?.sphere ?? 0, odData?.cylinder ?? 0);
                const osSE = calculateSE(osData?.sphere ?? 0, osData?.cylinder ?? 0);
                const isEditing = editingVisitId === visit.id;
                
                // 진행 속도 계산 (다음 검사와 비교)
                // visits는 최신순이므로, 현재 검사는 다음 검사(index+1)로부터의 진행률을 보여줌
                let progression: { 
                  se_od: number | undefined; 
                  se_os: number | undefined; 
                  al_od: number | undefined; 
                  al_os: number | undefined; 
                } = { 
                  se_od: undefined, 
                  se_os: undefined, 
                  al_od: undefined, 
                  al_os: undefined 
                };
                
                if (index < visits.length - 1) {
                  // 다음 검사(더 오래된, index+1)에서 현재 검사(index)로의 진행률 계산
                  const result = calculateProgressionBetween(visits[index + 1], visits[index]);
                  progression = {
                    se_od: result.se_od ?? undefined,
                    se_os: result.se_os ?? undefined,
                    al_od: result.al_od ?? undefined,
                    al_os: result.al_os ?? undefined
                  };
                }
                
                // 해당 방문 시점의 위험도 계산 (이전 방문과의 직접 비교)
                let visitRiskLevel: RiskLevel = RiskLevel.NORMAL;
                if (index < visits.length - 1) {
                  // 현재 방문과 바로 이전 방문만 사용
                  const currentVisit = visits[index];
                  const previousVisit = visits[index + 1]; // visits는 최신순이므로 index+1이 이전 방문

                  // 두 방문을 오래된 순서로 정렬하여 계산
                  const twoVisits = [previousVisit, currentVisit];

                  // thresholdSettings가 null이어도 기본값(0.60, 0.30)으로 계산
                  const progressionData = calculateProgressionRateSupabase(
                    twoVisits,
                    thresholdSettings || {} as Tables<'myopia_threshold_settings'>
                  );
                  visitRiskLevel = progressionData.riskLevel || RiskLevel.NORMAL;
                }
                
                return (
                  <tr key={visit.id} className="border-b border-slate-100 hover:bg-blue-50 transition-colors print:hover:bg-transparent">
                    <td className="p-3 text-sm text-slate-600 font-medium print:p-1 print:text-[10px]">{visits.length - index}</td>
                    <td className="p-3 font-medium text-sm print:p-1 print:text-[10px]">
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
                    <td className="p-3 text-center text-sm print:p-1 print:text-[10px]">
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
                            className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                            className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                    <td className="p-3 text-center text-sm font-bold text-blue-700 print:p-1 print:text-[10px]">
                      {odSE !== undefined ? odSE.toFixed(2) : '-'}
                    </td>
                    <td className="p-3 text-center text-sm print:p-1 print:text-[10px]">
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
                            className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                            className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                    <td className="p-3 text-center text-sm font-bold text-blue-700 print:p-1 print:text-[10px]">
                      {osSE !== undefined ? osSE.toFixed(2) : '-'}
                    </td>
                    <td className="p-3 text-center text-sm print:p-1 print:text-[10px]">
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
                          className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="0.00"
                        />
                      ) : (
                        <span className="font-bold text-blue-700 text-sm">
                          {odData?.axial_length !== undefined && odData.axial_length !== null ? odData.axial_length.toFixed(2) : '-'}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center text-sm print:p-1 print:text-[10px]">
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
                          className="w-16 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="0.00"
                        />
                      ) : (
                        <span className="font-bold text-blue-700 text-sm">
                          {osData?.axial_length !== undefined && osData.axial_length !== null ? osData.axial_length.toFixed(2) : '-'}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
                      {index === visits.length - 1 ? (
                        <span className="text-slate-400 text-sm">-</span>
                      ) : (
                        <div className="flex justify-center items-center gap-1">
                          {progression.se_od !== undefined && (
                            <span className={`font-bold text-sm ${getProgressionColorClass(progression.se_od, 'SE', thresholdSettings)}`}>
                              {progression.se_od.toFixed(2)}
                            </span>
                          )}
                          {progression.se_od !== undefined && progression.se_os !== undefined && (
                            <span className="text-slate-400 text-sm">/</span>
                          )}
                          {progression.se_os !== undefined && (
                            <span className={`font-bold text-sm ${getProgressionColorClass(progression.se_os, 'SE', thresholdSettings)}`}>
                              {progression.se_os.toFixed(2)}
                            </span>
                          )}
                          {!progression.se_od && !progression.se_os && (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
                      {index === visits.length - 1 ? (
                        <span className="text-slate-400 text-sm">-</span>
                      ) : (
                        <div className="flex justify-center items-center gap-1">
                          {progression.al_od !== undefined && (
                            <span className={`font-bold text-sm ${getProgressionColorClass(progression.al_od, 'AL', thresholdSettings)}`}>
                              {progression.al_od.toFixed(2)}
                            </span>
                          )}
                          {progression.al_od !== undefined && progression.al_os !== undefined && (
                            <span className="text-slate-400 text-sm">/</span>
                          )}
                          {progression.al_os !== undefined && (
                            <span className={`font-bold text-sm ${getProgressionColorClass(progression.al_os, 'AL', thresholdSettings)}`}>
                              {progression.al_os.toFixed(2)}
                            </span>
                          )}
                          {!progression.al_od && !progression.al_os && (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
                      {isEditing ? (
                        <Select
                          value={editingData.treatment_method || treatment?.treatment_method || ''}
                          onValueChange={(value) => setEditingData({ ...editingData, treatment_method: value as TreatmentMethod })}
                        >
                          <SelectTrigger className="w-32 text-sm h-8">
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
                        treatment?.treatment_method ? (
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-full font-semibold text-sm border bg-gradient-to-r print:px-1 print:py-0.5 print:text-[9px] print:whitespace-nowrap ${getTreatmentColorClass(treatment.treatment_method)}`}>
                            {treatment.treatment_method.includes('atropine') ? (
                              <>
                                {/* 화면용 표시 */}
                                <span className="print:hidden">
                                  아트로핀 {treatment.treatment_method.replace('atropine_', '').replace(/_/g, '.')}%
                                </span>
                                {/* 인쇄용 - 물방울 아이콘 + 농도 */}
                                <span className="hidden print:inline-flex print:items-center print:gap-0.5">
                                  <span className="print:text-[10px]">💧</span>
                                  <span className="print:text-[9px] print:font-bold">
                                    {treatment.treatment_method.replace('atropine_', '').replace(/_/g, '.')}
                                  </span>
                                </span>
                              </>
                            ) : (
                              TREATMENT_METHOD_LABELS[treatment.treatment_method as TreatmentMethod]
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-sm">-</span>
                        )
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
                      {index === visits.length - 1 ? (
                        <span className="text-slate-400 text-sm">-</span>
                      ) : (
                        <span className={`
                          inline-flex items-center px-2 py-1 rounded-full 
                          font-semibold text-xs border
                          print:px-1.5 print:py-0.5 print:text-[9px]
                          ${visitRiskLevel === RiskLevel.RED 
                            ? 'bg-red-100 text-red-700 border-red-200'
                            : visitRiskLevel === RiskLevel.YELLOW
                            ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                            : 'bg-green-100 text-green-700 border-green-200'}
                        `}>
                          {/* 화면용 표시 */}
                          <span className="print:hidden">
                            {getRiskText(visitRiskLevel)}
                          </span>
                          {/* 인쇄용 - 축약형 */}
                          <span className="hidden print:inline">
                            {visitRiskLevel === RiskLevel.RED ? '고' :
                             visitRiskLevel === RiskLevel.YELLOW ? '중' : '정'}
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
                      {isEditing ? (
                        <input
                          type="checkbox"
                          checked={editingData.new_prescription ?? treatment?.new_prescription ?? false}
                          onChange={(e) => setEditingData({ ...editingData, new_prescription: e.target.checked })}
                          className="h-5 w-5"
                        />
                      ) : (
                        treatment?.new_prescription ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 bg-emerald-100 text-emerald-700 rounded-full font-bold text-sm print:w-5 print:h-5 print:text-[10px]">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-400 text-sm">-</span>
                        )
                      )}
                    </td>
                    <td className="p-3 text-center print:p-1 print:text-[10px]">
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