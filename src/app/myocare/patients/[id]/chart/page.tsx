'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
// import { 
//   getPatientById, 
//   getMyopiaRecords, 
//   updateMyopiaRecord, 
//   deleteMyopiaRecord, 
//   getMyopiaThresholdSettings,
//   getEMRSettings 
// } from '@/lib/supabase-storage';
import { TREATMENT_METHOD_LABELS, RiskLevel, TreatmentMethod } from '@/types/database';
import type { Tables } from '@/types/supabase';
// import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
// import { useAuth } from '@clerk/nextjs';
import { 
  calculateAge, 
  calculateProgressionRateSupabase, 
  calculateSE,
  getRiskColor,
  getRiskText 
} from '@/lib/calculations';
import { ArrowLeft, Edit2, Trash2, Save, X, Printer, FileText, Plus } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import { MyoCarePDF } from '@/components/myocare/common/myocare-pdf';
import { PrintFooter, executePrint } from '@/components/print';
import { TREATMENT_COLORS_SOLID, PRINT_CONSTANTS } from '@/constants';
import { TreatmentArea } from '@/types/chart-props';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';



// 커스텀 Dot 컴포넌트
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomDot = (props: any) => {
  const { cx, cy, payload, dataKey } = props;
  const riskLevel = dataKey === 'od' ? payload.odRisk : payload.osRisk;
  const color = getRiskColor(riskLevel);
  
  return (
    <g>
      <circle 
        cx={cx} 
        cy={cy} 
        r={5} 
        fill={color} 
        stroke="#fff" 
        strokeWidth={2}
      />
      {/* 안경 처방 표시 */}
      {payload.new_prescription && (
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fontSize="14"
          fill="#4b5563"
        >
          👓
        </text>
      )}
    </g>
  );
};

type PatientWithTreatment = Tables<'patients'> & {
  treatment_method?: TreatmentMethod;
};

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

