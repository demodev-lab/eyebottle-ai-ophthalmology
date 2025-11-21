'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Eye, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Filter,
  Info,
  Shield,
  AlertCircle,
  CheckCircle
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import type { EyeShotInjection, EyeShotPatient } from '@/types/eyeshot-database';
import { cn } from '@/lib/utils';

interface BilateralTimelineProps {
  patient: EyeShotPatient;
  height?: number;
  showControls?: boolean;
  onInjectionClick?: (injection: EyeShotInjection) => void;
  onInjectionEdit?: (injection: EyeShotInjection) => void;
  onInjectionDelete?: (injection: EyeShotInjection) => void;
}

interface TimelineData {
  leftEye: EyeShotInjection[];
  rightEye: EyeShotInjection[];
  startDate: Date;
  endDate: Date;
  totalDays: number;
}

interface TimelineStatistics {
  totalInjections: number;
  rightEyeCount: number;
  leftEyeCount: number;
  averageInterval: number;
  lastInjectionDate: string | null;
  drugDistribution: Record<string, number>;
}

// 약물별 색상 정의
const DRUG_COLORS: Record<string, string> = {
  AV: '#10b981',    // emerald-500 - 아바스틴
  EY: '#8b5cf6',    // violet-500 - 아일리아 2mg
  E8: '#7c3aed',    // violet-600 - 아일리아 8mg
  LT: '#3b82f6',    // blue-500 - 루센티스
  BS: '#2563eb',    // blue-600 - 루센비에스
  BO: '#f97316',    // orange-500 - 비오뷰
  VB: '#6366f1',    // indigo-500 - 바비스모
  OZ: '#ec4899',    // pink-500 - 오저덱스
  TA: '#f59e0b'     // amber-500 - 트리암시놀론
};

// 약물 이름 매핑
const DRUG_NAMES: Record<string, string> = {
  AV: '아바스틴',
  EY: '아일리아',
  E8: '아일리아HD',
  LT: '루센티스',
  BS: '루센비에스',
  BO: '비오뷰',
  VB: '바비스모',
  OZ: '오저덱스',
  TA: 'TA'
};

// 질환 이름 매핑
const DISEASE_LABELS: Record<string, string> = {
  AMD: '황반변성',
  DME: '당뇨황반부종',
  BRVO: '망막정맥분지폐쇄',
  CRVO: '망막중심정맥폐쇄',
  mCNV: '근시성 맥락막신생혈관',
  UVEITIS: '포도막염'
};

// 보험 상태별 아이콘과 색상
const getInsuranceIcon = (type: string) => {
  switch (type) {
    case 'covered':
      return { icon: CheckCircle, color: 'text-green-600', label: '급여' };
    case 'special':
      return { icon: AlertCircle, color: 'text-orange-600', label: '특례' };
    case 'uncovered':
      return { icon: Shield, color: 'text-red-600', label: '비급여' };
    default:
      return { icon: Info, color: 'text-gray-600', label: '미확인' };
  }
};

