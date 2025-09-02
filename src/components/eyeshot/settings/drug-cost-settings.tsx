'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DrugCostSettings, settingsStorage } from '@/lib/eyeshot/settings-storage';
import { DEFAULT_DRUG_COSTS } from '@/lib/eyeshot/constants';
import { DrugType } from '@/types/eyeshot-database';
import { toast } from 'sonner';

interface DrugCostSettingsProps {
  userId: string;
}

const DRUG_NAMES: Record<DrugType, string> = {
  [DrugType.AVASTIN]: '아바스틴 (Avastin)',
  [DrugType.EYLEA]: '아일리아 2mg (Eylea)',
  [DrugType.EYLEA_8]: '아일리아 8mg (Eylea HD)',
  [DrugType.LUCENTIS]: '루센티스 (Lucentis)',
  [DrugType.LUCENVIS]: '루센비에스 (Lucenvis)',
  [DrugType.BEOVU]: '비오뷰 (Beovu)',
  [DrugType.VABYSMO]: '바비스모 (Vabysmo)',
  [DrugType.OZURDEX]: '오저덱스 (Ozurdex)',
  [DrugType.TA]: '트리암시놀론 (TA)'
};

const COST_TYPE_LABELS = {
  covered: '급여',
  special: '특례', 
  uncovered: '비급여',
  protected: '보호환자'
};

export function DrugCostSettings({ userId }: DrugCostSettingsProps) {
  const [costs, setCosts] = useState<DrugCostSettings>(DEFAULT_DRUG_COSTS);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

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

  const handleSave = () => {
    try {
      settingsStorage.saveDrugCosts(userId, costs);
      setHasChanges(false);
      toast.success('약물 비용 설정이 저장되었습니다.');
    } catch (error) {
      toast.error('설정 저장에 실패했습니다.');
    }
  };

  const handleReset = () => {
    setCosts(DEFAULT_DRUG_COSTS);
    setHasChanges(true);
    toast.info('기본값으로 초기화되었습니다. 저장을 눌러주세요.');
  };

  if (isLoading) {
    return <div className="text-center py-8">설정을 불러오는 중...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">약물 비용 설정</h2>
          <p className="text-sm text-gray-600 mt-1">
            각 약물별 환자 부담금을 설정합니다. (단위: 원)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            기본값 복원
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!hasChanges}
            className={hasChanges ? 'bg-blue-600 hover:bg-blue-700' : ''}
          >
            설정 저장
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {Object.entries(DRUG_NAMES).map(([drugKey, drugName]) => {
          const drug = drugKey as DrugType;
          const drugCosts = costs[drug];

          return (
            <Card key={drug} className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <CardTitle className="text-base font-medium">
                  {drugName}
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(COST_TYPE_LABELS).map(([costType, label]) => {
                    const key = costType as keyof typeof drugCosts;
                    return (
                      <div key={costType}>
                        <Label htmlFor={drug + '-' + costType} className="text-sm font-medium">
                          {label}
                        </Label>
                        <Input
                          id={drug + '-' + costType}
                          type="number"
                          value={drugCosts[key]}
                          onChange={(e) => handleCostChange(drug, key, e.target.value)}
                          className="mt-1"
                          min="0"
                          step="100"
                        />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {hasChanges && (
        <div className="bg-amber-50/80 backdrop-blur-sm border border-amber-200 rounded-lg p-4 shadow-md">
          <p className="text-orange-800 text-sm">
            💡 변경사항이 있습니다. 저장 버튼을 눌러 설정을 적용해주세요.
          </p>
        </div>
      )}
    </div>
  );
}