export default function PatientChartPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  // 인증 체크 임시 비활성화
  // const { supabase, isLoading: authLoading } = useSupabaseAuth();
  // const { isSignedIn } = useAuth();
  const authLoading = false; // 인증 로딩 완료로 설정
  const isSignedIn = true; // 항상 로그인된 것으로 처리
  
  const [patient, setPatient] = useState<PatientWithTreatment | null>(null);
  const [visits, setVisits] = useState<MyopiaRecordWithData[]>([]);
  const [thresholdSettings, setThresholdSettings] = useState<Tables<'myopia_threshold_settings'> | null>(null);
  const [emrSettings, setEmrSettings] = useState<Tables<'emr_template_settings'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEye, setSelectedEye] = useState<'both' | 'od' | 'os'>('both');
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  // 편집 중에는 문자열로 관리하기 위한 타입
  const [editingData, setEditingData] = useState<{
    visit_date?: string;
    od_sphere?: string;
    od_cylinder?: string;
    od_axial_length?: string;
    os_sphere?: string;
    os_cylinder?: string;
    os_axial_length?: string;
    new_prescription?: boolean;
    treatment_method?: TreatmentMethod;
  }>({});
  const [copyButtonText, setCopyButtonText] = useState('EMR 복사');

  const loadPatientData = useCallback(async () => {
    // if (authLoading || !isSignedIn || !supabase) {
    //   console.log('[MyoCare Chart] Auth not ready');
    //   return;
    // }

    try {
      console.log('[MyoCare Chart] 더미 데이터 로딩 시작:', patientId);
      
      // 더미 환자 데이터
      const dummyPatient: PatientWithTreatment = {
        id: patientId,
        user_id: 'dummy-user',
        patient_name: '김철수',
        birth_date: '2012-03-15',
        chart_number: 'TEST-001',
        gender: 'M',
        treatment_method: 'atropine' as TreatmentMethod,
        created_at: '2024-01-01T00:00:00',
        updated_at: '2024-01-01T00:00:00'
      };
      setPatient(dummyPatient);
      
      // 더미 임계값 설정
      const dummyThresholds: Tables<'myopia_threshold_settings'> = {
        id: 'dummy-threshold',
        user_id: 'dummy-user',
        se_yellow_threshold: 0.5,
        se_red_threshold: 1.0,
        al_yellow_threshold: 0.2,
        al_red_threshold: 0.3,
        created_at: '2024-01-01T00:00:00',
        updated_at: '2024-01-01T00:00:00'
      };
      setThresholdSettings(dummyThresholds);
      
      // 더미 EMR 설정
      const dummyEmrSettings = {
        id: 'dummy-emr',
        user_id: 'dummy-user',
        template_variables: ['[치료방법]', '[구면상당치]', '[안축장]', '[SE 진행속도]', '[AL 진행속도]'],
        custom_comment: '경과 관찰 중입니다.',
        created_at: '2024-01-01T00:00:00',
        updated_at: '2024-01-01T00:00:00'
      };
      setEmrSettings(dummyEmrSettings);
      
      // 더미 방문 데이터 (여러 개의 검사 데이터)
      const dummyVisits: MyopiaRecordWithData[] = [
        {
          id: 'visit-1',
          patient_id: patientId,
          exam_date: '2024-01-15',
          myopia_eye_data: [
            { id: 'eye-1-od', myopia_record_id: 'visit-1', eye_type: 'OD', sphere: -2.5, cylinder: -0.5, axis: 180, axial_length: 24.2, created_at: '2024-01-15' },
            { id: 'eye-1-os', myopia_record_id: 'visit-1', eye_type: 'OS', sphere: -2.25, cylinder: -0.75, axis: 175, axial_length: 24.1, created_at: '2024-01-15' }
          ],
          myopia_treatments: [{ id: 'treat-1', myopia_record_id: 'visit-1', treatment_method: 'atropine' as TreatmentMethod, new_prescription: true, created_at: '2024-01-15' }],
          created_at: '2024-01-15T00:00:00',
          updated_at: '2024-01-15T00:00:00'
        },
        {
          id: 'visit-2',
          patient_id: patientId,
          exam_date: '2024-04-20',
          myopia_eye_data: [
            { id: 'eye-2-od', myopia_record_id: 'visit-2', eye_type: 'OD', sphere: -3.0, cylinder: -0.5, axis: 180, axial_length: 24.5, created_at: '2024-04-20' },
            { id: 'eye-2-os', myopia_record_id: 'visit-2', eye_type: 'OS', sphere: -2.75, cylinder: -0.75, axis: 175, axial_length: 24.4, created_at: '2024-04-20' }
          ],
          myopia_treatments: [{ id: 'treat-2', myopia_record_id: 'visit-2', treatment_method: 'atropine' as TreatmentMethod, new_prescription: false, created_at: '2024-04-20' }],
          created_at: '2024-04-20T00:00:00',
          updated_at: '2024-04-20T00:00:00'
        },
        {
          id: 'visit-3',
          patient_id: patientId,
          exam_date: '2024-07-25',
          myopia_eye_data: [
            { id: 'eye-3-od', myopia_record_id: 'visit-3', eye_type: 'OD', sphere: -3.5, cylinder: -0.5, axis: 180, axial_length: 24.8, created_at: '2024-07-25' },
            { id: 'eye-3-os', myopia_record_id: 'visit-3', eye_type: 'OS', sphere: -3.25, cylinder: -0.75, axis: 175, axial_length: 24.7, created_at: '2024-07-25' }
          ],
          myopia_treatments: [{ id: 'treat-3', myopia_record_id: 'visit-3', treatment_method: 'ortho_k' as TreatmentMethod, new_prescription: true, created_at: '2024-07-25' }],
          created_at: '2024-07-25T00:00:00',
          updated_at: '2024-07-25T00:00:00'
        },
        {
          id: 'visit-4',
          patient_id: patientId,
          exam_date: '2024-10-30',
          myopia_eye_data: [
            { id: 'eye-4-od', myopia_record_id: 'visit-4', eye_type: 'OD', sphere: -3.75, cylinder: -0.5, axis: 180, axial_length: 25.0, created_at: '2024-10-30' },
            { id: 'eye-4-os', myopia_record_id: 'visit-4', eye_type: 'OS', sphere: -3.5, cylinder: -0.75, axis: 175, axial_length: 24.9, created_at: '2024-10-30' }
          ],
          myopia_treatments: [{ id: 'treat-4', myopia_record_id: 'visit-4', treatment_method: 'ortho_k' as TreatmentMethod, new_prescription: false, created_at: '2024-10-30' }],
          created_at: '2024-10-30T00:00:00',
          updated_at: '2024-10-30T00:00:00'
        }
      ];
      
      console.log('[MyoCare Chart] 더미 방문 기록 로드:', {
        count: dummyVisits.length,
        visits: dummyVisits.map(v => ({
          date: v.exam_date,
          eye_data: v.myopia_eye_data
        }))
      });
      
      // 방문 날짜 기준으로 오래된 것부터 최신순으로 정렬 (이미 정렬되어 있음)
      setVisits(dummyVisits);
    } catch (error) {
      console.error('[MyoCare Chart] 데이터 로드 실패:', error);
      alert('데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadPatientData();
  }, [patientId, loadPatientData]);

  const handleEdit = (visit: MyopiaRecordWithData) => {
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
      new_prescription: treatment?.new_prescription || false,
      treatment_method: treatment?.treatment_method as TreatmentMethod || undefined,
    });
  };

  const handleSave = async (visitId: string) => {
    try {
      // 더미 데이터 업데이트 (실제로는 메모리에서만 수정)
      const updatedVisits = visits.map(visit => {
        if (visit.id === visitId) {
          return {
            ...visit,
            exam_date: editingData.visit_date || visit.exam_date,
            myopia_eye_data: visit.myopia_eye_data.map(eye => {
              if (eye.eye_type === 'OD') {
                return {
                  ...eye,
                  sphere: editingData.od_sphere ? parseFloat(editingData.od_sphere) : eye.sphere,
                  cylinder: editingData.od_cylinder ? parseFloat(editingData.od_cylinder) : eye.cylinder,
                  axial_length: editingData.od_axial_length ? parseFloat(editingData.od_axial_length) : eye.axial_length,
                };
              } else {
                return {
                  ...eye,
                  sphere: editingData.os_sphere ? parseFloat(editingData.os_sphere) : eye.sphere,
                  cylinder: editingData.os_cylinder ? parseFloat(editingData.os_cylinder) : eye.cylinder,
                  axial_length: editingData.os_axial_length ? parseFloat(editingData.os_axial_length) : eye.axial_length,
                };
              }
            }),
            myopia_treatments: [{
              ...visit.myopia_treatments[0],
              new_prescription: editingData.new_prescription ?? visit.myopia_treatments[0]?.new_prescription,
              treatment_method: editingData.treatment_method || visit.myopia_treatments[0]?.treatment_method,
            }],
          };
        }
        return visit;
      });
      
      setVisits(updatedVisits);
      setEditingVisitId(null);
      setEditingData({});
      console.log('[MyoCare Chart] 더미 데이터 수정 완료');
    } catch (error) {
      console.error('검사 수정 실패:', error);
      alert('수정 중 오류가 발생했습니다.');
    }
  };

  const handleCancel = () => {
    setEditingVisitId(null);
    setEditingData({});
  };

  const handleDelete = async (visitId: string) => {
    if (confirm('이 검사 기록을 삭제하시겠습니까?')) {
      try {
        // 더미 데이터에서 삭제 (실제로는 메모리에서만 제거)
        const updatedVisits = visits.filter(visit => visit.id !== visitId);
        setVisits(updatedVisits);
        console.log('[MyoCare Chart] 더미 데이터 삭제 완료');
      } catch (error) {
        console.error('검사 삭제 실패:', error);
        alert('삭제 중 오류가 발생했습니다.');
      }
    }
  };

  // SVG 렌더링 완료 감지 함수
  const waitForSVGRender = (): Promise<void> => {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 30; // 최대 3초 대기 (100ms * 30)
      
      const checkSVG = () => {
        attempts++;
        
        // Recharts SVG 요소들 확인
        const svgElements = document.querySelectorAll('.recharts-wrapper svg');
        const hasValidSVGs = svgElements.length >= 2; // SE 그래프 + AL 그래프
        
        if (hasValidSVGs) {
          // 각 SVG에 실제 경로 요소가 있는지 확인
          const allHavePaths = Array.from(svgElements).every(svg => {
            const paths = svg.querySelectorAll('path, line, circle');
            return paths.length > 0;
          });
          
          if (allHavePaths) {
            console.log('[MyoCare Chart] SVG 렌더링 완료 확인');
            resolve();
            return;
          }
        }
        
        if (attempts >= maxAttempts) {
          console.warn('[MyoCare Chart] SVG 렌더링 대기 시간 초과, 강제 진행');
          resolve();
          return;
        }
        
        setTimeout(checkSVG, 100);
      };
      
      checkSVG();
    });
  };

  const handlePrint = async () => {
    console.log('[MyoCare Chart] 인쇄 준비 시작');
    
    // 인쇄용 날짜 설정
    const printDate = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    // Footer에 날짜 설정
    const printDateElement = document.getElementById('print-date');
    if (printDateElement) {
      printDateElement.textContent = `인쇄일: ${printDate}`;
    }
    
    const mainElement = document.querySelector('.max-w-7xl');
    if (mainElement) {
      mainElement.setAttribute('data-print-date', printDate);
      // 인쇄 전용 클래스 추가
      mainElement.classList.add('printing');
    }
    
    try {
      // SVG 렌더링 완료까지 대기
      await waitForSVGRender();
      
      // 추가 안전 여유 시간
      await new Promise(resolve => setTimeout(resolve, 200));
      
      console.log('[MyoCare Chart] 인쇄 시작');
      window.print();
      
    } catch (error) {
      console.error('[MyoCare Chart] 인쇄 중 오류:', error);
    } finally {
      // 인쇄 후 클래스 제거
      setTimeout(() => {
        if (mainElement) {
          mainElement.classList.remove('printing');
        }
      }, PRINT_CONSTANTS.DELAY_AFTER_PRINT);
    }
  };

  // EMR 텍스트 생성 함수
  const generateEMRText = () => {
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
    
    const recentVisits = visits.slice(-10);
    const progression = recentVisits.length >= 2 && thresholdSettings ? calculateProgressionRateSupabase(recentVisits, thresholdSettings) : null;
    
    let template = '';
    
    // 치료방법
    if (variables.includes('[치료방법]')) {
      const treatmentMethod = latestTreatment?.treatment_method || patient.treatment_method;
      const treatmentLabel = treatmentMethod ? TREATMENT_METHOD_LABELS[treatmentMethod as TreatmentMethod] : '미지정';
      template += `치료방법: ${treatmentLabel}\n\n`;
    }
    
    // SE 정보
    if (variables.includes('[구면상당치]')) {
      let odSE: number | undefined = undefined;
      let osSE: number | undefined = undefined;

      if (latestOdData && typeof latestOdData.sphere === 'number' && typeof latestOdData.cylinder === 'number') {
        odSE = calculateSE(latestOdData.sphere, latestOdData.cylinder);
      }
      if (latestOsData && typeof latestOsData.sphere === 'number' && typeof latestOsData.cylinder === 'number') {
        osSE = calculateSE(latestOsData.sphere, latestOsData.cylinder);
      }

      template += `우안 S.E.: ${odSE !== undefined && !isNaN(odSE) ? odSE.toFixed(2) : 'N/A'} D / `;
      template += `좌안 S.E.: ${osSE !== undefined && !isNaN(osSE) ? osSE.toFixed(2) : 'N/A'} D\n`;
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

  // PDF 생성 함수
  const handlePDF = async () => {
    try {
      console.log('[MyoCare Chart] PDF 생성 시작');
      
      // 현재 치료 방법 찾기
      const currentTreatment = visits[0]?.myopia_treatments?.[0]?.treatment_method;
      
      // PDF 문서 생성
      const doc = (
        <MyoCarePDF 
          patient={patient}
          visits={visits}
          progression={progression}
          treatmentMethod={currentTreatment}
        />
      );
      
      // PDF blob 생성
      const blob = await pdf(doc).toBlob();
      
      // 다운로드 링크 생성
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `근시진행관리_${patient.patient_name}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      console.log('[MyoCare Chart] PDF 다운로드 완료');
    } catch (error) {
      console.error('[MyoCare Chart] PDF 생성 중 오류:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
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
      setTimeout(() => {
        setCopyButtonText('EMR 복사');
      }, 2000);
    } catch (error) {
      console.error('EMR 복사 실패:', error);
      alert('클립보드 복사에 실패했습니다.');
    }
  };

  // hex 색상을 rgba로 변환하는 헬퍼 함수
  const hexToRgba = (hex: string, opacity: number): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? 
      `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${opacity})` : 
      hex;
  };

  // 치료 구간 계산
  const getTreatmentAreas = (): TreatmentArea[] => {
    const areas: TreatmentArea[] = [];
    if (visits.length < 1 || !patient) return areas;
    
    console.log('[MyoCare Chart] 치료 구간 계산 시작:', {
      visitsCount: visits.length,
      patient: patient.patient_name,
      patientTreatment: patient.treatment_method,
      treatments: visits.map(v => ({ 
        date: v.exam_date, 
        method: v.myopia_treatments[0]?.treatment_method,
        hasMethod: !!v.myopia_treatments[0]?.treatment_method 
      }))
    });

    for (let i = 0; i < visits.length - 1; i++) {
      const currentVisit = visits[i];
      const nextVisit = visits[i + 1];
      const currentTreatment = currentVisit.myopia_treatments[0];
      
      // 치료방법이 없으면 환자의 기본 치료방법 사용
      const treatmentMethod = currentTreatment?.treatment_method || patient.treatment_method;
      
      if (treatmentMethod) {
        const startAge = calculateAge(patient.birth_date, currentVisit.exam_date);
        const endAge = calculateAge(patient.birth_date, nextVisit.exam_date);
        
        // 임계값 설정에서 치료 색상 가져오기 (Supabase에는 treatmentColors가 없으므로 기본값 사용)
        const treatmentColor = TREATMENT_COLORS_SOLID[treatmentMethod as TreatmentMethod];
        const fillColor = treatmentColor ? hexToRgba(treatmentColor, 0.15) : 'rgba(240, 240, 240, 0.15)';
        
        areas.push({
          x1: startAge,
          x2: endAge,
          fill: fillColor,
          opacity: 1,
          key: `area-${i}`,
          treatment: treatmentMethod,
        });
      }
    }

    // 마지막 치료 구간 (마지막 검사부터 현재까지) - 현재 치료 중
    const lastVisit = visits[visits.length - 1];
    const lastTreatment = lastVisit.myopia_treatments[0];
    const lastTreatmentMethod = lastTreatment?.treatment_method || patient.treatment_method;
    
    if (lastTreatmentMethod) {
      const startAge = calculateAge(patient.birth_date, lastVisit.exam_date);
      const currentAge = calculateAge(patient.birth_date);
      
      const treatmentColor = TREATMENT_COLORS_SOLID[lastTreatmentMethod as TreatmentMethod];
      const fillColor = treatmentColor 
        ? hexToRgba(treatmentColor, 0.25) // 현재 치료 중이므로 약간 더 진하게
        : 'rgba(240, 240, 240, 0.25)'; // 기본 색상
      
      areas.push({
        x1: startAge,
        x2: currentAge,
        fill: fillColor,
        opacity: 1,
        key: `area-last`,
        treatment: lastTreatmentMethod,
        isCurrent: true, // 현재 치료 중 표시
      });
    }

    console.log('[MyoCare Chart] 치료 구간 계산 완료:', {
      areasCount: areas.length,
      areas: areas.map(a => ({
        x1: a.x1.toFixed(1),
        x2: a.x2.toFixed(1),
        treatment: a.treatment,
        isCurrent: a.isCurrent,
        fill: a.fill
      }))
    });
    
    return areas;
  };

  // 두 검사 간의 진행 속도 계산
  const calculateProgressionBetweenVisits = (prevVisit: MyopiaRecordWithData, currentVisit: MyopiaRecordWithData) => {
    const prevDate = new Date(prevVisit.exam_date);
    const currentDate = new Date(currentVisit.exam_date);
    const yearsDiff = (currentDate.getTime() - prevDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
    
    if (yearsDiff === 0) return { se_od: undefined, se_os: undefined, al_od: undefined, al_os: undefined };
    
    const prevOdData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const currentOdData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OD');
    const prevOsData = prevVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    const currentOsData = currentVisit.myopia_eye_data.find(e => e.eye_type === 'OS');
    
    const prevOdSE = calculateSE(prevOdData?.sphere ?? 0, prevOdData?.cylinder ?? 0);
    const currentOdSE = calculateSE(currentOdData?.sphere ?? 0, currentOdData?.cylinder ?? 0);
    const prevOsSE = calculateSE(prevOsData?.sphere ?? 0, prevOsData?.cylinder ?? 0);
    const currentOsSE = calculateSE(currentOsData?.sphere ?? 0, currentOsData?.cylinder ?? 0);
    
    const se_od = (prevOdSE !== undefined && currentOdSE !== undefined) 
      ? (currentOdSE - prevOdSE) / yearsDiff : undefined;
    const se_os = (prevOsSE !== undefined && currentOsSE !== undefined)
      ? (currentOsSE - prevOsSE) / yearsDiff : undefined;
    const al_od = (prevOdData?.axial_length !== undefined && prevOdData?.axial_length !== null && 
                   currentOdData?.axial_length !== undefined && currentOdData?.axial_length !== null)
      ? (currentOdData.axial_length - prevOdData.axial_length) / yearsDiff : undefined;
    const al_os = (prevOsData?.axial_length !== undefined && prevOsData?.axial_length !== null && 
                   currentOsData?.axial_length !== undefined && currentOsData?.axial_length !== null)
      ? (currentOsData.axial_length - prevOsData.axial_length) / yearsDiff : undefined;
    
    return { se_od, se_os, al_od, al_os };
  };

  // 진행 속도에 따른 위험도 판단
  const getProgressionRiskLevel = (seProgression?: number, alProgression?: number) => {
    if (!thresholdSettings) return RiskLevel.NORMAL;
    
    let riskLevel = RiskLevel.NORMAL;
    
    if (seProgression !== undefined && thresholdSettings) {
      const absSeProgression = Math.abs(seProgression);
      if (thresholdSettings.se_red_threshold !== null && absSeProgression >= thresholdSettings.se_red_threshold) {
        riskLevel = RiskLevel.RED;
      } else if (thresholdSettings.se_yellow_threshold !== null && absSeProgression >= thresholdSettings.se_yellow_threshold) {
        riskLevel = RiskLevel.YELLOW;
      }
    }
    
    if (alProgression !== undefined && thresholdSettings) {
      const absAlProgression = Math.abs(alProgression);
      if (thresholdSettings.al_red_threshold !== null && absAlProgression >= thresholdSettings.al_red_threshold && riskLevel !== RiskLevel.RED) {
        riskLevel = RiskLevel.RED;
      } else if (thresholdSettings.al_yellow_threshold !== null && absAlProgression >= thresholdSettings.al_yellow_threshold && riskLevel === RiskLevel.NORMAL) {
        riskLevel = RiskLevel.YELLOW;
      }
    }
    
    return riskLevel;
  };

  const prepareChartData = (type: 'se' | 'axial') => {
    return visits.map((visit, index) => {
      const age = calculateAge(patient!.birth_date, visit.exam_date);
      const odData = visit.myopia_eye_data.find(e => e.eye_type === 'OD');
      const osData = visit.myopia_eye_data.find(e => e.eye_type === 'OS');
      const treatment = visit.myopia_treatments[0];
      
      let odValue: number | null = null;
      let osValue: number | null = null;
      let odRisk = RiskLevel.NORMAL;
      let osRisk = RiskLevel.NORMAL;
      
      // 이전 검사가 있으면 진행 속도 계산
      if (index > 0) {
        const progression = calculateProgressionBetweenVisits(visits[index - 1], visit);
        
        if (type === 'se') {
          odRisk = getProgressionRiskLevel(progression.se_od, undefined);
          osRisk = getProgressionRiskLevel(progression.se_os, undefined);
        } else {
          odRisk = getProgressionRiskLevel(undefined, progression.al_od);
          osRisk = getProgressionRiskLevel(undefined, progression.al_os);
        }
      }
      
      switch(type) {
        case 'se':
          odValue = calculateSE(odData?.sphere ?? 0, odData?.cylinder ?? 0) ?? null;
          osValue = calculateSE(osData?.sphere ?? 0, osData?.cylinder ?? 0) ?? null;
          break;
        case 'axial':
          odValue = odData?.axial_length ?? null;
          osValue = osData?.axial_length ?? null;
          break;
      }
      
      return {
        date: visit.exam_date,
        age: age,
        od: odValue,
        os: osValue,
        odRisk,
        osRisk,
        treatment: treatment?.treatment_method || 'none', // 방문 치료방법이 없으면 'none' 사용
        new_prescription: treatment?.new_prescription || false,
      };
    });
  };

  // CSS 오버레이 방식으로 치료 배경 렌더링
  const renderTreatmentOverlay = (type: 'se' | 'axial') => {
    const areas = getTreatmentAreas();
    if (areas.length === 0) return null;
    
    const chartData = prepareChartData(type);
    if (chartData.length === 0) return null;
    
    const minAge = Math.min(...chartData.map(d => d.age));
    const maxAge = Math.max(...chartData.map(d => d.age));
    const ageRange = maxAge - minAge;
    
    return areas.map((area, index) => {
      const x1Percent = ((area.x1 - minAge) / ageRange) * 100;
      const x2Percent = ((area.x2 - minAge) / ageRange) * 100;
      const widthPercent = x2Percent - x1Percent;
      
      return (
        <div
          key={`overlay-${index}`}
          className="absolute h-full"
          style={{
            left: `${x1Percent}%`,
            width: `${widthPercent}%`,
            backgroundColor: area.fill,
            opacity: area.opacity,
            pointerEvents: 'none',
            zIndex: 1
          }}
        />
      );
    });
  };


  if (authLoading || loading || !patient) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }
  
  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">로그인이 필요합니다.</div>
      </div>
    );
  }

  // 최근 2개 검사만으로 진행률 계산
  const recentVisits = visits.slice(-2);
  console.log('[MyoCare Chart] 진행률 계산용 최근 방문:', {
    recentVisitsCount: recentVisits.length,
    recentVisits: recentVisits.map(v => ({
      date: v.exam_date,
      eye_data: v.myopia_eye_data
    }))
  });
  
  const progression = recentVisits.length >= 2 && thresholdSettings ? calculateProgressionRateSupabase(recentVisits, thresholdSettings) : null;
  console.log('[MyoCare Chart] 진행률 계산 결과:', progression);
  
  const age = calculateAge(patient.birth_date);

  // 최근 검사 정보
  const latestVisit = visits.length > 0 ? visits[visits.length - 1] : null;
  const latestOdData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OD') : null;
  const latestOsData = latestVisit ? latestVisit.myopia_eye_data.find(e => e.eye_type === 'OS') : null;
  const latestTreatment = latestVisit ? latestVisit.myopia_treatments[0] : null;
  const odSE = latestOdData ? calculateSE(latestOdData.sphere ?? 0, latestOdData.cylinder ?? 0) : undefined;
  const osSE = latestOsData ? calculateSE(latestOsData.sphere ?? 0, latestOsData.cylinder ?? 0) : undefined;

  // 치료 구간 데이터 미리 계산 (디버깅용)
  const treatmentAreas = getTreatmentAreas();
  console.log('[MyoCare Chart] 렌더링 시점의 치료 구간:', treatmentAreas);
  
  // 차트 데이터 범위 확인 (디버깅용)
  const seChartData = prepareChartData('se');
  const ageRange = seChartData.length > 0 ? {
    min: Math.min(...seChartData.map(d => d.age)),
    max: Math.max(...seChartData.map(d => d.age))
  } : null;
  console.log('[MyoCare Chart] 차트 나이 범위:', ageRange);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => router.push('/myocare/patients')}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">MyoCare Chart</h1>
            <p className="text-sm sm:text-lg text-slate-600 mt-1">{patient.patient_name} 환자의 근시 진행 상태</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative group">
            <Button
              onClick={handlePrint}
              variant="outline"
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
            >
              <Printer className="h-4 sm:h-5 w-4 sm:w-5 text-slate-500" />
              <span className="hidden sm:inline">인쇄</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              차트 인쇄
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={handlePDF}
              variant="outline"
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 border-blue-200 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 text-blue-700 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden"
            >
              <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-blue-600" />
              <span className="hidden sm:inline">PDF 저장</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              PDF로 저장
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={handleCopyEMR}
              variant="outline"
              className={`flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 font-medium transition-all duration-200 shadow-sm hover:shadow print:hidden ${
                copyButtonText === '복사됨!' 
                  ? 'border-green-400 bg-green-50 text-green-700 hover:bg-green-100' 
                  : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:border-emerald-300'
              }`}
            >
              {copyButtonText === '복사됨!' ? (
                <svg className="h-4 sm:h-5 w-4 sm:w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <FileText className="h-4 sm:h-5 w-4 sm:w-5 text-emerald-600" />
              )}
              <span className="hidden sm:inline">{copyButtonText}</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              EMR 시스템에 복사
            </div>
          </div>
          
          <div className="relative group">
            <Button
              onClick={() => router.push(`/myocare/patients/${patientId}/visits/new`)}
              className="flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] print:hidden"
            >
              <Plus className="h-4 sm:h-5 w-4 sm:w-5" />
              <span className="hidden sm:inline">새 검사결과 입력</span>
              <span className="sm:hidden">추가</span>
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              새로운 검사 데이터 추가
            </div>
          </div>
        </div>
      </div>

      {/* 환자 정보 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">환자 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-600">이름</p>
                <p className="font-semibold text-lg">{patient.patient_name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">생년월일 (나이)</p>
                <p className="font-semibold">{patient.birth_date} ({age}세)</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">차트번호</p>
                <p className="font-semibold">{patient.chart_number || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">최근 검사 결과</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-600">검사일</p>
                <p className="font-semibold text-lg">{latestVisit?.exam_date || '-'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">우안 S.E.</p>
                  <p className="font-bold text-blue-600">
                    {odSE !== undefined ? `${odSE.toFixed(2)}D` : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">좌안 S.E.</p>
                  <p className="font-bold text-blue-600">
                    {osSE !== undefined ? `${osSE.toFixed(2)}D` : '-'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">우안 안축장</p>
                  <p className="font-bold text-blue-600">
                    {latestOdData?.axial_length !== undefined && latestOdData.axial_length !== null ? `${latestOdData.axial_length.toFixed(2)}mm` : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">좌안 안축장</p>
                  <p className="font-bold text-blue-600">
                    {latestOsData?.axial_length !== undefined && latestOsData.axial_length !== null ? `${latestOsData.axial_length.toFixed(2)}mm` : '-'}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-600">치료방법</p>
                <p className="font-semibold">
                  {latestTreatment?.treatment_method 
                    ? TREATMENT_METHOD_LABELS[latestTreatment.treatment_method as keyof typeof TREATMENT_METHOD_LABELS]
                    : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`shadow-md ${
          progression?.riskLevel === RiskLevel.RED ? 'border-red-500 bg-red-50/30' :
          progression?.riskLevel === RiskLevel.YELLOW ? 'border-yellow-500 bg-yellow-50/30' :
          'border-0'
        }`}>
          <CardHeader className="pb-3">
            <div className={`h-1.5 -mt-4 -mx-4 mb-3 ${
              progression?.riskLevel === RiskLevel.RED ? 'bg-red-500' :
              progression?.riskLevel === RiskLevel.YELLOW ? 'bg-yellow-500' :
              'bg-green-500'
            }`} />
            <CardTitle className="text-lg">진행 상태</CardTitle>
          </CardHeader>
          <CardContent>
            {progression ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-600 mb-2">위험도 평가</p>
                  <div className="flex items-center gap-2">
                    <Badge
                      className="font-bold px-6 py-2 text-lg"
                      style={{
                        backgroundColor: getRiskColor(progression.riskLevel) + '20',
                        color: getRiskColor(progression.riskLevel),
                        borderColor: getRiskColor(progression.riskLevel),
                      }}
                      variant="outline"
                    >
                      {progression.riskLevel === RiskLevel.RED ? '⚠️ ' : 
                       progression.riskLevel === RiskLevel.YELLOW ? '🟡 ' : '🟢 '}
                      {getRiskText(progression.riskLevel)}
                    </Badge>
                    {progression.reliability && progression.reliability !== 'high' && (
                      <Badge
                        className="text-xs px-3 py-1"
                        variant="outline"
                        style={{
                          backgroundColor: progression.reliability === 'medium' ? '#fef3c7' : '#fee2e2',
                          color: progression.reliability === 'medium' ? '#d97706' : '#dc2626',
                          borderColor: progression.reliability === 'medium' ? '#fbbf24' : '#f87171',
                        }}
                      >
                        {progression.reliability === 'medium' ? '참고값' : '단기 추적'}
                      </Badge>
                    )}
                  </div>
                  {progression.reliability && progression.reliability !== 'high' && (
                    <p className="text-xs text-slate-500 mt-2">
                      * 정확한 진행률 분석을 위해서는 3개월 이상의 간격을 권장합니다
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-slate-600 mb-3">연간 진행속도</p>
                  <div className="grid grid-cols-2 gap-4">
                    {/* SE 진행률 */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-slate-700">S.E. 진행속도</h4>
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm text-slate-600">우안:</span>
                          <span className={`${
                            Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_red_threshold || 1) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                            Math.abs(progression.se_od || 0) >= (thresholdSettings?.se_yellow_threshold || 0.5) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                            'text-green-600'
                          }`}>
                            <span className="font-bold text-xl">{progression.se_od !== undefined ? progression.se_od.toFixed(2) : '-'}</span>
                            <span className="text-sm ml-1">D/yr</span>
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm text-slate-600">좌안:</span>
                          <span className={`${
                            Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_red_threshold || 1) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                            Math.abs(progression.se_os || 0) >= (thresholdSettings?.se_yellow_threshold || 0.5) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                            'text-green-600'
                          }`}>
                            <span className="font-bold text-xl">{progression.se_os !== undefined ? progression.se_os.toFixed(2) : '-'}</span>
                            <span className="text-sm ml-1">D/yr</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border-l pl-4">
                      {/* AL 진행률 */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium text-slate-700">A.L. 진행속도</h4>
                        <div className="space-y-2">
                          <div className="flex items-baseline justify-between">
                            <span className="text-sm text-slate-600">우안:</span>
                            <span className={`${
                              (progression.al_od || 0) >= (thresholdSettings?.al_red_threshold || 0.3) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                              (progression.al_od || 0) >= (thresholdSettings?.al_yellow_threshold || 0.2) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                              'text-green-600'
                            }`}>
                              <span className="font-bold text-xl">{progression.al_od !== undefined ? progression.al_od.toFixed(2) : '-'}</span>
                              <span className="text-sm ml-1">mm/yr</span>
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between">
                            <span className="text-sm text-slate-600">좌안:</span>
                            <span className={`${
                              (progression.al_os || 0) >= (thresholdSettings?.al_red_threshold || 0.3) ? 'bg-red-50 text-red-600 px-2 py-1 rounded' :
                              (progression.al_os || 0) >= (thresholdSettings?.al_yellow_threshold || 0.2) ? 'bg-yellow-50 text-yellow-600 px-2 py-1 rounded' : 
                              'text-green-600'
                            }`}>
                              <span className="font-bold text-xl">{progression.al_os !== undefined ? progression.al_os.toFixed(2) : '-'}</span>
                              <span className="text-sm ml-1">mm/yr</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-600">총 검사 횟수</p>
                  <p className="font-semibold">{visits.length}회</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-500">진행 분석을 위해서는</p>
                <p className="text-slate-500">1개월 이상 간격의 2회 이상 검사가 필요합니다</p>
                <p className="text-xs text-slate-400 mt-2">
                  (3개월 이상 간격을 권장합니다)
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 그래프 섹션 */}
      <div className="grid grid-cols-2 gap-6 print:grid-cols-1">
        {/* SE 그래프 */}
        <Card className="border-0 shadow-md print:break-inside-avoid">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">S.E. (구면대응치) 진행 그래프</CardTitle>
              <Select value={selectedEye} onValueChange={(value) => setSelectedEye(value as 'both' | 'od' | 'os')}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">양안</SelectItem>
                  <SelectItem value="od">우안 (OD)</SelectItem>
                  <SelectItem value="os">좌안 (OS)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* 진행 속도 위험도 가이드 */}
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] print:h-[400px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 60,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('se')}
              </div>
              
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={prepareChartData('se')}
                  margin={{ top: 20, right: 50, left: 50, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="age" 
                    label={{ value: '나이 (세)', position: 'insideBottom', offset: -5 }}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    domain={[-20, 5]}
                    tickFormatter={(value) => `${value}D`}
                    label={{ 
                      value: '굴절력 (D)', 
                      angle: -90, 
                      position: 'insideLeft' 
                    }}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => {
                      if (value === null || value === undefined) return '-';
                      return `${value}D`;
                    }}
                    labelFormatter={(label) => `${Number(label).toFixed(1)}세`}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    content={(props: any) => {
                      const { active, payload, label } = props;
                      if (!active || !payload || !payload.length) return null;
                      
                      const data = payload[0]?.payload;
                      const treatment = data?.treatment as TreatmentMethod | undefined;
                      
                      return (
                        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                          <p className="font-semibold">{`${Number(label).toFixed(1)}세`}</p>
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {payload.map((entry: any, index: number) => (
                            <p key={index} style={{ color: entry.color }}>
                              {entry.dataKey}: {entry.value}D
                            </p>
                          ))}
                          {treatment && (
                            <p className="text-sm text-gray-600 mt-1">
                              치료: {TREATMENT_METHOD_LABELS[treatment]}
                            </p>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36}
                    iconType="line"
                    align="left"
                    wrapperStyle={{ paddingLeft: '40px' }}
                  />
                  
                  {/* 위험 구간 표시 */}
                  <ReferenceLine y={-6} stroke="#ff0000" strokeDasharray="5 5" />
                  <ReferenceLine y={-3} stroke="#ffa500" strokeDasharray="5 5" />
                  
                  {(selectedEye === 'both' || selectedEye === 'od') && (
                    <Line
                      name="우안 (OD)"
                      type="monotone"
                      dataKey="od"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={<CustomDot />}
                      connectNulls
                      isAnimationActive={false}
                    />
                  )}
                  {(selectedEye === 'both' || selectedEye === 'os') && (
                    <Line
                      name="좌안 (OS)"
                      type="monotone"
                      dataKey="os"
                      stroke="#f97316"
                      strokeWidth={2}
                      dot={<CustomDot />}
                      connectNulls
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 bg-red-500"></div>
                  <span className="text-slate-600">고도근시 기준 (-6D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 bg-orange-500"></div>
                  <span className="text-slate-600">중등도근시 기준 (-3D)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl">👓</span>
                  <span className="text-slate-600">안경처방</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-600 text-center mb-2">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded" 
                          style={{ backgroundColor: TREATMENT_COLORS_SOLID[method!] }}
                        />
                        <span className="text-xs text-slate-600">
                          {TREATMENT_METHOD_LABELS[method as TreatmentMethod]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 안축장 그래프 */}
        <Card className="border-0 shadow-md print:break-inside-avoid">
          <CardHeader>
            <CardTitle className="text-xl">안축장 (Axial Length) 진행 그래프</CardTitle>
            {/* 진행 속도 위험도 가이드 */}
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs">
              <span className="text-slate-600">진행 속도:</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-slate-600">정상</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-slate-600">주의</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-slate-600">위험</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] print:h-[400px] relative">
              {/* 치료 배경 오버레이 */}
              <div 
                className="absolute" 
                style={{
                  top: 20,
                  left: 20,
                  right: 30,
                  bottom: 60,
                  pointerEvents: 'none'
                }}
              >
                {renderTreatmentOverlay('axial')}
              </div>
              
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={prepareChartData('axial')}
                  margin={{ top: 20, right: 50, left: 50, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="age" 
                    label={{ value: '나이 (세)', position: 'insideBottom', offset: -5 }}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    domain={[20, 30]}
                    tickFormatter={(value) => `${value}mm`}
                    label={{ 
                      value: '안축장 (mm)', 
                      angle: -90, 
                      position: 'insideLeft' 
                    }}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => {
                      if (value === null || value === undefined) return '-';
                      return `${value}mm`;
                    }}
                    labelFormatter={(label) => `${Number(label).toFixed(1)}세`}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    content={(props: any) => {
                      const { active, payload, label } = props;
                      if (!active || !payload || !payload.length) return null;
                      
                      const data = payload[0]?.payload;
                      const treatment = data?.treatment as TreatmentMethod | undefined;
                      
                      return (
                        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                          <p className="font-semibold">{`${Number(label).toFixed(1)}세`}</p>
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {payload.map((entry: any, index: number) => (
                            <p key={index} style={{ color: entry.color }}>
                              {entry.dataKey}: {entry.value}mm
                            </p>
                          ))}
                          {treatment && (
                            <p className="text-sm text-gray-600 mt-1">
                              치료: {TREATMENT_METHOD_LABELS[treatment]}
                            </p>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36}
                    iconType="line"
                    align="left"
                    wrapperStyle={{ paddingLeft: '40px' }}
                  />
                  
                  {/* 위험 구간 표시 */}
                  <ReferenceLine y={26} stroke="#ff0000" strokeDasharray="5 5" />
                  <ReferenceLine y={24.5} stroke="#ffa500" strokeDasharray="5 5" />
                  
                  {(selectedEye === 'both' || selectedEye === 'od') && (
                    <Line
                      name="우안 (OD)"
                      type="monotone"
                      dataKey="od"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={<CustomDot />}
                      connectNulls
                      isAnimationActive={false}
                    />
                  )}
                  {(selectedEye === 'both' || selectedEye === 'os') && (
                    <Line
                      name="좌안 (OS)"
                      type="monotone"
                      dataKey="os"
                      stroke="#f97316"
                      strokeWidth={2}
                      dot={<CustomDot />}
                      connectNulls
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {/* 범례 설명 */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 bg-red-500"></div>
                  <span className="text-slate-600">고도근시 기준 (26mm)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-0.5 bg-orange-500"></div>
                  <span className="text-slate-600">중등도근시 기준 (24.5mm)</span>
                </div>
              </div>
              
              {/* 치료 방법 색상 범례 */}
              {visits.some(v => v.myopia_treatments?.length > 0) && (
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-600 text-center mb-2">치료 방법</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from(new Set(visits.filter(v => v.myopia_treatments?.length > 0).map(v => v.myopia_treatments[0].treatment_method))).map(method => (
                      <div key={method} className="flex items-center space-x-1">
                        <div 
                          className="w-3 h-3 rounded" 
                          style={{ backgroundColor: TREATMENT_COLORS_SOLID[method!] }}
                        />
                        <span className="text-xs text-slate-600">
                          {TREATMENT_METHOD_LABELS[method as TreatmentMethod]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 검사 이력 */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">검사 이력</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left p-4 font-semibold text-sm text-slate-700">#</th>
                  <th className="text-left p-4 font-semibold text-sm text-slate-700">검사일</th>
                  <th className="text-left p-4 font-semibold text-sm text-slate-700">나이</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700" colSpan={2}>우안 (OD)</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700" colSpan={2}>좌안 (OS)</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">우안<br/>안축장</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">좌안<br/>안축장</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">SE<br/>진행속도</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">AL<br/>진행속도</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">안경처방</th>
                  <th className="text-left p-4 font-semibold text-sm text-slate-700">치료방법</th>
                  <th className="text-center p-4 font-semibold text-sm text-slate-700">관리</th>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-2"></th>
                  <th className="p-2"></th>
                  <th className="p-2"></th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">SPH/CYL</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">S.E.</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">SPH/CYL</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">S.E.</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">AL</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">AL</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">(D/yr)</th>
                  <th className="text-center p-2 text-xs text-slate-600 font-medium">(mm/yr)</th>
                  <th className="p-2"></th>
                  <th className="p-2"></th>
                  <th className="p-2"></th>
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
                    <tr key={visit.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-4 text-sm text-slate-600">{visits.length - index}</td>
                      <td className="p-4 font-medium">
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
                      <td className="p-4 text-sm">{age !== undefined && age !== null ? `${age.toFixed(1)}세` : '-'}</td>
                      <td className="p-4 text-center text-sm">
                        {isEditing ? (
                          <div className="flex gap-1">
                            <Input
                              type="text"
                              value={editingData.od_sphere || ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                // 숫자, 마이너스, 소수점만 허용
                                if (value === '' || value === '-' || /^-?\d*\.?\d*$/.test(value)) {
                                  setEditingData({ 
                                    ...editingData, 
                                    od_sphere: value
                                  });
                                }
                              }}
                              className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                              className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                      <td className="p-4 text-center font-bold text-blue-600">
                        {odSE !== undefined ? `${odSE.toFixed(2)}` : '-'}
                      </td>
                      <td className="p-4 text-center text-sm">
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
                              className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                              className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                      <td className="p-4 text-center font-bold text-blue-600">
                        {osSE !== undefined ? `${osSE.toFixed(2)}` : '-'}
                      </td>
                      <td className="p-4 text-center text-sm">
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
                            className="w-20 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                        ) : (
                          <span className="font-bold text-blue-600">
                            {odData?.axial_length !== undefined && odData.axial_length !== null ? odData.axial_length.toFixed(2) : '-'}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center text-sm">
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
                            className="w-20 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0.00"
                          />
                        ) : (
                          <span className="font-bold text-blue-600">
                            {osData?.axial_length !== undefined && osData.axial_length !== null ? osData.axial_length.toFixed(2) : '-'}
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-center text-sm">
                        <div className="space-y-1">
                          {actualIndex === 0 ? (
                            <span className="text-slate-400">-</span>
                          ) : (
                            <>
                              {progression.se_od !== undefined && (
                                <div className="text-xs">
                                  OD: <span className={`font-bold ${
                                    Math.abs(progression.se_od) >= (thresholdSettings?.se_red_threshold || 1) ? 'text-red-600' :
                                    Math.abs(progression.se_od) >= (thresholdSettings?.se_yellow_threshold || 0.5) ? 'text-yellow-600' : 
                                    'text-green-600'
                                  }`}>
                                    {progression.se_od.toFixed(2)}
                                  </span>
                                </div>
                              )}
                              {progression.se_os !== undefined && (
                                <div className="text-xs">
                                  OS: <span className={`font-bold ${
                                    Math.abs(progression.se_os) >= (thresholdSettings?.se_red_threshold || 1) ? 'text-red-600' :
                                    Math.abs(progression.se_os) >= (thresholdSettings?.se_yellow_threshold || 0.5) ? 'text-yellow-600' : 
                                    'text-green-600'
                                  }`}>
                                    {progression.se_os.toFixed(2)}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-center text-sm">
                        <div className="space-y-1">
                          {actualIndex === 0 ? (
                            <span className="text-slate-400">-</span>
                          ) : (
                            <>
                              {progression.al_od !== undefined && (
                                <div className="text-xs">
                                  OD: <span className={`font-bold ${
                                    progression.al_od >= (thresholdSettings?.al_red_threshold || 0.3) ? 'text-red-600' :
                                    progression.al_od >= (thresholdSettings?.al_yellow_threshold || 0.2) ? 'text-yellow-600' : 
                                    'text-green-600'
                                  }`}>
                                    {progression.al_od.toFixed(2)}
                                  </span>
                                </div>
                              )}
                              {progression.al_os !== undefined && (
                                <div className="text-xs">
                                  OS: <span className={`font-bold ${
                                    progression.al_os >= (thresholdSettings?.al_red_threshold || 0.3) ? 'text-red-600' :
                                    progression.al_os >= (thresholdSettings?.al_yellow_threshold || 0.2) ? 'text-yellow-600' : 
                                    'text-green-600'
                                  }`}>
                                    {progression.al_os.toFixed(2)}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {isEditing ? (
                          <input
                            type="checkbox"
                            checked={editingData.new_prescription ?? treatment?.new_prescription ?? false}
                            onChange={(e) => setEditingData({ ...editingData, new_prescription: e.target.checked })}
                            className="h-5 w-5"
                          />
                        ) : (
                          treatment?.new_prescription ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 bg-green-100 text-green-600 rounded-full">
                              ✓
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )
                        )}
                      </td>
                      <td className="p-4">
                        {isEditing ? (
                          <Select
                            value={editingData.treatment_method || treatment?.treatment_method || ''}
                            onValueChange={(value) => setEditingData({ ...editingData, treatment_method: value as TreatmentMethod })}
                          >
                            <SelectTrigger className="w-36">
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
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs">
                              {TREATMENT_METHOD_LABELS[treatment.treatment_method as TreatmentMethod]}
                            </span>
                          )
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {isEditing ? (
                          <div className="flex justify-center gap-1 print:hidden">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-green-600 hover:bg-green-50"
                              onClick={() => handleSave(visit.id)}
                            >
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-slate-600 hover:bg-slate-100"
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
                              className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                              onClick={() => handleEdit(visit)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-red-600 hover:bg-red-50"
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

      {/* 인쇄용 Footer - 인쇄시에만 표시 */}
      <PrintFooter />
    </div>
  );
}