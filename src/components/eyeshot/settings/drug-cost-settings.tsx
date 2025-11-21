'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { DrugCostSettings } from '@/lib/eyeshot/settings-storage';
import { settingsStorage } from '@/lib/eyeshot/settings-storage';
import { DEFAULT_DRUG_COSTS } from '@/lib/eyeshot/constants';
import { DrugType } from '@/types/eyeshot-database';
import { toast } from 'sonner';
import { Save, RotateCcw, Syringe, DollarSign, ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

interface DrugCostSettingsProps {
  userId: string;
}

const DRUG_INFO: Record<DrugType, { name: string; company: string; shortName: string }> = {
  [DrugType.AVASTIN]: { name: '아바스틴', company: 'Avastin', shortName: 'AVS' },
  [DrugType.EYLEA]: { name: '아일리아 2mg', company: 'Eylea', shortName: 'EYL' },
  [DrugType.EYLEA_8]: { name: '아일리아 8mg', company: 'Eylea HD', shortName: 'EYL8' },
  [DrugType.LUCENTIS]: { name: '루센티스', company: 'Lucentis', shortName: 'LUC' },
  [DrugType.LUCENVIS]: { name: '루센비에스', company: 'Lucenvis', shortName: 'LCV' },
  [DrugType.BEOVU]: { name: '비오뷰', company: 'Beovu', shortName: 'BEO' },
  [DrugType.VABYSMO]: { name: '바비스모', company: 'Vabysmo', shortName: 'VAB' },
  [DrugType.OZURDEX]: { name: '오저덱스', company: 'Ozurdex', shortName: 'OZU' },
  [DrugType.TA]: { name: '트리암시놀론', company: 'TA', shortName: 'TA' }
};

export function DrugCostSettings({ userId }: DrugCostSettingsProps) {
  const [costs, setCosts] = useState<DrugCostSettings>(DEFAULT_DRUG_COSTS);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState<DrugType>(DrugType.AVASTIN);

  useEffect(() => {
    if (userId) {
      const savedCosts = settingsStorage.getDrugCosts(userId);
      setCosts(savedCosts);
      setIsLoading(false);
    }
  }, [userId]);

  const handleCostChange = (
    drug: DrugType,
    costType: keyof DrugCostSettings[DrugType],
    value: string
  ) => {
    const numValue = parseInt(value) || 0;
    setCosts(prev => ({
      ...prev,
      [drug]: {
        ...prev[drug],
        [costType]: numValue
      }
    }));
    setHasChanges(true);
  };

  const handleToggleAvailability = (
    drug: DrugType,
    costType: keyof DrugCostSettings[DrugType]
  ) => {
    setCosts(prev => ({
      ...prev,
      [drug]: {
        ...prev[drug],
        [costType]: prev[drug][costType] === null ? 0 : null
      }
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      settingsStorage.saveDrugCosts(userId, costs);
      setHasChanges(false);
      toast.success('약물 비용 설정이 저장되었습니다.');
    } catch (error) {
      toast.error('설정 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setCosts(DEFAULT_DRUG_COSTS);
    setHasChanges(true);
    toast.success('기본값으로 초기화되었습니다.');
  };

  const formatNumber = (num: number): string => {
    return num.toLocaleString('ko-KR');
  };

  if (isLoading) {
    return <div className="text-center py-8">설정을 불러오는 중...</div>;
  }

  return (
    <div className="space-y-5">
      {/* 헤더와 액션 버튼 */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">약물 비용 설정</h2>
          <p className="text-base text-slate-600 mt-1">
            각 약물별 환자 부담금을 설정합니다. 보험 유형에 따라 다르게 적용됩니다.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleReset}
            className="border-slate-200 hover:bg-slate-50 text-slate-700 h-10 px-4 text-sm font-medium"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            초기화
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={saving || !hasChanges}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md h-10 px-4 text-sm font-medium disabled:opacity-50"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? '저장 중...' : '저장'}
          </Button>
        </div>
      </div>

      {/* 모바일용 드롭다운 선택기 - lg 미만에서만 표시 */}
      <div className="lg:hidden">
        <div className="relative">
          <button
            className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-lg flex items-center justify-between hover:border-blue-500 transition-colors"
            onClick={() => {
              const dropdown = document.getElementById('drug-dropdown');
              dropdown?.classList.toggle('hidden');
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">{DRUG_INFO[selectedDrug].shortName}</span>
              </div>
              <div className="text-left">
                <div className="font-semibold text-slate-900">{DRUG_INFO[selectedDrug].name}</div>
                <div className="text-xs text-slate-500">{DRUG_INFO[selectedDrug].company}</div>
              </div>
            </div>
            <ChevronDown className="h-5 w-5 text-slate-400" />
          </button>
          
          <div id="drug-dropdown" className="hidden absolute top-full left-0 right-0 mt-2 bg-white border-2 border-slate-200 rounded-lg shadow-xl z-10 max-h-96 overflow-y-auto">
            {Object.entries(DRUG_INFO).map(([drugKey, info]) => {
              const drug = drugKey as DrugType;
              const isSelected = selectedDrug === drug;
              
              return (
                <button
                  key={drug}
                  onClick={() => {
                    setSelectedDrug(drug);
                    document.getElementById('drug-dropdown')?.classList.add('hidden');
                  }}
                  className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 ${
                    isSelected 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {info.shortName}
                  </div>
                  <div className="flex-1">
                    <div className={`font-medium ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                      {info.name}
                    </div>
                    <div className={`text-xs mt-0.5 ${isSelected ? 'text-blue-600' : 'text-slate-500'}`}>
                      {info.company}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 사이드바와 메인 컨텐츠 */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* 사이드바 - 약물 리스트 (데스크톱만) */}
        <div className="hidden lg:block w-full lg:w-64 shrink-0">
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-0">
              <div className="p-3 border-b">
                <h3 className="text-sm font-semibold text-slate-700">약물 선택</h3>
              </div>
              <div className="py-1">
                {Object.entries(DRUG_INFO).map(([drugKey, info]) => {
                  const drug = drugKey as DrugType;
                  const isSelected = selectedDrug === drug;
                  
                  return (
                    <button
                      key={drug}
                      onClick={() => setSelectedDrug(drug)}
                      className={`w-full px-3 py-2 text-left transition-all ${
                        isSelected 
                          ? 'bg-blue-600 text-white' 
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                            {info.name}
                          </div>
                          <div className={`text-xs ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                            {info.company}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 메인 컨텐츠 - 선택된 약물 설정 */}
        <div className="flex-1">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50/50 to-indigo-50/50">
            <CardHeader className="pb-3 pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow">
                  <Syringe className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg font-bold text-slate-800">
                    {DRUG_INFO[selectedDrug].name}
                  </CardTitle>
                  <p className="text-sm text-slate-600">{DRUG_INFO[selectedDrug].company}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* 급여 섹션 */}
                <div className="bg-green-50/60 p-3 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`${selectedDrug}-covered-check`}
                        checked={costs[selectedDrug].covered !== null}
                        onCheckedChange={() => handleToggleAvailability(selectedDrug, 'covered')}
                        className="border-green-600 data-[state=checked]:bg-green-600"
                      />
                      <Label htmlFor={`${selectedDrug}-covered-check`} className="text-base font-semibold text-slate-700 flex items-center cursor-pointer">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        급여
                      </Label>
                    </div>
                    <span className="text-sm text-slate-500">
                      {costs[selectedDrug].covered === null ? '불가' : '환자 부담금'}
                    </span>
                  </div>
                  {costs[selectedDrug].covered !== null ? (
                    <div className="relative">
                      <Input
                        id={`${selectedDrug}-covered`}
                        type="number"
                        value={costs[selectedDrug].covered || 0}
                        onChange={(e) => handleCostChange(selectedDrug, 'covered', e.target.value)}
                        className="w-full h-20 text-3xl font-bold text-center border-2 border-green-300 focus:border-green-500 focus:ring-green-500 bg-white pr-12"
                        style={{ fontSize: '2rem' }}
                        min="0"
                        step="1000"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-slate-500">원</span>
                    </div>
                  ) : (
                    <div className="h-20 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-gray-200">
                      <span className="text-2xl font-bold text-gray-400">적용 불가</span>
                    </div>
                  )}
                </div>

                {/* 특례 섹션 */}
                <div className="bg-blue-50/60 p-3 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`${selectedDrug}-special-check`}
                        checked={costs[selectedDrug].special !== null}
                        onCheckedChange={() => handleToggleAvailability(selectedDrug, 'special')}
                        className="border-blue-600 data-[state=checked]:bg-blue-600"
                      />
                      <Label htmlFor={`${selectedDrug}-special-check`} className="text-base font-semibold text-slate-700 flex items-center cursor-pointer">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                        특례
                      </Label>
                    </div>
                    <span className="text-sm text-slate-500">
                      {costs[selectedDrug].special === null ? '불가' : '환자 부담금'}
                    </span>
                  </div>
                  {costs[selectedDrug].special !== null ? (
                    <div className="relative">
                      <Input
                        id={`${selectedDrug}-special`}
                        type="number"
                        value={costs[selectedDrug].special || 0}
                        onChange={(e) => handleCostChange(selectedDrug, 'special', e.target.value)}
                        className="w-full h-20 text-3xl font-bold text-center border-2 border-blue-300 focus:border-blue-500 focus:ring-blue-500 bg-white pr-12"
                        style={{ fontSize: '2rem' }}
                        min="0"
                        step="1000"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-slate-500">원</span>
                    </div>
                  ) : (
                    <div className="h-20 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-gray-200">
                      <span className="text-2xl font-bold text-gray-400">적용 불가</span>
                    </div>
                  )}
                </div>

                {/* 비급여 섹션 */}
                <div className="bg-red-50/60 p-3 rounded-lg border border-red-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`${selectedDrug}-uncovered-check`}
                        checked={costs[selectedDrug].uncovered !== null}
                        onCheckedChange={() => handleToggleAvailability(selectedDrug, 'uncovered')}
                        className="border-red-600 data-[state=checked]:bg-red-600"
                      />
                      <Label htmlFor={`${selectedDrug}-uncovered-check`} className="text-base font-semibold text-slate-700 flex items-center cursor-pointer">
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                        비급여
                      </Label>
                    </div>
                    <span className="text-sm text-slate-500">
                      {costs[selectedDrug].uncovered === null ? '불가' : '전액 본인 부담'}
                    </span>
                  </div>
                  {costs[selectedDrug].uncovered !== null ? (
                    <div className="relative">
                      <Input
                        id={`${selectedDrug}-uncovered`}
                        type="number"
                        value={costs[selectedDrug].uncovered || 0}
                        onChange={(e) => handleCostChange(selectedDrug, 'uncovered', e.target.value)}
                        className="w-full h-20 text-3xl font-bold text-center border-2 border-red-300 focus:border-red-500 focus:ring-red-500 bg-white pr-12"
                        style={{ fontSize: '2rem' }}
                        min="0"
                        step="10000"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-slate-500">원</span>
                    </div>
                  ) : (
                    <div className="h-20 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-gray-200">
                      <span className="text-2xl font-bold text-gray-400">적용 불가</span>
                    </div>
                  )}
                </div>

                {/* 보호환자 섹션 */}
                <div className="bg-purple-50/60 p-3 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`${selectedDrug}-protected-check`}
                        checked={costs[selectedDrug].protected !== null}
                        onCheckedChange={() => handleToggleAvailability(selectedDrug, 'protected')}
                        className="border-purple-600 data-[state=checked]:bg-purple-600"
                      />
                      <Label htmlFor={`${selectedDrug}-protected-check`} className="text-base font-semibold text-slate-700 flex items-center cursor-pointer">
                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                        보호환자
                      </Label>
                    </div>
                    <span className="text-sm text-slate-500">
                      {costs[selectedDrug].protected === null ? '불가' : '환자 부담금'}
                    </span>
                  </div>
                  {costs[selectedDrug].protected !== null ? (
                    <div className="relative">
                      <Input
                        id={`${selectedDrug}-protected`}
                        type="number"
                        value={costs[selectedDrug].protected || 0}
                        onChange={(e) => handleCostChange(selectedDrug, 'protected', e.target.value)}
                        className="w-full h-20 text-3xl font-bold text-center border-2 border-purple-300 focus:border-purple-500 focus:ring-purple-500 bg-white pr-12"
                        style={{ fontSize: '2rem' }}
                        min="0"
                        step="100"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-slate-500">원</span>
                    </div>
                  ) : (
                    <div className="h-20 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-gray-200">
                      <span className="text-2xl font-bold text-gray-400">적용 불가</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 변경사항 알림 */}
      {hasChanges && (
        <div className="bg-amber-50 p-4 rounded-xl border-2 border-amber-200">
          <p className="text-sm text-amber-800 font-semibold">
            ⚠️ 변경사항이 있습니다. 저장 버튼을 눌러 설정을 적용해주세요.
          </p>
        </div>
      )}
    </div>
  );
}