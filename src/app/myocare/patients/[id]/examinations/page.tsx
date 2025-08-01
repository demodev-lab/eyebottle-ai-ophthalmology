'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  getPatientById,
  getMyopiaRecords,
  updateMyopiaRecord,
  deleteMyopiaRecord
} from '@/lib/supabase-storage';
import { TREATMENT_METHOD_LABELS, TreatmentMethod } from '@/types/database';
import type { Tables } from '@/types/supabase';
import { useSupabaseAuth } from '@/components/auth/supabase-auth-provider';
import { useAuth } from '@clerk/nextjs';
import { ArrowLeft, Edit2, Trash2, Save, X, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

type MyopiaRecordWithData = Tables<'myopia_records'> & {
  myopia_eye_data: Tables<'myopia_eye_data'>[];
  myopia_treatments: Tables<'myopia_treatments'>[];
};

export default function ExaminationsPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const { supabase, isLoading: authLoading } = useSupabaseAuth();
  const { isSignedIn } = useAuth();
  
  const [patient, setPatient] = useState<Tables<'patients'> | null>(null);
  const [examinations, setExaminations] = useState<MyopiaRecordWithData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const loadPatientAndExaminations = useCallback(async () => {
    console.group('[ExaminationsPage] Loading data');
    
    if (!isSignedIn) {
      console.log('No authenticated user');
      console.groupEnd();
      return;
    }

    try {
      setLoading(true);
      
      // 환자 정보 로드
      const patientData = await getPatientById(patientId);
      if (!patientData) {
        console.error('Patient not found');
        router.push('/myocare/patients');
        return;
      }
      setPatient(patientData);
      
      // 검사 기록 로드
      const records = await getMyopiaRecords(patientId);
      setExaminations(records);
      
      console.log(`Loaded ${records.length} examinations`);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, [patientId, isSignedIn, router]);

  useEffect(() => {
    if (!authLoading && isSignedIn) {
      loadPatientAndExaminations();
    }
  }, [authLoading, isSignedIn, loadPatientAndExaminations]);

  const handleEdit = (exam: MyopiaRecordWithData) => {
    const odData = exam.myopia_eye_data.find(e => e.eye_type === 'OD');
    const osData = exam.myopia_eye_data.find(e => e.eye_type === 'OS');
    const treatment = exam.myopia_treatments[0];
    
    setEditingId(exam.id);
    setEditForm({
      exam_date: exam.exam_date,
      od_sphere: odData?.sphere || '',
      od_cylinder: odData?.cylinder || '',
      od_axial_length: odData?.axial_length || '',
      os_sphere: osData?.sphere || '',
      os_cylinder: osData?.cylinder || '',
      os_axial_length: osData?.axial_length || '',
      treatment_method: treatment?.treatment_method || '',
      new_prescription: treatment?.new_prescription || false,
      notes: treatment?.notes || ''
    });
  };

  const handleSave = async () => {
    if (!editingId) return;
    
    try {
      const updates = {
        exam_date: editForm.exam_date,
        od_data: {
          sphere: editForm.od_sphere ? parseFloat(editForm.od_sphere) : undefined,
          cylinder: editForm.od_cylinder ? parseFloat(editForm.od_cylinder) : undefined,
          axial_length: editForm.od_axial_length ? parseFloat(editForm.od_axial_length) : undefined,
        },
        os_data: {
          sphere: editForm.os_sphere ? parseFloat(editForm.os_sphere) : undefined,
          cylinder: editForm.os_cylinder ? parseFloat(editForm.os_cylinder) : undefined,
          axial_length: editForm.os_axial_length ? parseFloat(editForm.os_axial_length) : undefined,
        },
        treatment: {
          treatment_method: editForm.treatment_method,
          new_prescription: editForm.new_prescription,
          notes: editForm.notes,
        },
      };
      
      await updateMyopiaRecord(editingId, updates);
      await loadPatientAndExaminations();
      setEditingId(null);
    } catch (error) {
      console.error('Failed to update examination:', error);
      alert('수정 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (examId: string) => {
    if (!confirm('이 검사 기록을 삭제하시겠습니까?')) {
      return;
    }

    try {
      await deleteMyopiaRecord(examId);
      await loadPatientAndExaminations();
    } catch (error) {
      console.error('Failed to delete examination:', error);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  if (authLoading || loading) {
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

  if (!patient) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/myocare/patients')}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            환자 목록
          </Button>
          <h1 className="text-2xl font-bold">
            {patient.patient_name}님의 검사 기록
          </h1>
        </div>
        <Button 
          onClick={() => router.push(`/myocare/patients/${patientId}/visits/new`)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          새 검사 추가
        </Button>
      </div>

      <div className="grid gap-4">
        {examinations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-500 mb-4">아직 검사 기록이 없습니다.</p>
              <Button 
                onClick={() => router.push(`/myocare/patients/${patientId}/visits/new`)}
                variant="outline"
              >
                첫 검사 기록 추가하기
              </Button>
            </CardContent>
          </Card>
        ) : (
          examinations.map((exam) => {
            const odData = exam.myopia_eye_data.find(e => e.eye_type === 'OD');
            const osData = exam.myopia_eye_data.find(e => e.eye_type === 'OS');
            const treatment = exam.myopia_treatments[0];
            const isEditing = editingId === exam.id;

            return (
              <Card key={exam.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {format(new Date(exam.exam_date), 'yyyy년 MM월 dd일', { locale: ko })}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {treatment?.treatment_method && (
                        <Badge variant="outline">
                          {TREATMENT_METHOD_LABELS[treatment.treatment_method as TreatmentMethod]}
                        </Badge>
                      )}
                      {treatment?.new_prescription && (
                        <Badge variant="default">안경처방</Badge>
                      )}
                      {!isEditing && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(exam)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(exam.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h3 className="font-semibold mb-2">우안 (OD)</h3>
                          <div className="space-y-2">
                            <Input
                              placeholder="구면"
                              value={editForm.od_sphere}
                              onChange={(e) => setEditForm({...editForm, od_sphere: e.target.value})}
                            />
                            <Input
                              placeholder="원주"
                              value={editForm.od_cylinder}
                              onChange={(e) => setEditForm({...editForm, od_cylinder: e.target.value})}
                            />
                            <Input
                              placeholder="안축장"
                              value={editForm.od_axial_length}
                              onChange={(e) => setEditForm({...editForm, od_axial_length: e.target.value})}
                            />
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold mb-2">좌안 (OS)</h3>
                          <div className="space-y-2">
                            <Input
                              placeholder="구면"
                              value={editForm.os_sphere}
                              onChange={(e) => setEditForm({...editForm, os_sphere: e.target.value})}
                            />
                            <Input
                              placeholder="원주"
                              value={editForm.os_cylinder}
                              onChange={(e) => setEditForm({...editForm, os_cylinder: e.target.value})}
                            />
                            <Input
                              placeholder="안축장"
                              value={editForm.os_axial_length}
                              onChange={(e) => setEditForm({...editForm, os_axial_length: e.target.value})}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          취소
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSave}
                        >
                          <Save className="h-4 w-4 mr-1" />
                          저장
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold mb-2">우안 (OD)</h3>
                        <div className="space-y-1 text-sm">
                          {odData && (
                            <>
                              <p>구면: {odData.sphere || '-'}D</p>
                              <p>원주: {odData.cylinder || '-'}D</p>
                              <p>SE: {odData.se || '-'}D</p>
                              <p>안축장: {odData.axial_length || '-'}mm</p>
                            </>
                          )}
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">좌안 (OS)</h3>
                        <div className="space-y-1 text-sm">
                          {osData && (
                            <>
                              <p>구면: {osData.sphere || '-'}D</p>
                              <p>원주: {osData.cylinder || '-'}D</p>
                              <p>SE: {osData.se || '-'}D</p>
                              <p>안축장: {osData.axial_length || '-'}mm</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {treatment?.notes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded">
                      <p className="text-sm text-gray-700">{treatment.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}