'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EMRTemplate, settingsStorage } from '@/lib/eyeshot/settings-storage';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface EMRTemplateSettingsProps {
  userId: string;
}

const TEMPLATE_VARIABLES = [
  { key: 'patient_name', description: '환자명' },
  { key: 'patient_age', description: '환자 나이' },
  { key: 'patient_gender_kr', description: '환자 성별(한글)' },
  { key: 'patient_chart', description: '차트번호' },
  { key: 'injection_date', description: '주사일' },
  { key: 'eye_kr', description: '주사 부위(한글)' },
  { key: 'drug_name', description: '약물명' },
  { key: 'disease_name', description: '질환명' },
  { key: 'dose_number', description: '주사 회차' },
  { key: 'visual_acuity', description: '시력' },
  { key: 'cmt', description: 'CMT 수치' },
  { key: 'insurance_type', description: '보험 구분' }
];

export function EMRTemplateSettings({ userId }: EMRTemplateSettingsProps) {
  const [templates, setTemplates] = useState<EMRTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<EMRTemplate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    template: ''
  });

  useEffect(() => {
    if (userId) {
      const savedTemplates = settingsStorage.getEMRTemplates(userId);
      setTemplates(savedTemplates);
      setIsLoading(false);
    }
  }, [userId]);

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    setFormData({ name: '', template: '' });
    setIsDialogOpen(true);
  };

  const handleEditTemplate = (template: EMRTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      template: template.template
    });
    setIsDialogOpen(true);
  };

  const handleSaveTemplate = () => {
    if (!formData.name.trim() || !formData.template.trim()) {
      toast.error('템플릿명과 내용을 모두 입력해주세요.');
      return;
    }

    try {
      if (editingTemplate) {
        // 수정
        settingsStorage.updateEMRTemplate(userId, editingTemplate.id, {
          name: formData.name,
          template: formData.template
        });
        toast.success('템플릿이 수정되었습니다.');
      } else {
        // 새로 생성
        settingsStorage.saveEMRTemplate(userId, {
          name: formData.name,
          template: formData.template,
          isDefault: false
        });
        toast.success('새 템플릿이 생성되었습니다.');
      }

      // 목록 새로고침
      const updatedTemplates = settingsStorage.getEMRTemplates(userId);
      setTemplates(updatedTemplates);
      setIsDialogOpen(false);
      setFormData({ name: '', template: '' });
    } catch (error) {
      toast.error('템플릿 저장에 실패했습니다.');
    }
  };

  const handleSetDefault = (templateId: string) => {
    try {
      settingsStorage.updateEMRTemplate(userId, templateId, { isDefault: true });
      const updatedTemplates = settingsStorage.getEMRTemplates(userId);
      setTemplates(updatedTemplates);
      toast.success('기본 템플릿이 변경되었습니다.');
    } catch (error) {
      toast.error('기본 템플릿 설정에 실패했습니다.');
    }
  };

  const insertVariable = (variable: string) => {
    const newTemplate = formData.template + '{{' + variable + '}}';
    setFormData(prev => ({ ...prev, template: newTemplate }));
  };

  if (isLoading) {
    return <div className="text-center py-8">템플릿을 불러오는 중...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">EMR 템플릿 관리</h2>
          <p className="text-sm text-gray-600 mt-1">
            진료 기록용 EMR 텍스트 템플릿을 관리합니다.
          </p>
        </div>
        <Button onClick={handleCreateTemplate}>
          <Plus className="h-4 w-4 mr-2" />
          새 템플릿
        </Button>
      </div>

      <div className="grid gap-4">
        {templates.map((template) => (
          <Card key={template.id} className="relative group bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-medium">
                    {template.name}
                  </CardTitle>
                  {template.isDefault && (
                    <Badge variant="default">기본 템플릿</Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  {!template.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(template.id)}
                    >
                      기본으로 설정
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditTemplate(template)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-3 border border-slate-200">
                <pre className="text-sm whitespace-pre-wrap font-mono">
                  {template.template.length > 200 
                    ? template.template.substring(0, 200) + '...'
                    : template.template
                  }
                </pre>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? '템플릿 수정' : '새 템플릿 생성'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="template-name">템플릿명</Label>
              <Input
                id="template-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="템플릿 이름을 입력하세요"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <Label htmlFor="template-content">템플릿 내용</Label>
                <Textarea
                  id="template-content"
                  value={formData.template}
                  onChange={(e) => setFormData(prev => ({ ...prev, template: e.target.value }))}
                  placeholder="EMR 템플릿 내용을 입력하세요"
                  className="mt-1 h-64 font-mono"
                />
              </div>
              
              <div>
                <Label>사용 가능한 변수</Label>
                <div className="mt-1 space-y-2 max-h-64 overflow-y-auto">
                  {TEMPLATE_VARIABLES.map((variable) => (
                    <Button
                      key={variable.key}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-xs"
                      onClick={() => insertVariable(variable.key)}
                    >
                      <code>{variable.key}</code>
                      <span className="ml-2 text-gray-500">{variable.description}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                취소
              </Button>
              <Button onClick={handleSaveTemplate}>
                {editingTemplate ? '수정' : '생성'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
