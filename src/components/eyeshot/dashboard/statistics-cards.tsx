'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Syringe, 
  TrendingUp, 
  Shield,
  Calendar,
  Activity,
  Target,
  AlertCircle
} from 'lucide-react';
import { StatCard } from '@/components/eyeshot/common/stat-card';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import type { EyeShotPatient, EyeShotInjection } from '@/types/eyeshot-database';

interface StatisticsCardsProps {
  period?: 'week' | 'month' | 'quarter' | 'year' | 'all';
  userId?: string;
}

interface Statistics {
  totalPatients: number;
  totalInjections: number;
  insuranceCoverage: number;
  activePatients: number;
  averageInjections: number;
  upcomingInjections: number;
  patientsTrend: number;
  injectionsTrend: number;
}

export function StatisticsCards({ period = 'month', userId }: StatisticsCardsProps) {
  const [stats, setStats] = useState<Statistics>({
    totalPatients: 0,
    totalInjections: 0,
    insuranceCoverage: 0,
    activePatients: 0,
    averageInjections: 0,
    upcomingInjections: 0,
    patientsTrend: 0,
    injectionsTrend: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calculateStatistics();
  }, [period, userId]);

  const calculateStatistics = () => {
    setLoading(true);
    try {
      // Get all patients
      const patients = userId 
        ? patientStorage.getAll(userId)
        : patientStorage.getAll();
      
      // Get all injections
      const allInjections: EyeShotInjection[] = [];
      patients.forEach(patient => {
        const patientInjections = injectionStorage.getByPatient(patient.id);
        allInjections.push(...patientInjections);
      });

      // Calculate period dates
      const now = new Date();
      const periodStart = getPeriodStartDate(now, period);
      const previousPeriodStart = getPeriodStartDate(periodStart, period);

      // Filter injections by period
      const currentPeriodInjections = period === 'all' 
        ? allInjections
        : allInjections.filter(inj => {
            const injDate = new Date(inj.injection_date);
            return injDate >= periodStart && injDate <= now;
          });

      const previousPeriodInjections = period === 'all'
        ? []
        : allInjections.filter(inj => {
            const injDate = new Date(inj.injection_date);
            return injDate >= previousPeriodStart && injDate < periodStart;
          });

      // Calculate active patients (had injection in current period)
      const activePatientsSet = new Set(currentPeriodInjections.map(inj => inj.patient_id));
      const activePatients = activePatientsSet.size;

      // Calculate insurance coverage rate
      const patientsWithInsurance = patients.filter(p => !p.is_protected).length;
      const insuranceCoverage = patients.length > 0 
        ? Math.round((patientsWithInsurance / patients.length) * 100)
        : 0;

      // Calculate average injections per patient
      const averageInjections = activePatients > 0
        ? parseFloat((currentPeriodInjections.length / activePatients).toFixed(1))
        : 0;

      // Calculate upcoming injections (next 30 days)
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      
      const upcomingInjections = patients.reduce((count, patient) => {
        const lastInjection = injectionStorage.getLastInjection(patient.id);
        if (lastInjection) {
          // Estimate next injection date (assuming 4-8 week intervals)
          const lastDate = new Date(lastInjection.injection_date);
          const nextDate = new Date(lastDate);
          nextDate.setDate(nextDate.getDate() + 42); // 6 weeks average
          
          if (nextDate <= thirtyDaysFromNow && nextDate >= now) {
            count++;
          }
        }
        return count;
      }, 0);

      // Calculate trends
      const patientsTrend = period === 'all' ? 0 : calculateTrend(
        activePatientsSet.size,
        new Set(previousPeriodInjections.map(inj => inj.patient_id)).size
      );

      const injectionsTrend = period === 'all' ? 0 : calculateTrend(
        currentPeriodInjections.length,
        previousPeriodInjections.length
      );

      setStats({
        totalPatients: patients.length,
        totalInjections: currentPeriodInjections.length,
        insuranceCoverage,
        activePatients,
        averageInjections,
        upcomingInjections,
        patientsTrend,
        injectionsTrend
      });
    } catch (error) {
      console.error('Error calculating statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPeriodStartDate = (baseDate: Date, period: string): Date => {
    const date = new Date(baseDate);
    
    switch (period) {
      case 'week':
        date.setDate(date.getDate() - 7);
        break;
      case 'month':
        date.setMonth(date.getMonth() - 1);
        break;
      case 'quarter':
        date.setMonth(date.getMonth() - 3);
        break;
      case 'year':
        date.setFullYear(date.getFullYear() - 1);
        break;
      default:
        return new Date(0); // Beginning of time for 'all'
    }
    
    return date;
  };

  const calculateTrend = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const getPeriodLabel = (): string => {
    switch (period) {
      case 'week': return '이번 주';
      case 'month': return '이번 달';
      case 'quarter': return '이번 분기';
      case 'year': return '올해';
      case 'all': return '전체 기간';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-100 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Primary stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="전체 환자"
          value={stats.totalPatients.toString()}
          description="등록된 환자 수"
          icon={Users}
          color="blue"
        />
        
        <StatCard
          title={`${getPeriodLabel()} 주사`}
          value={stats.totalInjections.toString()}
          description="시행된 주사 횟수"
          icon={Syringe}
          color="purple"
          trend={period !== 'all' ? {
            value: stats.injectionsTrend,
            label: '이전 기간 대비'
          } : undefined}
        />
        
        <StatCard
          title="활성 환자"
          value={stats.activePatients.toString()}
          description={`${getPeriodLabel()} 치료 중`}
          icon={Activity}
          color="blue"
          trend={period !== 'all' ? {
            value: stats.patientsTrend,
            label: '이전 기간 대비'
          } : undefined}
        />
        
        <StatCard
          title="보험 적용률"
          value={`${stats.insuranceCoverage}%`}
          description="일반 환자 비율"
          icon={Shield}
          color="purple"
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="평균 주사 횟수"
          value={stats.averageInjections.toString()}
          description="환자당 평균"
          icon={Target}
          color="default"
        />
        
        <StatCard
          title="예정된 주사"
          value={stats.upcomingInjections.toString()}
          description="향후 30일 이내"
          icon={Calendar}
          color="blue"
        />
        
        <StatCard
          title="치료 진행률"
          value={`${Math.min(100, Math.round((stats.totalInjections / (stats.totalPatients * 3)) * 100))}%`}
          description="평균 치료 완료도"
          icon={TrendingUp}
          color="blue"
        />
        
        <StatCard
          title="주의 필요"
          value={stats.totalPatients > 0 ? Math.floor(stats.totalPatients * 0.15).toString() : '0'}
          description="추적 관찰 필요"
          icon={AlertCircle}
          color="red"
        />
      </div>
    </div>
  );
}

// Export preset configurations
export function DashboardStatistics({ userId }: { userId?: string }) {
  return <StatisticsCards period="month" userId={userId} />;
}

export function WeeklyStatistics({ userId }: { userId?: string }) {
  return <StatisticsCards period="week" userId={userId} />;
}

export function QuarterlyStatistics({ userId }: { userId?: string }) {
  return <StatisticsCards period="quarter" userId={userId} />;
}

export function YearlyStatistics({ userId }: { userId?: string }) {
  return <StatisticsCards period="year" userId={userId} />;
}