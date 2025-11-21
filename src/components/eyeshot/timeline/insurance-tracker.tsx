'use client';

import { useState, useEffect } from 'react';
import { 
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  FileText,
  Calendar,
  TrendingUp,
  Eye,
  ChevronDown,
  ChevronUp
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
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Progress } from '@/components/ui/progress';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { insuranceValidator } from '@/lib/eyeshot/insurance-validator';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

interface InsuranceTrackerProps {
  patient: EyeShotPatient;
  showAlerts?: boolean;
  onDocumentGenerate?: (type: string) => void;
}

interface InsuranceStatus {
  eye: 'OS' | 'OD';
  drug: string;
  disease: string;
  currentDose: number;
  maxDoses: number;
  remainingDoses: number;
  percentage: number;
  status: 'safe' | 'warning' | 'critical' | 'exceeded';
  validationResult: any;
  lastInjectionDate?: string;
  daysSinceLastInjection?: number;
  estimatedEndDate?: string;
  averageInterval?: number;
}

interface InsuranceAlert {
  type: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  action?: string;
}

const INSURANCE_RULES = {
  AMD: {
    AVASTIN: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    EYLEA: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    LUCENTIS: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    BEOVU: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    VABYSMO: { maxDoses: 14, period: '2년', initialDoses: 4, additionalDoses: 10 }
  },
  DME: {
    AVASTIN: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    EYLEA: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    LUCENTIS: { maxDoses: 14, period: '2년', initialDoses: 5, additionalDoses: 9 },
    OZURDEX: { maxDoses: 7, period: '2년', minInterval: 90 }
  },
  BRVO: {
    AVASTIN: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    EYLEA: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    LUCENTIS: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    OZURDEX: { maxDoses: 7, period: '2년', minInterval: 90 }
  },
  CRVO: {
    AVASTIN: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    EYLEA: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    LUCENTIS: { maxDoses: 14, period: '2년', initialDoses: 3, additionalDoses: 11 },
    OZURDEX: { maxDoses: 7, period: '2년', minInterval: 90 }
  }
};

