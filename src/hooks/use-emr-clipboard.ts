/**
 * EMR 클립보드 복사 관련 훅
 */

import { useState } from 'react';
import { toast } from 'sonner';
import { MYOCARE_CHART_CONSTANTS } from '@/constants';
import { TREATMENT_METHOD_LABELS, TreatmentMethod } from '@/types/database';
import { calculateSE } from '@/lib/calculations';
import type { Tables } from '@/types/supabase';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

interface UseEMRClipboardProps {
  patient: Tables<'patients'> | null;
  visits: MyopiaRecordWithData[];
  thresholdSettings: Tables<'myopia_threshold_settings'> | null;
  emrSettings: Tables<'emr_template_settings'> | null;
  progression: any;
}

export function useEMRClipboard({
  patient,
  visits,
  thresholdSettings: _thresholdSettings,
  emrSettings,
  progression,
}: UseEMRClipboardProps) {
  const [copyButtonText, setCopyButtonText] = useState('EMR 복사');

  // EMR 텍스트 생성 함수
  const generateEMRText = (): string => {
    if (!patient || visits.length === 0) {
      return '검사 데이터가 없습니다.';
    }

    if (!emrSettings) {
      return '⚠️ EMR 설정을 불러올 수 없습니다.';
    }

    const variables = (emrSettings.template_variables || []) as any[];
    
    // 선택된 변수가 없을 때 처리
    if (!Array.isArray(variables) || variables.length === 0) {
      return '⚠️ EMR 템플릿 변수가 선택되지 않았습니다.\n설정에서 EMR 템플릿 변수를 선택해주세요.';
    }
    
    const latestVisit = visits[visits.length - 1];
    const latestOdData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const latestOsData = latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    const latestTreatment = latestVisit.myopia_treatments[0];
    
    let template = '';
    
    // 치료방법
    if (variables.includes('[치료방법]')) {
      const treatmentMethod = latestTreatment?.treatment_method;
      const treatmentLabel = treatmentMethod ? TREATMENT_METHOD_LABELS[treatmentMethod as TreatmentMethod] : '미지정';
      template += `치료방법: ${treatmentLabel}\n\n`;
    }
    
    // SE 정보
    if (variables.includes('[등가구면 굴절력]')) {
      let odSE: number | undefined = undefined;
      let osSE: number | undefined = undefined;

      if (latestOdData && typeof latestOdData.sphere === 'number' && typeof latestOdData.cylinder === 'number') {
        odSE = calculateSE(latestOdData.sphere, latestOdData.cylinder);
      }
      if (latestOsData && typeof latestOsData.sphere === 'number' && typeof latestOsData.cylinder === 'number') {
        osSE = calculateSE(latestOsData.sphere, latestOsData.cylinder);
      }

      template += `우안 등가구면 굴절력: ${odSE !== undefined && !isNaN(odSE) ? odSE.toFixed(2) : 'N/A'} D / `;
      template += `좌안 등가구면 굴절력: ${osSE !== undefined && !isNaN(osSE) ? osSE.toFixed(2) : 'N/A'} D\n`;
    }
    
    // AL 정보
    if (variables.includes('[안축장]')) {
      const odAL = latestOdData?.axial_length;
      const osAL = latestOsData?.axial_length;
      template += `우안 안축장: ${odAL !== undefined && odAL !== null ? odAL.toFixed(2) : 'N/A'} mm / `;
      template += `좌안 안축장: ${osAL !== undefined && osAL !== null ? osAL.toFixed(2) : 'N/A'} mm\n`;
    }
    
    // 진행속도
    const hasSEProgress = variables.includes('[SE 진행속도]');
    const hasALProgress = variables.includes('[AL 진행속도]');
    
    if ((hasSEProgress || hasALProgress) && progression) {
      template += '\n연간 진행속도:\n';
      
      // SE 진행속도
      if (hasSEProgress) {
        template += `우안 S.E.: ${progression.se_od !== undefined ? progression.se_od.toFixed(2) : 'N/A'} D/yr / `;
        template += `좌안 S.E.: ${progression.se_os !== undefined ? progression.se_os.toFixed(2) : 'N/A'} D/yr\n`;
      }
      
      // AL 진행속도
      if (hasALProgress) {
        template += `우안 A.L.: ${progression.al_od !== undefined ? progression.al_od.toFixed(2) : 'N/A'} mm/yr / `;
        template += `좌안 A.L.: ${progression.al_os !== undefined ? progression.al_os.toFixed(2) : 'N/A'} mm/yr\n`;
      }
    }
    
    // 안경처방 - 최신 검사에서 처방이 있었을 때만 표시
    if (variables.includes('[안경처방]') && latestTreatment?.new_prescription) {
      template += '\n당일 안경처방함';
    }
    
    // 사용자 경과 문구
    if (variables.includes('[사용자 경과 문구]') && emrSettings.custom_comment) {
      template += `\n${emrSettings.custom_comment}`;
    }
    
    return template.trim();
  };

  // EMR 복사 함수
  const handleCopyEMR = async () => {
    try {
      const emrText = generateEMRText();
      
      // 클립보드 API 지원 확인
      if (!navigator.clipboard) {
        // 구형 브라우저를 위한 대체 방법
        const textArea = document.createElement('textarea');
        textArea.value = emrText;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      } else {
        // 최신 클립보드 API 사용
        await navigator.clipboard.writeText(emrText);
      }
      
      // 성공 피드백
      setCopyButtonText('복사됨!');
      toast.success('EMR 데이터가 클립보드에 복사되었습니다.');
      setTimeout(() => {
        setCopyButtonText('EMR 복사');
      }, MYOCARE_CHART_CONSTANTS.EMR_COPY_SUCCESS_DURATION);
    } catch (error) {
      console.error('EMR 복사 실패:', error);
      toast.error('클립보드 복사에 실패했습니다.');
      alert('클립보드 복사에 실패했습니다.');
    }
  };

  return {
    copyButtonText,
    handleCopyEMR,
    generateEMRText,
  };
}