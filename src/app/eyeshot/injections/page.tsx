'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { 
  Plus,
  Search,
  Filter,
  Eye,
  Syringe,
  ArrowLeft,
  FileText,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { InjectionForm } from '@/components/eyeshot/injections/injection-form';
import { injectionStorage } from '@/lib/eyeshot/injection-storage';
import { patientStorage } from '@/lib/eyeshot/patient-storage';
import type { EyeShotInjection, EyeShotPatient, DrugType } from '@/types/eyeshot-database';

function InjectionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();
  
  const [injections, setInjections] = useState<EyeShotInjection[]>([]);
  const [patients, setPatients] = useState<EyeShotPatient[]>([]);
  const [filteredInjections, setFilteredInjections] = useState<EyeShotInjection[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<string>('all');
  const [selectedDrug, setSelectedDrug] = useState<string>('all');
  const [selectedEye, setSelectedEye] = useState<string>('all');
  const [showInjectionForm, setShowInjectionForm] = useState(false);
  const [editingInjection, setEditingInjection] = useState<EyeShotInjection | null>(null);

  const preselectedPatientId = searchParams.get('patientId');

  const loadData = useCallback(() => {
    if (!user?.id) return;

    const allInjections = injectionStorage.getAll();
    const allPatients = patientStorage.getAll();

    setInjections(allInjections);
    setPatients(allPatients);
  }, [user?.id]);

  const filterInjections = useCallback(() => {
    let filtered = [...injections];

    // 환자별 필터링
    if (selectedPatient !== 'all') {
      filtered = filtered.filter(inj => inj.patient_id === selectedPatient);
    }

    // 약물별 필터링
    if (selectedDrug !== 'all') {
      filtered = filtered.filter(inj => inj.drug_type === selectedDrug);
    }

    // 눈별 필터링
    if (selectedEye !== 'all') {
      filtered = filtered.filter(inj => inj.injection_eye === selectedEye);
    }

    // 검색어 필터링
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(inj => {
        const patient = patients.find(p => p.id === inj.patient_id);
        return (
          patient?.name.toLowerCase().includes(term) ||
          patient?.chart_number?.toLowerCase().includes(term) ||
          inj.drug_type.toLowerCase().includes(term)
        );
      });
    }

    // 날짜순 정렬 (최신순)
    filtered.sort((a, b) => new Date(b.injection_date).getTime() - new Date(a.injection_date).getTime());

    setFilteredInjections(filtered);
  }, [injections, searchTerm, selectedPatient, selectedDrug, selectedEye, patients]);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id, loadData]);

  useEffect(() => {
    if (preselectedPatientId && preselectedPatientId !== 'all') {
      setSelectedPatient(preselectedPatientId);
    }
  }, [preselectedPatientId]);

  useEffect(() => {
    filterInjections();
  }, [filterInjections]);

  const handleAddInjection = () => {
    setEditingInjection(null);
    setShowInjectionForm(true);
  };

  const handleEditInjection = (injection: EyeShotInjection) => {
    setEditingInjection(injection);
    setShowInjectionForm(true);
  };

  const handleDeleteInjection = (injection: EyeShotInjection) => {
    if (confirm('정말로 이 주사 기록을 삭제하시겠습니까?')) {
      injectionStorage.delete(injection.id);
      loadData();
    }
  };

  const handleInjectionSaved = () => {
    setShowInjectionForm(false);
    setEditingInjection(null);
    loadData();
  };

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.name} (${patient.chart_number})` : '알 수 없는 환자';
  };

  const getDrugDisplayName = (drug: DrugType) => {
    const drugNames: Record<DrugType, string> = {
      AV: '아바스틴',
      EY: '아일리아 2mg',
      E8: '아일리아 8mg',
      LT: '루센티스',
      BS: '루센비에스',
      BO: '비오뷰',
      VB: '바비스모',
      OZ: '오저덱스',
      TA: '트리암시놀론'
    };
    return drugNames[drug] || drug;
  };

  if (showInjectionForm) {
    // 환자 찾기
    const patient = patients.find(p => p.id === selectedPatient);
    if (!patient || selectedPatient === 'all') {
      return (
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <p className="text-red-500">환자를 선택해주세요.</p>
            <Button onClick={() => setShowInjectionForm(false)} className="mt-4">
              돌아가기
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setShowInjectionForm(false)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            목록으로 돌아가기
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            새 주사 기록
          </h1>
        </div>

        <Card>
          <CardContent className="pt-6">
            <InjectionForm
              patient={patient}
              open={showInjectionForm}
              onOpenChange={setShowInjectionForm}
              onSubmit={handleInjectionSaved}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">주사 기록 관리</h1>
          <p className="text-gray-600 mt-1">
            전체 {filteredInjections.length}건의 주사 기록
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAddInjection}>
            <Plus className="w-4 h-4 mr-2" />
            새 주사 기록
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            내보내기
          </Button>
        </div>
      </div>

      {/* 필터 영역 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            필터 및 검색
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                검색
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="환자명, 등록번호 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                환자
              </label>
              <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                <SelectTrigger>
                  <SelectValue placeholder="환자 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 환자</SelectItem>
                  {patients.map(patient => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} ({patient.chart_number})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                약물
              </label>
              <Select value={selectedDrug} onValueChange={setSelectedDrug}>
                <SelectTrigger>
                  <SelectValue placeholder="약물 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 약물</SelectItem>
                  <SelectItem value="AV">아바스틴</SelectItem>
                  <SelectItem value="EY">아일리아 2mg</SelectItem>
                  <SelectItem value="E8">아일리아 8mg</SelectItem>
                  <SelectItem value="LT">루센티스</SelectItem>
                  <SelectItem value="BS">루센비에스</SelectItem>
                  <SelectItem value="BO">비오뷰</SelectItem>
                  <SelectItem value="VB">바비스모</SelectItem>
                  <SelectItem value="OZ">오저덱스</SelectItem>
                  <SelectItem value="TA">트리암시놀론</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                눈
              </label>
              <Select value={selectedEye} onValueChange={setSelectedEye}>
                <SelectTrigger>
                  <SelectValue placeholder="눈 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">양안</SelectItem>
                  <SelectItem value="OD">우안 (OD)</SelectItem>
                  <SelectItem value="OS">좌안 (OS)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedPatient('all');
                  setSelectedDrug('all');
                  setSelectedEye('all');
                }}
                className="w-full"
              >
                필터 초기화
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 주사 기록 목록 */}
      <div className="grid gap-4">
        {filteredInjections.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Syringe className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                주사 기록이 없습니다
              </h3>
              <p className="text-gray-600 mb-4">
                첫 번째 주사 기록을 추가해보세요.
              </p>
              <Button onClick={handleAddInjection}>
                <Plus className="w-4 h-4 mr-2" />
                새 주사 기록 추가
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredInjections.map((injection) => (
            <Card key={injection.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getPatientName(injection.patient_id)}
                      </h3>
                      <Badge variant="outline" className="text-blue-600">
                        {injection.injection_eye === 'OD' ? '우안' : '좌안'}
                      </Badge>
                      <Badge variant="outline">
                        {getDrugDisplayName(injection.drug_type)}
                      </Badge>
                      <Badge variant="outline">
                        {injection.dose_number}회차
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">주사일자:</span>
                        <div className="font-medium">
                          {new Date(injection.injection_date).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                      
                      <div>
                        <span className="text-gray-500">회차:</span>
                        <div className="font-medium">{injection.dose_number}회차</div>
                      </div>
                      
                      {injection.interval_weeks && (
                        <div>
                          <span className="text-gray-500">간격:</span>
                          <div className="font-medium">{injection.interval_weeks}주</div>
                        </div>
                      )}
                      
                      <div>
                        <span className="text-gray-500">등록일:</span>
                        <div className="font-medium">
                          {new Date(injection.created_at).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                    </div>

                    {injection.notes && (
                      <div className="mt-3">
                        <span className="text-gray-500 text-sm">메모:</span>
                        <div className="text-sm text-gray-700 mt-1">
                          {injection.notes}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/eyeshot/patients/${injection.patient_id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      환자 보기
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditInjection(injection)}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      수정
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteInjection(injection)}
                      className="text-red-600 hover:text-red-700"
                    >
                      삭제
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default function InjectionsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-6"><div className="text-center">로딩 중...</div></div>}>
      <InjectionsPageContent />
    </Suspense>
  );
}