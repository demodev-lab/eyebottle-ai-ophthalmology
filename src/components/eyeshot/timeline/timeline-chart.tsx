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
  Info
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

interface TimelineChartProps {
  patient: EyeShotPatient;
  height?: number;
  showControls?: boolean;
  onInjectionClick?: (injection: EyeShotInjection) => void;
}

interface TimelineData {
  leftEye: EyeShotInjection[];
  rightEye: EyeShotInjection[];
  startDate: Date;
  endDate: Date;
  totalDays: number;
}

const DRUG_COLORS: Record<string, string> = {
  AVASTIN: '#10b981',    // emerald-500
  EYLEA: '#8b5cf6',      // violet-500
  LUCENTIS: '#3b82f6',   // blue-500
  BEOVU: '#f97316',      // orange-500
  VABYSMO: '#6366f1',    // indigo-500
  OZURDEX: '#ec4899'     // pink-500
};

const DISEASE_LABELS: Record<string, string> = {
  AMD: '황반변성',
  DME: '당뇨황반부종',
  BRVO: '망막정맥분지폐쇄',
  CRVO: '망막중심정맥폐쇄',
  mCNV: '근시성 맥락막신생혈관',
  UVEITIS: '포도막염'
};

export function TimelineChart({ 
  patient, 
  height = 400,
  showControls = true,
  onInjectionClick 
}: TimelineChartProps) {
  const [timelineData, setTimelineData] = useState<TimelineData | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [selectedInjection, setSelectedInjection] = useState<EyeShotInjection | null>(null);
  const [hoveredInjection, setHoveredInjection] = useState<EyeShotInjection | null>(null);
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
    } catch (error) {
      console.error('Error loading timeline data:', error);
    } finally {
      setLoading(false);
    }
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
    
    return days;
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 1.5, 5));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev / 1.5, 0.5));
  };

  const handleReset = () => {
    setZoomLevel(1);
    setOffsetX(0);
  };

  const handleExport = () => {
    // Export timeline as image or data
    console.log('Exporting timeline...');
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

  if (!timelineData) {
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>치료 타임라인</CardTitle>
            <CardDescription>
              {patient.name} ({patient.chart_number}) • 
              총 {filteredData?.leftEye.length || 0 + filteredData?.rightEye.length || 0}회 주사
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
              
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4" />
              </Button>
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
              width: `${100 * zoomLevel}%`,
              transform: `translateX(${offsetX}px)`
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

            {/* Left eye timeline */}
            <div className="absolute top-12 left-0 right-0 h-32">
              <div className="flex items-center mb-2">
                <Eye className="h-5 w-5 text-blue-600 mr-2" />
                <span className="text-sm font-medium">좌안</span>
                <Badge variant="secondary" className="ml-2">
                  {filteredData?.leftEye.length || 0}회
                </Badge>
              </div>
              
              <div className="relative h-20 bg-blue-50 rounded-lg">
                {/* Timeline line */}
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-blue-200" />
                
                {/* Injection markers */}
                <TooltipProvider>
                  {filteredData?.leftEye.map((injection, index) => {
                    const nextInjection = filteredData.leftEye[index + 1];
                    const interval = calculateInterval(injection, nextInjection);
                    
                    return (
                      <Tooltip key={injection.id}>
                        <TooltipTrigger asChild>
                          <div
                            className="absolute top-1/2 -translate-y-1/2 cursor-pointer"
                            style={{ 
                              left: `${calculatePosition(new Date(injection.injection_date))}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                            onClick={() => {
                              setSelectedInjection(injection);
                              onInjectionClick?.(injection);
                            }}
                            onMouseEnter={() => setHoveredInjection(injection)}
                            onMouseLeave={() => setHoveredInjection(null)}
                          >
                            <div 
                              className="w-4 h-4 rounded-full border-2 border-white shadow-lg transition-transform hover:scale-125"
                              style={{ backgroundColor: DRUG_COLORS[injection.drug_type] }}
                            />
                            <div className="text-[10px] text-center mt-1 font-medium">
                              {injection.dose_number}
                            </div>
                            {interval && (
                              <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 whitespace-nowrap">
                                {interval}일
                              </div>
                            )}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="space-y-1">
                            <div className="font-semibold">{formatDate(injection.injection_date)}</div>
                            <div className="text-sm">{injection.drug_type} - {injection.dose_number}회차</div>
                            <div className="text-sm">{DISEASE_LABELS[injection.disease]}</div>
                            {injection.notes && (
                              <div className="text-xs text-gray-500 pt-1 border-t">
                                {injection.notes}
                              </div>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </TooltipProvider>
              </div>
            </div>

            {/* Right eye timeline */}
            <div className="absolute top-48 left-0 right-0 h-32">
              <div className="flex items-center mb-2">
                <Eye className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-sm font-medium">우안</span>
                <Badge variant="secondary" className="ml-2">
                  {filteredData?.rightEye.length || 0}회
                </Badge>
              </div>
              
              <div className="relative h-20 bg-green-50 rounded-lg">
                {/* Timeline line */}
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-green-200" />
                
                {/* Injection markers */}
                <TooltipProvider>
                  {filteredData?.rightEye.map((injection, index) => {
                    const nextInjection = filteredData.rightEye[index + 1];
                    const interval = calculateInterval(injection, nextInjection);
                    
                    return (
                      <Tooltip key={injection.id}>
                        <TooltipTrigger asChild>
                          <div
                            className="absolute top-1/2 -translate-y-1/2 cursor-pointer"
                            style={{ 
                              left: `${calculatePosition(new Date(injection.injection_date))}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                            onClick={() => {
                              setSelectedInjection(injection);
                              onInjectionClick?.(injection);
                            }}
                            onMouseEnter={() => setHoveredInjection(injection)}
                            onMouseLeave={() => setHoveredInjection(null)}
                          >
                            <div 
                              className="w-4 h-4 rounded-full border-2 border-white shadow-lg transition-transform hover:scale-125"
                              style={{ backgroundColor: DRUG_COLORS[injection.drug_type] }}
                            />
                            <div className="text-[10px] text-center mt-1 font-medium">
                              {injection.dose_number}
                            </div>
                            {interval && (
                              <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 whitespace-nowrap">
                                {interval}일
                              </div>
                            )}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="space-y-1">
                            <div className="font-semibold">{formatDate(injection.injection_date)}</div>
                            <div className="text-sm">{injection.drug_type} - {injection.dose_number}회차</div>
                            <div className="text-sm">{DISEASE_LABELS[injection.disease]}</div>
                            {injection.notes && (
                              <div className="text-xs text-gray-500 pt-1 border-t">
                                {injection.notes}
                              </div>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </TooltipProvider>
              </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 py-4">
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
                    <span className="text-xs">{drug} ({count})</span>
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
                <div className="mt-2 space-y-1 text-sm">
                  <div>날짜: {formatDate(selectedInjection.injection_date)}</div>
                  <div>눈: {selectedInjection.injection_eye === 'OS' ? '좌안' : '우안'}</div>
                  <div>약물: {selectedInjection.drug_type}</div>
                  <div>질환: {DISEASE_LABELS[selectedInjection.disease]}</div>
                  <div>회차: {selectedInjection.dose_number}회</div>
                  {selectedInjection.notes && (
                    <div>메모: {selectedInjection.notes}</div>
                  )}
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
  );
}