export function BilateralTimeline({ 
  patient, 
  height = 500,
  showControls = true,
  onInjectionClick,
  onInjectionEdit,
  onInjectionDelete 
}: BilateralTimelineProps) {
  const [timelineData, setTimelineData] = useState<TimelineData | null>(null);
  const [statistics, setStatistics] = useState<TimelineStatistics | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedInjection, setSelectedInjection] = useState<EyeShotInjection | null>(null);
  const [filterDrug, setFilterDrug] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimelineData();
  }, [patient.id]);

  const loadTimelineData = () => {
    setLoading(true);
    try {
      const injections = injectionStorage.getByPatient(patient.id);
      
      if (injections.length === 0) {
        setTimelineData(null);
        setStatistics(null);
        setLoading(false);
        return;
      }

      // Sort by date
      injections.sort((a, b) => new Date(a.injection_date).getTime() - new Date(b.injection_date).getTime());

      // Separate by eye
      const leftEye = injections.filter(inj => inj.injection_eye === 'OS');
      const rightEye = injections.filter(inj => inj.injection_eye === 'OD');

      // Calculate date range
      const dates = injections.map(inj => new Date(inj.injection_date));
      const startDate = new Date(Math.min(...dates.map(d => d.getTime())));
      const endDate = new Date(Math.max(...dates.map(d => d.getTime())));
      
      // Add padding to date range
      startDate.setDate(startDate.getDate() - 30);
      endDate.setDate(endDate.getDate() + 30);

      const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

      setTimelineData({
        leftEye,
        rightEye,
        startDate,
        endDate,
        totalDays
      });

      // Calculate statistics
      const stats = calculateStatistics(injections);
      setStatistics(stats);
    } catch (error) {
      console.error('Error loading timeline data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (injections: EyeShotInjection[]): TimelineStatistics => {
    const rightEyeInjections = injections.filter(i => i.injection_eye === 'OD');
    const leftEyeInjections = injections.filter(i => i.injection_eye === 'OS');
    
    // Calculate average interval
    let totalInterval = 0;
    let intervalCount = 0;
    
    [...rightEyeInjections, ...leftEyeInjections].forEach((injections, index, array) => {
      if (index > 0) {
        const prevDate = new Date(array[index - 1].injection_date);
        const currDate = new Date(injections.injection_date);
        const interval = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        totalInterval += interval;
        intervalCount++;
      }
    });

    // Drug distribution
    const drugDistribution: Record<string, number> = {};
    injections.forEach(inj => {
      drugDistribution[inj.drug_type] = (drugDistribution[inj.drug_type] || 0) + 1;
    });

    // Last injection date
    const lastInjection = injections[injections.length - 1];

    return {
      totalInjections: injections.length,
      rightEyeCount: rightEyeInjections.length,
      leftEyeCount: leftEyeInjections.length,
      averageInterval: intervalCount > 0 ? Math.round(totalInterval / intervalCount) : 0,
      lastInjectionDate: lastInjection ? lastInjection.injection_date : null,
      drugDistribution
    };
  };

  const filteredData = useMemo(() => {
    if (!timelineData || filterDrug === 'all') return timelineData;

    return {
      ...timelineData,
      leftEye: timelineData.leftEye.filter(inj => inj.drug_type === filterDrug),
      rightEye: timelineData.rightEye.filter(inj => inj.drug_type === filterDrug)
    };
  }, [timelineData, filterDrug]);

  const calculatePosition = (date: Date): number => {
    if (!timelineData) return 0;
    
    const daysSinceStart = Math.floor(
      (new Date(date).getTime() - timelineData.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    return (daysSinceStart / timelineData.totalDays) * 100;
  };

  const calculateInterval = (injection: EyeShotInjection, nextInjection?: EyeShotInjection): number | null => {
    if (!nextInjection) return null;
    
    const current = new Date(injection.injection_date);
    const next = new Date(nextInjection.injection_date);
    const days = Math.floor((next.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
    const weeks = Math.round(days / 7);
    
    return weeks;
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getMonthMarkers = (): { position: number; label: string }[] => {
    if (!timelineData) return [];
    
    const markers = [];
    const current = new Date(timelineData.startDate);
    
    while (current <= timelineData.endDate) {
      markers.push({
        position: calculatePosition(current),
        label: current.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short' })
      });
      current.setMonth(current.getMonth() + 1);
    }
    
    return markers;
  };

  const uniqueDrugs = useMemo(() => {
    if (!timelineData) return [];
    const drugs = new Set([
      ...timelineData.leftEye.map(inj => inj.drug_type),
      ...timelineData.rightEye.map(inj => inj.drug_type)
    ]);
    return Array.from(drugs);
  }, [timelineData]);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev * 1.5, 5));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev / 1.5, 0.5));
  const handleReset = () => {
    setZoomLevel(1);
    setSelectedInjection(null);
    setFilterDrug('all');
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>치료 타임라인</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 bg-gray-100 animate-pulse rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  if (!timelineData || !statistics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>치료 타임라인</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>아직 주사 기록이 없습니다</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900">{statistics.totalInjections}</div>
            <p className="text-sm text-gray-500">총 주사 횟수</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{statistics.rightEyeCount}</div>
            <p className="text-sm text-gray-500">우안(OD)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{statistics.leftEyeCount}</div>
            <p className="text-sm text-gray-500">좌안(OS)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{statistics.averageInterval}</div>
            <p className="text-sm text-gray-500">평균 간격(주)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm font-medium text-gray-900">
              {statistics.lastInjectionDate ? formatDate(statistics.lastInjectionDate) : '-'}
            </div>
            <p className="text-sm text-gray-500">최근 주사일</p>
          </CardContent>
        </Card>
      </div>

      {/* Timeline Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>치료 타임라인</CardTitle>
              <CardDescription>
                {patient.name} ({patient.chart_number})
              </CardDescription>
            </div>
            
            {showControls && (
              <div className="flex items-center gap-2">
                {/* Drug filter */}
                {uniqueDrugs.length > 1 && (
                  <div className="flex gap-1">
                    <Button
                      variant={filterDrug === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilterDrug('all')}
                    >
                      전체
                    </Button>
                    {uniqueDrugs.map(drug => (
                      <Button
                        key={drug}
                        variant={filterDrug === drug ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterDrug(drug)}
                        style={{
                          backgroundColor: filterDrug === drug ? DRUG_COLORS[drug] : undefined,
                          borderColor: DRUG_COLORS[drug]
                        }}
                      >
                        {drug}
                      </Button>
                    ))}
                  </div>
                )}
                
                {/* Zoom controls */}
                <div className="flex gap-1 ml-2">
                  <Button size="icon" variant="outline" onClick={handleZoomOut}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={handleZoomIn}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={handleReset}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <div 
            className="relative overflow-x-auto"
            style={{ height: `${height}px` }}
          >
            <div 
              className="relative min-w-full"
              style={{ 
                width: `${100 * zoomLevel}%`
              }}
            >
              {/* Month markers */}
              <div className="absolute top-0 left-0 right-0 h-8 border-b">
                {getMonthMarkers().map((marker, index) => (
                  <div
                    key={index}
                    className="absolute text-xs text-gray-500"
                    style={{ left: `${marker.position}%` }}
                  >
                    <div className="relative -left-1/2">
                      {marker.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Center divider line */}
              <div className="absolute top-12 bottom-0 left-1/2 w-0.5 bg-gray-300" />

              {/* Bilateral Timeline Layout */}
              <div className="grid grid-cols-2 gap-0 mt-12" style={{ height: `${height - 50}px` }}>
                {/* Right Eye (OD) - Left Side */}
                <div className="relative pr-4">
                  <div className="absolute top-4 right-4 flex items-center justify-end gap-2">
                    <Badge variant="secondary" className="bg-green-50">
                      {filteredData?.rightEye.length || 0}회
                    </Badge>
                    <Eye className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium">우안(OD)</span>
                  </div>
                  
                  <div className="relative mt-16 h-full">
                    <TooltipProvider>
                      {filteredData?.rightEye.map((injection, index) => {
                        const nextInjection = filteredData.rightEye[index + 1];
                        const interval = calculateInterval(injection, nextInjection);
                        const insurance = getInsuranceIcon(injection.insurance_type);
                        const position = calculatePosition(new Date(injection.injection_date));
                        
                        return (
                          <div key={injection.id}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className="absolute right-0 cursor-pointer group"
                                  style={{ 
                                    top: `${position}%`,
                                    transform: 'translateY(-50%)'
                                  }}
                                  onClick={() => {
                                    setSelectedInjection(injection);
                                    onInjectionClick?.(injection);
                                  }}
                                >
                                  {/* Connection line to next injection */}
                                  {nextInjection && (
                                    <div 
                                      className="absolute right-16 top-1/2 w-0.5 bg-gray-300"
                                      style={{
                                        height: `${calculatePosition(new Date(nextInjection.injection_date)) - position}%`,
                                        transform: 'translateY(-50%)'
                                      }}
                                    />
                                  )}
                                  
                                  {/* Injection card */}
                                  <div className="flex items-center gap-2 bg-white border-2 rounded-lg p-2 shadow-sm hover:shadow-md transition-shadow"
                                       style={{ borderColor: DRUG_COLORS[injection.drug_type] }}>
                                    <insurance.icon className={cn("h-4 w-4", insurance.color)} />
                                    <div className="text-right">
                                      <div className="font-semibold text-sm">{injection.drug_type} #{injection.dose_number}</div>
                                      <div className="text-xs text-gray-500">{DISEASE_LABELS[injection.disease]}</div>
                                    </div>
                                    <div 
                                      className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
                                      style={{ backgroundColor: DRUG_COLORS[injection.drug_type] }}
                                    />
                                  </div>
                                  
                                  {/* Interval label */}
                                  {interval && (
                                    <div className="absolute -bottom-5 right-0 text-xs text-gray-500 whitespace-nowrap">
                                      {interval}주 간격
                                    </div>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="space-y-1">
                                  <div className="font-semibold">{formatDate(injection.injection_date)}</div>
                                  <div className="text-sm">{DRUG_NAMES[injection.drug_type]} - {injection.dose_number}회차</div>
                                  <div className="text-sm">{DISEASE_LABELS[injection.disease]}</div>
                                  <div className="text-sm">{insurance.label}</div>
                                  {injection.notes && (
                                    <div className="text-xs text-gray-500 pt-1 border-t">
                                      {injection.notes}
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        );
                      })}
                    </TooltipProvider>
                  </div>
                </div>

                {/* Left Eye (OS) - Right Side */}
                <div className="relative pl-4">
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="text-sm font-medium">좌안(OS)</span>
                    <Eye className="h-5 w-5 text-blue-600" />
                    <Badge variant="secondary" className="bg-blue-50">
                      {filteredData?.leftEye.length || 0}회
                    </Badge>
                  </div>
                  
                  <div className="relative mt-16 h-full">
                    <TooltipProvider>
                      {filteredData?.leftEye.map((injection, index) => {
                        const nextInjection = filteredData.leftEye[index + 1];
                        const interval = calculateInterval(injection, nextInjection);
                        const insurance = getInsuranceIcon(injection.insurance_type);
                        const position = calculatePosition(new Date(injection.injection_date));
                        
                        return (
                          <div key={injection.id}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className="absolute left-0 cursor-pointer group"
                                  style={{ 
                                    top: `${position}%`,
                                    transform: 'translateY(-50%)'
                                  }}
                                  onClick={() => {
                                    setSelectedInjection(injection);
                                    onInjectionClick?.(injection);
                                  }}
                                >
                                  {/* Connection line to next injection */}
                                  {nextInjection && (
                                    <div 
                                      className="absolute left-16 top-1/2 w-0.5 bg-gray-300"
                                      style={{
                                        height: `${calculatePosition(new Date(nextInjection.injection_date)) - position}%`,
                                        transform: 'translateY(-50%)'
                                      }}
                                    />
                                  )}
                                  
                                  {/* Injection card */}
                                  <div className="flex items-center gap-2 bg-white border-2 rounded-lg p-2 shadow-sm hover:shadow-md transition-shadow"
                                       style={{ borderColor: DRUG_COLORS[injection.drug_type] }}>
                                    <div 
                                      className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
                                      style={{ backgroundColor: DRUG_COLORS[injection.drug_type] }}
                                    />
                                    <div className="text-left">
                                      <div className="font-semibold text-sm">{injection.drug_type} #{injection.dose_number}</div>
                                      <div className="text-xs text-gray-500">{DISEASE_LABELS[injection.disease]}</div>
                                    </div>
                                    <insurance.icon className={cn("h-4 w-4", insurance.color)} />
                                  </div>
                                  
                                  {/* Interval label */}
                                  {interval && (
                                    <div className="absolute -bottom-5 left-0 text-xs text-gray-500 whitespace-nowrap">
                                      {interval}주 간격
                                    </div>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="space-y-1">
                                  <div className="font-semibold">{formatDate(injection.injection_date)}</div>
                                  <div className="text-sm">{DRUG_NAMES[injection.drug_type]} - {injection.dose_number}회차</div>
                                  <div className="text-sm">{DISEASE_LABELS[injection.disease]}</div>
                                  <div className="text-sm">{insurance.label}</div>
                                  {injection.notes && (
                                    <div className="text-xs text-gray-500 pt-1 border-t">
                                      {injection.notes}
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        );
                      })}
                    </TooltipProvider>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 py-4 bg-white border-t">
                {Object.entries(DRUG_COLORS).map(([drug, color]) => {
                  const count = (filteredData?.leftEye.filter(i => i.drug_type === drug).length || 0) +
                               (filteredData?.rightEye.filter(i => i.drug_type === drug).length || 0);
                  
                  if (count === 0) return null;
                  
                  return (
                    <div key={drug} className="flex items-center gap-1">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs">{DRUG_NAMES[drug]} ({count})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected injection details */}
          {selectedInjection && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold">선택된 주사 정보</h4>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <div>날짜: {formatDate(selectedInjection.injection_date)}</div>
                    <div>눈: {selectedInjection.injection_eye === 'OS' ? '좌안' : '우안'}</div>
                    <div>약물: {DRUG_NAMES[selectedInjection.drug_type]}</div>
                    <div>질환: {DISEASE_LABELS[selectedInjection.disease]}</div>
                    <div>회차: {selectedInjection.dose_number}회</div>
                    <div>보험: {getInsuranceIcon(selectedInjection.insurance_type).label}</div>
                    {selectedInjection.notes && (
                      <div className="col-span-2">메모: {selectedInjection.notes}</div>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onInjectionEdit?.(selectedInjection)}
                    >
                      수정
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onInjectionDelete?.(selectedInjection)}
                    >
                      삭제
                    </Button>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedInjection(null)}
                >
                  닫기
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}