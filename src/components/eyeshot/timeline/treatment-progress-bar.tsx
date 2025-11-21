'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp,
  Target,
  CheckCircle,
  AlertCircle,
  Activity,
  Eye,
  Calendar,
  BarChart3
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { insuranceValidator } from '@/lib/eyeshot/insurance-validator';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

interface TreatmentProgressBarProps {
  patient: EyeShotPatient;
  showDetails?: boolean;
}

interface TreatmentMetrics {
  totalInjections: number;
  leftEyeInjections: number;
  rightEyeInjections: number;
  treatmentDuration: number; // in days
  averageInterval: number; // in days
  complianceRate: number; // percentage
  insuranceProgress: {
    left: { current: number; required: number; percentage: number };
    right: { current: number; required: number; percentage: number };
  };
  treatmentPhase: 'loading' | 'induction' | 'maintenance' | 'extended';
  nextMilestone: number;
  recentTrend: 'improving' | 'stable' | 'worsening' | 'unknown';
}

const TREATMENT_PHASES = {
  loading: { label: '초기 치료', color: 'bg-blue-500', minDoses: 0, maxDoses: 3 },
  induction: { label: '유도 치료', color: 'bg-purple-500', minDoses: 4, maxDoses: 12 },
  maintenance: { label: '유지 치료', color: 'bg-green-500', minDoses: 13, maxDoses: 24 },
  extended: { label: '장기 치료', color: 'bg-amber-500', minDoses: 25, maxDoses: null }
};

const MILESTONES = [3, 6, 12, 24, 36, 48];

