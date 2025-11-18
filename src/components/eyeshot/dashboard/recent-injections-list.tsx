'use client';

import { useState, useEffect } from 'react';
import { 
  Syringe, 
  User, 
  Calendar, 
  ChevronRight,
  Clock,
  Eye,
  AlertCircle,
  Filter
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
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import type { EyeShotInjection, EyeShotPatient } from '@/types/eyeshot-database';

interface RecentInjectionsListProps {
  limit?: number;
  userId?: string;
  showFilters?: boolean;
  onInjectionClick?: (injection: EyeShotInjection, patient: EyeShotPatient) => void;
}

interface EnhancedInjection extends EyeShotInjection {
  patient: EyeShotPatient;
  daysAgo: number;
}

const DRUG_COLORS: Record<string, string> = {
  AVASTIN: 'bg-green-100 text-green-800',
  EYLEA: 'bg-purple-100 text-purple-800',
  LUCENTIS: 'bg-blue-100 text-blue-800',
  BEOVU: 'bg-orange-100 text-orange-800',
  VABYSMO: 'bg-indigo-100 text-indigo-800',
  OZURDEX: 'bg-pink-100 text-pink-800'
};

const DISEASE_LABELS: Record<string, string> = {
  AMD: '황반변성',
  DME: '당뇨황반부종',
  BRVO: '망막정맥분지폐쇄',
  CRVO: '망막중심정맥폐쇄',
  mCNV: '근시성 맥락막신생혈관',
  UVEITIS: '포도막염'
};

export function RecentInjectionsList({ 
  limit = 10, 
  userId,
  showFilters = false,
  onInjectionClick 
}: RecentInjectionsListProps) {
  const [injections, setInjections] = useState<EnhancedInjection[]>([]);
  const [filteredInjections, setFilteredInjections] = useState<EnhancedInjection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEye, setSelectedEye] = useState<'all' | 'left' | 'right'>('all');
  const [selectedDrug, setSelectedDrug] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    loadRecentInjections();
  }, [userId, limit]);

  useEffect(() => {
    applyFilters();
  }, [injections, selectedEye, selectedDrug, showAll]);

  const loadRecentInjections = () => {
    setLoading(true);
    try {
      // Get all patients
      const patients = userId 
        ? patientStorage.getAll(userId)
        : patientStorage.getAll();
      
      // Get all injections with patient info
      const allInjections: EnhancedInjection[] = [];
      const now = new Date();
      
      patients.forEach(patient => {
        const patientInjections = injectionStorage.getByPatient(patient.id);
        patientInjections.forEach(injection => {
          const injectionDate = new Date(injection.injection_date);
          const daysAgo = Math.floor((now.getTime() - injectionDate.getTime()) / (1000 * 60 * 60 * 24));
          
          allInjections.push({
            ...injection,
            patient,
            daysAgo
          });
        });
      });

      // Sort by date (most recent first)
      allInjections.sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());
      
      setInjections(allInjections);
    } catch (error) {
      console.error('Error loading recent injections:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...injections];

    // Filter by eye
    if (selectedEye !== 'all') {
      filtered = filtered.filter(inj => inj.injection_eye === (selectedEye === 'left' ? 'OS' : 'OD'));
    }

    // Filter by drug
    if (selectedDrug !== 'all') {
      filtered = filtered.filter(inj => inj.drug_type === selectedDrug);
    }

    // Apply limit if not showing all
    if (!showAll && limit) {
      filtered = filtered.slice(0, limit);
    }

    setFilteredInjections(filtered);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysAgoLabel = (daysAgo: number): string => {
    if (daysAgo === 0) return '오늘';
    if (daysAgo === 1) return '어제';
    if (daysAgo < 7) return `${daysAgo}일 전`;
    if (daysAgo < 30) return `${Math.floor(daysAgo / 7)}주 전`;
    if (daysAgo < 365) return `${Math.floor(daysAgo / 30)}개월 전`;
    return `${Math.floor(daysAgo / 365)}년 전`;
  };

  const getTimeColor = (daysAgo: number): string => {
    if (daysAgo === 0) return 'text-green-600';
    if (daysAgo <= 7) return 'text-blue-600';
    if (daysAgo <= 30) return 'text-gray-600';
    return 'text-gray-400';
  };

  const uniqueDrugs = Array.from(new Set(injections.map(inj => inj.drug_type)));

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            최근 주사 기록
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (injections.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            최근 주사 기록
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Syringe className="h-12 w-12 mx-auto mb-3 text-gray-300" />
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
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            최근 주사 기록
          </CardTitle>
          {injections.length > 0 && (
            <Badge variant="secondary">
              총 {injections.length}건
            </Badge>
          )}
        </div>
        {showFilters && (
          <div className="flex gap-2 mt-3">
            <Button
              variant={selectedEye === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedEye('all')}
            >
              전체
            </Button>
            <Button
              variant={selectedEye === 'left' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedEye('left')}
            >
              좌안
            </Button>
            <Button
              variant={selectedEye === 'right' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedEye('right')}
            >
              우안
            </Button>
            {uniqueDrugs.length > 1 && (
              <>
                <div className="w-px bg-gray-200" />
                <Button
                  variant={selectedDrug === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedDrug('all')}
                >
                  모든 약물
                </Button>
                {uniqueDrugs.map(drug => (
                  <Button
                    key={drug}
                    variant={selectedDrug === drug ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedDrug(drug)}
                  >
                    {drug}
                  </Button>
                ))}
              </>
            )}
          </div>
        )}
        <CardDescription>
          최근 {showAll ? '전체' : limit}건의 주사 기록
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filteredInjections.map((injection) => (
            <div
              key={injection.id}
              className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => onInjectionClick?.(injection, injection.patient)}
            >
              <div className="flex items-start gap-4">
                {/* Eye indicator */}
                <div className="flex flex-col items-center mt-1">
                  <Eye className={`h-5 w-5 ${injection.injection_eye === 'OS' ? 'text-blue-600' : 'text-green-600'}`} />
                  <span className="text-xs text-gray-500 mt-1">
                    {injection.injection_eye === 'OS' ? '좌' : '우'}
                  </span>
                </div>

                {/* Patient and injection info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="font-medium">{injection.patient.name}</span>
                    <span className="text-sm text-gray-500">
                      ({injection.patient.chart_number})
                    </span>
                    {injection.patient.is_protected && (
                      <Badge variant="secondary" className="text-xs">
                        보호
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 text-sm">
                    <Badge className={DRUG_COLORS[injection.drug_type] || 'bg-gray-100 text-gray-800'}>
                      {injection.drug_type}
                    </Badge>
                    <span className="text-gray-600">
                      {DISEASE_LABELS[injection.disease]}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">
                      {injection.dose_number}회차
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(injection.injection_date)}</span>
                    <span>{formatTime(injection.injection_date)}</span>
                  </div>

                  {injection.notes && (
                    <div className="flex items-start gap-2 mt-2">
                      <AlertCircle className="h-3 w-3 text-amber-500 mt-0.5" />
                      <p className="text-sm text-gray-600">{injection.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Time ago and arrow */}
              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium ${getTimeColor(injection.daysAgo)}`}>
                  {getDaysAgoLabel(injection.daysAgo)}
                </span>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>

        {/* Show more/less button */}
        {injections.length > limit && (
          <div className="mt-4 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? '간략히 보기' : `더 보기 (${injections.length - limit}건 더)`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Export preset configurations
export function DashboardRecentInjections({ userId }: { userId?: string }) {
  return <RecentInjectionsList limit={5} userId={userId} />;
}

export function DetailedRecentInjections({ userId, onInjectionClick }: { 
  userId?: string;
  onInjectionClick?: (injection: EyeShotInjection, patient: EyeShotPatient) => void;
}) {
  return (
    <RecentInjectionsList 
      limit={20} 
      userId={userId} 
      showFilters={true}
      onInjectionClick={onInjectionClick}
    />
  );
}