import { getItem, setItem } from './storage';
import { STORAGE_KEYS, DEFAULT_DRUG_COSTS } from './constants';
import { DrugType, DrugCost } from '@/types/eyeshot-database';

// ==================== 타입 정의 ====================

export type DrugCostSettings = Record<DrugType, DrugCost>;

export interface EMRTemplate {
  id: string;
  name: string;
  template: string;
  isDefault: boolean;
  created_at: string;
  updated_at: string;
}

export interface EMRSettings {
  selectedVariables: string[];
  customComment: string;
  template: string;
}

export interface InsuranceRuleSettings {
  lastUpdated: string;
  autoUpdate: boolean;
  notifyOnUpdate: boolean;
}

// ==================== 기본값 ====================

// DEFAULT_DRUG_COSTS는 constants.ts에서 import하여 사용

export const DEFAULT_EMR_TEMPLATE = `[주사 기록]
환자명: {{patient_name}} ({{patient_gender_kr}}, {{patient_age}}세)
차트번호: {{patient_chart}}
주사일: {{injection_date}}
주사 부위: {{eye_kr}}
약물: {{drug_name}}
질환: {{disease_name}}
회차: {{dose_number}}회

[검사 결과]
시력: {{visual_acuity}}
CMT: {{cmt}}μm
{{hba1c_text}}

[보험 정보]
구분: {{insurance_type}}`;

// ==================== 설정 관리 함수 ====================

/**
 * 약물 비용 설정 조회
 */
export function getDrugCosts(userId: string): DrugCostSettings {
  const key = `${STORAGE_KEYS.COST_SETTINGS}${userId}`;
  return getItem<DrugCostSettings>(key) || DEFAULT_DRUG_COSTS;
}

/**
 * 약물 비용 설정 저장
 */
export function saveDrugCosts(userId: string, costs: DrugCostSettings): void {
  const key = `${STORAGE_KEYS.COST_SETTINGS}${userId}`;
  setItem(key, costs);
}

/**
 * EMR 템플릿 목록 조회
 */
export function getEMRTemplates(userId: string): EMRTemplate[] {
  const key = `${STORAGE_KEYS.EMR_TEMPLATES}${userId}`;
  const templates = getItem<EMRTemplate[]>(key);
  
  if (!templates || templates.length === 0) {
    return [{
      id: 'default',
      name: '기본 EMR 템플릿',
      template: DEFAULT_EMR_TEMPLATE,
      isDefault: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }];
  }
  
  return templates;
}

/**
 * EMR 템플릿 저장
 */
export function saveEMRTemplate(userId: string, template: Omit<EMRTemplate, 'id' | 'created_at' | 'updated_at'>): EMRTemplate {
  const templates = getEMRTemplates(userId);
  
  const newTemplate: EMRTemplate = {
    ...template,
    id: `template_${Date.now()}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  if (template.isDefault) {
    templates.forEach(t => t.isDefault = false);
  }
  
  templates.push(newTemplate);
  const key = `${STORAGE_KEYS.EMR_TEMPLATES}${userId}`;
  setItem(key, templates);
  
  return newTemplate;
}

/**
 * 보험 규칙 설정 조회
 * 주의: INSURANCE_RULES는 전역 보험 규칙 데이터용
 *      INSURANCE_RULE_SETTINGS는 사용자별 보험 설정용
 */
export function getInsuranceRuleSettings(userId: string): InsuranceRuleSettings {
  const key = `${STORAGE_KEYS.INSURANCE_RULE_SETTINGS}${userId}`;
  return getItem<InsuranceRuleSettings>(key) || {
    lastUpdated: new Date().toISOString(),
    autoUpdate: true,
    notifyOnUpdate: true
  };
}

/**
 * 보험 규칙 설정 저장
 */
export function saveInsuranceRuleSettings(userId: string, settings: InsuranceRuleSettings): void {
  const key = `${STORAGE_KEYS.INSURANCE_RULE_SETTINGS}${userId}`;
  setItem(key, settings);
}

/**
 * EMR 템플릿 업데이트
 */
export function updateEMRTemplate(userId: string, templateId: string, updates: Partial<EMRTemplate>): void {
  const templates = getEMRTemplates(userId);
  const templateIndex = templates.findIndex(t => t.id === templateId);
  
  if (templateIndex === -1) return;
  
  if (updates.isDefault) {
    templates.forEach(t => t.isDefault = false);
  }
  
  templates[templateIndex] = {
    ...templates[templateIndex],
    ...updates,
    updated_at: new Date().toISOString()
  };
  
  const key = `${STORAGE_KEYS.EMR_TEMPLATES}${userId}`;
  setItem(key, templates);
}

/**
 * EMR 설정 저장
 */
export function saveEMRSettings(userId: string, settings: EMRSettings): void {
  const key = `${STORAGE_KEYS.EMR_SETTINGS}${userId}`;
  setItem(key, settings);
}

/**
 * EMR 설정 조회
 */
export function getEMRSettings(userId: string): EMRSettings | null {
  const key = `${STORAGE_KEYS.EMR_SETTINGS}${userId}`;
  return getItem<EMRSettings>(key);
}

export const settingsStorage = {
  getDrugCosts,
  saveDrugCosts,
  getEMRTemplates,
  saveEMRTemplate,
  updateEMRTemplate,
  getInsuranceRuleSettings,
  saveInsuranceRuleSettings,
  saveEMRSettings,
  getEMRSettings
};
