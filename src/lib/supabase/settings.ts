// 사용자 설정 관련 Supabase 함수들
import { createClient } from '@/utils/supabase/client';
import { UserSettings, DEFAULT_SETTINGS, TreatmentMethod } from '@/types/database';
import { 
  DBMyopiaThresholdSettings,
  DBMyopiaDisplaySettings,
  DBEmrTemplateSettings,
  dbSettingsToUserSettings
} from '@/types/supabase-helpers';
import { getCurrentUser } from './users';

// 사용자 설정 조회
export async function getUserSettings(userId?: string): Promise<UserSettings> {
  console.log('[Supabase Settings] Getting user settings');
  
  try {
    const supabase = createClient();
    
    // userId가 없으면 현재 사용자의 ID 사용
    let targetUserId = userId;
    if (!targetUserId) {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        console.log('[Supabase Settings] No user found, returning defaults');
        return {
          ...DEFAULT_SETTINGS,
          id: '',
          user_id: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }
      targetUserId = currentUser.id;
    }
    
    // 각 설정 테이블에서 데이터 조회
    const [thresholdResult, displayResult, emrResult] = await Promise.all([
      supabase
        .from('myopia_threshold_settings')
        .select('*')
        .eq('user_id', targetUserId)
        .single(),
      supabase
        .from('myopia_display_settings')
        .select('*')
        .eq('user_id', targetUserId)
        .single(),
      supabase
        .from('emr_template_settings')
        .select('*')
        .eq('user_id', targetUserId)
        .single()
    ]);
    
    // 설정이 없으면 기본값으로 생성
    let thresholds = thresholdResult.data;
    let display = displayResult.data;
    let emr = emrResult.data;
    
    if (!thresholds) {
      console.log('[Supabase Settings] Creating default threshold settings');
      const { data } = await supabase
        .from('myopia_threshold_settings')
        .insert({
          user_id: targetUserId,
          se_yellow_threshold: DEFAULT_SETTINGS.thresholds.se.yellow,
          se_red_threshold: DEFAULT_SETTINGS.thresholds.se.red,
          al_yellow_threshold: DEFAULT_SETTINGS.thresholds.al.yellow,
          al_red_threshold: DEFAULT_SETTINGS.thresholds.al.red,
        })
        .select()
        .single();
      thresholds = data;
    }
    
    if (!display) {
      console.log('[Supabase Settings] Creating default display settings');
      const { data } = await supabase
        .from('myopia_display_settings')
        .insert({
          user_id: targetUserId,
          treatment_colors: DEFAULT_SETTINGS.treatmentColors,
        })
        .select()
        .single();
      display = data;
    }
    
    if (!emr) {
      console.log('[Supabase Settings] Creating default EMR settings');
      const { data } = await supabase
        .from('emr_template_settings')
        .insert({
          user_id: targetUserId,
          template_variables: DEFAULT_SETTINGS.emrTemplateVariables,
          custom_comment: DEFAULT_SETTINGS.customComment,
        })
        .select()
        .single();
      emr = data;
    }
    
    if (!thresholds || !display || !emr) {
      console.error('[Supabase Settings] Failed to create default settings');
      return {
        ...DEFAULT_SETTINGS,
        id: '',
        user_id: targetUserId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }
    
    return dbSettingsToUserSettings(thresholds, display, emr);
  } catch (error) {
    console.error('[Supabase Settings] Unexpected error:', error);
    return {
      ...DEFAULT_SETTINGS,
      id: '',
      user_id: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
}

// 사용자 설정 업데이트
export async function updateUserSettings(
  updates: Partial<Omit<UserSettings, 'id' | 'user_id' | 'created_at'>>
): Promise<UserSettings> {
  console.log('[Supabase Settings] Updating user settings');
  
  try {
    const supabase = createClient();
    
    // 현재 사용자 확인
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new Error('No current user');
    }
    
    const updatePromises = [];
    
    // 임계값 설정 업데이트
    if (updates.thresholds) {
      const thresholdUpdate: any = {};
      if (updates.thresholds.se?.yellow !== undefined) {
        thresholdUpdate.se_yellow_threshold = updates.thresholds.se.yellow;
      }
      if (updates.thresholds.se?.red !== undefined) {
        thresholdUpdate.se_red_threshold = updates.thresholds.se.red;
      }
      if (updates.thresholds.al?.yellow !== undefined) {
        thresholdUpdate.al_yellow_threshold = updates.thresholds.al.yellow;
      }
      if (updates.thresholds.al?.red !== undefined) {
        thresholdUpdate.al_red_threshold = updates.thresholds.al.red;
      }
      
      if (Object.keys(thresholdUpdate).length > 0) {
        updatePromises.push(
          supabase
            .from('myopia_threshold_settings')
            .update(thresholdUpdate)
            .eq('user_id', currentUser.id)
        );
      }
    }
    
    // 색상 설정 업데이트
    if (updates.treatmentColors) {
      updatePromises.push(
        supabase
          .from('myopia_display_settings')
          .update({ treatment_colors: updates.treatmentColors })
          .eq('user_id', currentUser.id)
      );
    }
    
    // EMR 설정 업데이트
    if (updates.emrTemplateVariables || updates.customComment !== undefined) {
      const emrUpdate: any = {};
      if (updates.emrTemplateVariables) {
        emrUpdate.template_variables = updates.emrTemplateVariables;
      }
      if (updates.customComment !== undefined) {
        emrUpdate.custom_comment = updates.customComment;
      }
      
      updatePromises.push(
        supabase
          .from('emr_template_settings')
          .update(emrUpdate)
          .eq('user_id', currentUser.id)
      );
    }
    
    // 모든 업데이트 실행
    await Promise.all(updatePromises);
    
    // 업데이트된 설정 반환
    return await getUserSettings(currentUser.id);
  } catch (error) {
    console.error('[Supabase Settings] Unexpected error:', error);
    throw error;
  }
}

// 설정 초기화
export async function resetUserSettings(): Promise<UserSettings> {
  console.log('[Supabase Settings] Resetting user settings to defaults');
  
  return await updateUserSettings({
    thresholds: DEFAULT_SETTINGS.thresholds,
    treatmentColors: DEFAULT_SETTINGS.treatmentColors,
    emrTemplateVariables: DEFAULT_SETTINGS.emrTemplateVariables,
    customComment: DEFAULT_SETTINGS.customComment,
  });
}

// saveUserSettings - storage.ts 호환성을 위한 함수
export async function saveUserSettings(userId: string, settings: UserSettings): Promise<UserSettings> {
  console.log('[Supabase Settings] Saving user settings');
  
  // 전체 설정 객체를 저장
  return await updateUserSettings(settings);
}