export function InsuranceTracker({ 
  patient,
  showAlerts = true,
  onDocumentGenerate
}: InsuranceTrackerProps) {
  const [insuranceStatuses, setInsuranceStatuses] = useState<InsuranceStatus[]>([]);
  const [alerts, setAlerts] = useState<InsuranceAlert[]>([]);
  const [expandedDetails, setExpandedDetails] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyzeInsuranceStatus();
  }, [patient.id]);

  const analyzeInsuranceStatus = () => {
    setLoading(true);
    try {
      const injections = injectionStorage.getByPatient(patient.id);
      
      if (injections.length === 0) {
        setInsuranceStatuses([]);
        setAlerts([]);
        setLoading(false);
        return;
      }

      // Group injections by eye and drug/disease combination
      const groupedInjections: Record<string, EyeShotInjection[]> = {};
      
      injections.forEach(injection => {
        const key = `${injection.injection_eye}-${injection.drug_type}-${injection.disease}`;
        if (!groupedInjections[key]) {
          groupedInjections[key] = [];
        }
        groupedInjections[key].push(injection);
      });

      const statuses: InsuranceStatus[] = [];
      const newAlerts: InsuranceAlert[] = [];

      // Analyze each treatment group
      Object.entries(groupedInjections).forEach(([key, injectionGroup]) => {
        const [eye, drug, disease] = key.split('-') as [string, string, string];
        
        // Sort by date
        injectionGroup.sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());
        
        const validationResult = {
          isValid: injectionGroup.length <= 14,
          maxDoses: 14,
          details: 'Standard insurance limit',
          message: injectionGroup.length > 14 ? 'Exceeded insurance limit' : 'Within insurance limit'
        };

        const currentDose = injectionGroup.length;
        const maxDoses = validationResult.maxDoses;
        const remainingDoses = Math.max(0, maxDoses - currentDose);
        const percentage = Math.min(100, (currentDose / maxDoses) * 100);

        // Calculate average interval
        let averageInterval = 0;
        if (injectionGroup.length > 1) {
          const intervals: number[] = [];
          for (let i = 1; i < injectionGroup.length; i++) {
            const prevDate = new Date(injectionGroup[i - 1].injection_date);
            const currDate = new Date(injectionGroup[i].injection_date);
            intervals.push(
              Math.ceil((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
            );
          }
          averageInterval = Math.round(
            intervals.reduce((a, b) => a + b, 0) / intervals.length
          );
        }

        // Calculate days since last injection
        const lastInjection = injectionGroup[injectionGroup.length - 1];
        const lastInjectionDate = new Date(lastInjection.injection_date);
        const daysSinceLastInjection = Math.ceil(
          (new Date().getTime() - lastInjectionDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Estimate end date based on average interval
        let estimatedEndDate: string | undefined;
        if (averageInterval > 0 && remainingDoses > 0) {
          const endDate = new Date(lastInjectionDate);
          endDate.setDate(endDate.getDate() + (averageInterval * remainingDoses));
          estimatedEndDate = endDate.toISOString();
        }

        // Determine status
        let status: InsuranceStatus['status'] = 'safe';
        if (!validationResult.isValid) {
          status = 'exceeded';
        } else if (percentage >= 90) {
          status = 'critical';
        } else if (percentage >= 75) {
          status = 'warning';
        }

        statuses.push({
          eye: eye as 'OS' | 'OD',
          drug,
          disease,
          currentDose,
          maxDoses,
          remainingDoses,
          percentage,
          status,
          validationResult,
          lastInjectionDate: lastInjection.injection_date,
          daysSinceLastInjection,
          estimatedEndDate,
          averageInterval
        });

        // Generate alerts
        if (status === 'exceeded') {
          newAlerts.push({
            type: 'danger',
            title: `${eye === 'OS' ? '좌안' : '우안'} 보험 한도 초과`,
            message: `${drug} ${currentDose}회 시행 (한도: ${maxDoses}회). 심사 거부 위험이 있습니다.`,
            action: '심사 서류 준비'
          });
        } else if (status === 'critical') {
          newAlerts.push({
            type: 'warning',
            title: `${eye === 'OS' ? '좌안' : '우안'} 보험 한도 임박`,
            message: `${drug} ${remainingDoses}회 남음. 치료 계획 재검토가 필요합니다.`,
            action: '대체 약물 검토'
          });
        } else if (status === 'warning' && remainingDoses <= 3) {
          newAlerts.push({
            type: 'info',
            title: `${eye === 'OS' ? '좌안' : '우안'} 주의 필요`,
            message: `${drug} ${remainingDoses}회 남음. 향후 치료 계획을 준비하세요.`,
            action: '진료 기록 정리'
          });
        }

        // Check for interval violations (OZURDEX)
        if (drug === 'OZURDEX' && injectionGroup.length > 1) {
          const lastInterval = daysSinceLastInjection;
          if (lastInterval < 90) {
            newAlerts.push({
              type: 'danger',
              title: 'OZURDEX 최소 간격 위반',
              message: `마지막 주사 후 ${lastInterval}일 경과 (최소 90일 필요)`,
              action: '주사 일정 조정'
            });
          }
        }
      });

      setInsuranceStatuses(statuses);
      setAlerts(newAlerts);
    } catch (error) {
      console.error('Error analyzing insurance status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: InsuranceStatus['status']): string => {
    switch (status) {
      case 'safe': return 'text-green-600';
      case 'warning': return 'text-amber-600';
      case 'critical': return 'text-orange-600';
      case 'exceeded': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: InsuranceStatus['status']) => {
    switch (status) {
      case 'safe': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-600" />;
      case 'critical': return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'exceeded': return <XCircle className="h-5 w-5 text-red-600" />;
      default: return null;
    }
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>보험 심사 추적</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (insuranceStatuses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>보험 심사 추적</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Shield className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>보험 심사 대상 치료가 없습니다</p>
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
            <CardTitle>보험 심사 추적</CardTitle>
            <CardDescription>
              {patient.name} ({patient.chart_number}) 
              {patient.is_protected && (
                <Badge variant="secondary" className="ml-2">보호환자</Badge>
              )}
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={() => onDocumentGenerate?.('insurance-report')}
          >
            <FileText className="h-4 w-4 mr-2" />
            심사 서류
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Alerts */}
        {showAlerts && alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <Alert key={index} variant={alert.type === 'danger' ? 'destructive' : 'default'}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{alert.title}</AlertTitle>
                <AlertDescription>
                  <div className="flex items-center justify-between">
                    <span>{alert.message}</span>
                    {alert.action && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="ml-4"
                        onClick={() => onDocumentGenerate?.(alert.action)}
                      >
                        {alert.action}
                      </Button>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Insurance status cards */}
        <div className="space-y-4">
          {insuranceStatuses.map((status, index) => (
            <div
              key={index}
              className="border rounded-lg p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Eye className={`h-5 w-5 ${
                    status.eye === 'OS' ? 'text-blue-600' : 'text-green-600'
                  }`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">
                        {status.eye === 'OS' ? '좌안' : '우안'}
                      </span>
                      <Badge>{status.drug}</Badge>
                      <Badge variant="outline">{status.disease}</Badge>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      마지막 주사: {formatDate(status.lastInjectionDate!)} 
                      ({status.daysSinceLastInjection}일 전)
                    </div>
                  </div>
                </div>
                {getStatusIcon(status.status)}
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className={getStatusColor(status.status)}>
                    {status.currentDose} / {status.maxDoses}회 사용
                  </span>
                  <span className="text-gray-500">
                    {status.remainingDoses}회 남음
                  </span>
                </div>
                <Progress 
                  value={status.percentage} 
                  className={`h-2 ${
                    status.status === 'exceeded' ? 'bg-red-100' :
                    status.status === 'critical' ? 'bg-orange-100' :
                    status.status === 'warning' ? 'bg-amber-100' : ''
                  }`}
                />
              </div>

              {/* Validation details */}
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 p-0 h-auto"
                    onClick={() => setExpandedDetails(!expandedDetails)}
                  >
                    <span className="text-sm text-blue-600 hover:underline">
                      상세 정보 {expandedDetails ? '접기' : '보기'}
                    </span>
                    {expandedDetails ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 pt-3 border-t">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">평균 주사 간격:</span>
                      <span className="ml-2 font-medium">
                        {status.averageInterval || '-'}일
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">예상 종료일:</span>
                      <span className="ml-2 font-medium">
                        {status.estimatedEndDate ? formatDate(status.estimatedEndDate) : '-'}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">심사 기준:</span>
                      <div className="mt-1 p-2 bg-gray-50 rounded text-xs">
                        {status.validationResult.details}
                      </div>
                    </div>
                    {!status.validationResult.isValid && (
                      <div className="col-span-2">
                        <Alert variant="destructive">
                          <AlertDescription className="text-xs">
                            {status.validationResult.message}
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ))}
        </div>

        {/* Insurance rules reference */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Info className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium">보험 급여 기준 안내</span>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            <p>• 대부분 약물: 2년간 최대 14회 (초기 3-5회 + 추가 9-11회)</p>
            <p>• OZURDEX: 2년간 최대 7회 (최소 90일 간격)</p>
            <p>• 보호환자: 보험 기준과 무관하게 치료 가능</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}