export function TreatmentProgressBar({ 
  patient,
  showDetails = true
}: TreatmentProgressBarProps) {
  const [metrics, setMetrics] = useState<TreatmentMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calculateMetrics();
  }, [patient.id]);

  const calculateMetrics = () => {
    setLoading(true);
    try {
      const injections = injectionStorage.getByPatient(patient.id);
      
      if (injections.length === 0) {
        setMetrics(null);
        setLoading(false);
        return;
      }

      // Sort by date
      injections.sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());

      // Separate by eye
      const leftEyeInjections = injections.filter(inj => inj.injection_eye === 'OS');
      const rightEyeInjections = injections.filter(inj => inj.injection_eye === 'OD');

      // Calculate treatment duration
      const firstDate = new Date(injections[0].injection_date);
      const lastDate = new Date(injections[injections.length - 1].injection_date);
      const treatmentDuration = Math.ceil(
        (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Calculate average interval
      let totalIntervals = 0;
      let intervalCount = 0;
      
      for (let i = 1; i < injections.length; i++) {
        const prevDate = new Date(injections[i - 1].injection_date);
        const currDate = new Date(injections[i].injection_date);
        const interval = Math.ceil(
          (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        totalIntervals += interval;
        intervalCount++;
      }
      
      const averageInterval = intervalCount > 0 ? Math.round(totalIntervals / intervalCount) : 0;

      // Calculate compliance rate (based on expected vs actual intervals)
      const expectedInterval = 42; // 6 weeks standard
      const complianceRate = averageInterval > 0 
        ? Math.min(100, Math.round((expectedInterval / averageInterval) * 100))
        : 100;

      // Calculate insurance progress
      const leftValidation = leftEyeInjections.length > 0
        ? insuranceValidator.checkDoseLimit(
            leftEyeInjections[leftEyeInjections.length - 1].disease,
            leftEyeInjections[leftEyeInjections.length - 1].drug_type,
            leftEyeInjections.length,
            0
          )
        : null;

      const rightValidation = rightEyeInjections.length > 0
        ? insuranceValidator.checkDoseLimit(
            rightEyeInjections[rightEyeInjections.length - 1].disease,
            rightEyeInjections[rightEyeInjections.length - 1].drug_type,
            rightEyeInjections.length,
            0
          )
        : null;

      const insuranceProgress = {
        left: {
          current: leftEyeInjections.length,
          required: 14,  // Default insurance limit
          percentage: Math.min(100, (leftEyeInjections.length / 14) * 100)
        },
        right: {
          current: rightEyeInjections.length,
          required: 14,  // Default insurance limit
          percentage: Math.min(100, (rightEyeInjections.length / 14) * 100)
        }
      };

      // Determine treatment phase
      const maxInjections = Math.max(leftEyeInjections.length, rightEyeInjections.length);
      let treatmentPhase: TreatmentMetrics['treatmentPhase'] = 'loading';
      
      if (maxInjections >= 25) {
        treatmentPhase = 'extended';
      } else if (maxInjections >= 13) {
        treatmentPhase = 'maintenance';
      } else if (maxInjections >= 4) {
        treatmentPhase = 'induction';
      }

      // Find next milestone
      const nextMilestone = MILESTONES.find(m => m > injections.length) || 
                           injections.length + 12;

      // Analyze recent trend (last 3 injections)
      let recentTrend: TreatmentMetrics['recentTrend'] = 'unknown';
      if (injections.length >= 3) {
        const recentInjections = injections.slice(-3);
        const intervals = [];
        
        for (let i = 1; i < recentInjections.length; i++) {
          const prevDate = new Date(recentInjections[i - 1].injection_date);
          const currDate = new Date(recentInjections[i].injection_date);
          intervals.push(
            Math.ceil((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
          );
        }

        const avgRecentInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        
        if (avgRecentInterval < 35) {
          recentTrend = 'worsening'; // Frequent injections
        } else if (avgRecentInterval > 56) {
          recentTrend = 'improving'; // Less frequent injections
        } else {
          recentTrend = 'stable';
        }
      }

      setMetrics({
        totalInjections: injections.length,
        leftEyeInjections: leftEyeInjections.length,
        rightEyeInjections: rightEyeInjections.length,
        treatmentDuration,
        averageInterval,
        complianceRate,
        insuranceProgress,
        treatmentPhase,
        nextMilestone,
        recentTrend
      });
    } catch (error) {
      console.error('Error calculating treatment metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: TreatmentMetrics['recentTrend']) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'stable': return <Activity className="h-4 w-4 text-blue-500" />;
      case 'worsening': return <AlertCircle className="h-4 w-4 text-amber-500" />;
      default: return null;
    }
  };

  const getPhaseInfo = (phase: TreatmentMetrics['treatmentPhase']) => {
    return TREATMENT_PHASES[phase];
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>치료 진행 상황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32 bg-gray-100 animate-pulse rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>치료 진행 상황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>치료 기록이 없습니다</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const phaseInfo = getPhaseInfo(metrics.treatmentPhase);
  const progressToNextMilestone = (metrics.totalInjections / metrics.nextMilestone) * 100;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>치료 진행 상황</CardTitle>
            <CardDescription>
              {patient.name} ({patient.chart_number})
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={phaseInfo.color}>
              {phaseInfo.label}
            </Badge>
            {getTrendIcon(metrics.recentTrend)}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Overall progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">전체 진행률</span>
            <span className="text-sm text-gray-600">
              {metrics.totalInjections}회 / 다음 목표: {metrics.nextMilestone}회
            </span>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative">
                  <Progress value={progressToNextMilestone} className="h-3" />
                  {/* Milestone markers */}
                  {MILESTONES.filter(m => m <= metrics.nextMilestone).map(milestone => (
                    <div
                      key={milestone}
                      className="absolute top-0 h-3 w-0.5 bg-gray-400"
                      style={{ left: `${(milestone / metrics.nextMilestone) * 100}%` }}
                    />
                  ))}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1">
                  <div>치료 기간: {metrics.treatmentDuration}일</div>
                  <div>평균 주사 간격: {metrics.averageInterval}일</div>
                  <div>순응도: {metrics.complianceRate}%</div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Eye-specific progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left eye */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">좌안</span>
              <Badge variant="outline" className="text-xs">
                {metrics.leftEyeInjections}회
              </Badge>
            </div>
            {metrics.leftEyeInjections > 0 ? (
              <>
                <Progress 
                  value={metrics.insuranceProgress.left.percentage} 
                  className="h-2"
                />
                <div className="text-xs text-gray-500">
                  보험 기준: {metrics.insuranceProgress.left.current} / {metrics.insuranceProgress.left.required}회
                  {metrics.insuranceProgress.left.percentage >= 100 && (
                    <Badge variant="destructive" className="ml-2 text-xs">
                      한도 도달
                    </Badge>
                  )}
                </div>
              </>
            ) : (
              <div className="text-xs text-gray-400">치료 기록 없음</div>
            )}
          </div>

          {/* Right eye */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">우안</span>
              <Badge variant="outline" className="text-xs">
                {metrics.rightEyeInjections}회
              </Badge>
            </div>
            {metrics.rightEyeInjections > 0 ? (
              <>
                <Progress 
                  value={metrics.insuranceProgress.right.percentage} 
                  className="h-2"
                />
                <div className="text-xs text-gray-500">
                  보험 기준: {metrics.insuranceProgress.right.current} / {metrics.insuranceProgress.right.required}회
                  {metrics.insuranceProgress.right.percentage >= 100 && (
                    <Badge variant="destructive" className="ml-2 text-xs">
                      한도 도달
                    </Badge>
                  )}
                </div>
              </>
            ) : (
              <div className="text-xs text-gray-400">치료 기록 없음</div>
            )}
          </div>
        </div>

        {/* Treatment metrics */}
        {showDetails && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {metrics.totalInjections}
              </div>
              <div className="text-xs text-gray-500">총 주사</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {metrics.averageInterval}일
              </div>
              <div className="text-xs text-gray-500">평균 간격</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {metrics.complianceRate}%
              </div>
              <div className="text-xs text-gray-500">순응도</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.treatmentDuration / 30)}개월
              </div>
              <div className="text-xs text-gray-500">치료 기간</div>
            </div>
          </div>
        )}

        {/* Treatment recommendations */}
        {metrics.recentTrend && showDetails && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start gap-2">
              <Target className="h-4 w-4 text-gray-600 mt-0.5" />
              <div className="text-sm">
                {metrics.recentTrend === 'improving' && (
                  <p className="text-green-700">
                    최근 주사 간격이 늘어나고 있어 치료 반응이 양호합니다.
                  </p>
                )}
                {metrics.recentTrend === 'stable' && (
                  <p className="text-blue-700">
                    안정적인 치료 패턴을 유지하고 있습니다.
                  </p>
                )}
                {metrics.recentTrend === 'worsening' && (
                  <p className="text-amber-700">
                    최근 주사 빈도가 증가하여 치료 계획 재검토가 필요할 수 있습니다.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}