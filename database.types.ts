export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      chatbot_config: {
        Row: {
          created_at: string
          id: string
          medical_standards: Json
          name: string
          primary_provider: string
          provider_order: string[]
          system_prompt: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          medical_standards?: Json
          name?: string
          primary_provider: string
          provider_order?: string[]
          system_prompt: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          medical_standards?: Json
          name?: string
          primary_provider?: string
          provider_order?: string[]
          system_prompt?: string
          updated_at?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          cartoon_id: string | null
          content: string | null
          created_at: string
          id: number
          nickname: string | null
        }
        Insert: {
          cartoon_id?: string | null
          content?: string | null
          created_at?: string
          id?: number
          nickname?: string | null
        }
        Update: {
          cartoon_id?: string | null
          content?: string | null
          created_at?: string
          id?: number
          nickname?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_cartoon_id_fkey"
            columns: ["cartoon_id"]
            isOneToOne: false
            referencedRelation: "eye_cartoons"
            referencedColumns: ["id"]
          },
        ]
      }
      comprehensive_eye_exam: {
        Row: {
          additional_tests: Json | null
          exam_common_id: string
          id: string
          risk_level: string
        }
        Insert: {
          additional_tests?: Json | null
          exam_common_id: string
          id?: string
          risk_level: string
        }
        Update: {
          additional_tests?: Json | null
          exam_common_id?: string
          id?: string
          risk_level?: string
        }
        Relationships: [
          {
            foreignKeyName: "comprehensive_eye_exam_exam_common_id_fkey"
            columns: ["exam_common_id"]
            isOneToOne: true
            referencedRelation: "exam_common"
            referencedColumns: ["id"]
          },
        ]
      }
      diabetic_retinopathy_exam: {
        Row: {
          exam_common_id: string
          id: string
          od_macular_edema: boolean
          od_stage: string
          os_macular_edema: boolean
          os_stage: string
        }
        Insert: {
          exam_common_id: string
          id?: string
          od_macular_edema?: boolean
          od_stage: string
          os_macular_edema?: boolean
          os_stage: string
        }
        Update: {
          exam_common_id?: string
          id?: string
          od_macular_edema?: boolean
          od_stage?: string
          os_macular_edema?: boolean
          os_stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "diabetic_retinopathy_exam_exam_common_id_fkey"
            columns: ["exam_common_id"]
            isOneToOne: true
            referencedRelation: "exam_common"
            referencedColumns: ["id"]
          },
        ]
      }
      emr_template_settings: {
        Row: {
          created_at: string
          custom_comment: string | null
          id: string
          template_format: Json | null
          template_variables: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          custom_comment?: string | null
          id?: string
          template_format?: Json | null
          template_variables?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_comment?: string | null
          id?: string
          template_format?: Json | null
          template_variables?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emr_template_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_common: {
        Row: {
          comment: string | null
          created_at: string
          created_by: string
          exam_date: string
          exam_type: string
          id: string
          od_corrected_visual: string | null
          od_iop: number | null
          od_visual_acuity: string | null
          os_corrected_visual: string | null
          os_iop: number | null
          os_visual_acuity: string | null
          patient_id: string
          recommendation: string | null
          status: string
          updated_at: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          created_by: string
          exam_date: string
          exam_type: string
          id?: string
          od_corrected_visual?: string | null
          od_iop?: number | null
          od_visual_acuity?: string | null
          os_corrected_visual?: string | null
          os_iop?: number | null
          os_visual_acuity?: string | null
          patient_id: string
          recommendation?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          created_by?: string
          exam_date?: string
          exam_type?: string
          id?: string
          od_corrected_visual?: string | null
          od_iop?: number | null
          od_visual_acuity?: string | null
          os_corrected_visual?: string | null
          os_iop?: number | null
          os_visual_acuity?: string | null
          patient_id?: string
          recommendation?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_common_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_common_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      eye_cartoons: {
        Row: {
          cartoons_url: string[] | null
          created_at: string
          created_by: string
          description: string
          id: string
          is_public: boolean
          sub_specialty: string[] | null
          symptom: string[] | null
          title: string
          updated_at: string
          view_count: number | null
        }
        Insert: {
          cartoons_url?: string[] | null
          created_at?: string
          created_by: string
          description?: string
          id?: string
          is_public?: boolean
          sub_specialty?: string[] | null
          symptom?: string[] | null
          title: string
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          cartoons_url?: string[] | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          is_public?: boolean
          sub_specialty?: string[] | null
          symptom?: string[] | null
          title?: string
          updated_at?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "eye_cartoons_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["clerk_user_id"]
          },
        ]
      }
      hypertension_retinopathy_exam: {
        Row: {
          exam_common_id: string
          id: string
          od_stage: string
          os_stage: string
        }
        Insert: {
          exam_common_id: string
          id?: string
          od_stage: string
          os_stage: string
        }
        Update: {
          exam_common_id?: string
          id?: string
          od_stage?: string
          os_stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "hypertension_retinopathy_exam_exam_common_id_fkey"
            columns: ["exam_common_id"]
            isOneToOne: true
            referencedRelation: "exam_common"
            referencedColumns: ["id"]
          },
        ]
      }
      myopia_display_settings: {
        Row: {
          chart_display_options: Json | null
          created_at: string
          dashboard_layout: Json | null
          id: string
          treatment_colors: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          chart_display_options?: Json | null
          created_at?: string
          dashboard_layout?: Json | null
          id?: string
          treatment_colors?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          chart_display_options?: Json | null
          created_at?: string
          dashboard_layout?: Json | null
          id?: string
          treatment_colors?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "myopia_display_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      myopia_eye_data: {
        Row: {
          axial_length: number | null
          created_at: string
          cylinder: number | null
          exam_id: string
          eye_type: string
          id: string
          se: number | null
          sphere: number | null
          updated_at: string
        }
        Insert: {
          axial_length?: number | null
          created_at?: string
          cylinder?: number | null
          exam_id: string
          eye_type: string
          id?: string
          se?: number | null
          sphere?: number | null
          updated_at?: string
        }
        Update: {
          axial_length?: number | null
          created_at?: string
          cylinder?: number | null
          exam_id?: string
          eye_type?: string
          id?: string
          se?: number | null
          sphere?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "myopia_eye_data_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "myopia_records"
            referencedColumns: ["id"]
          },
        ]
      }
      myopia_records: {
        Row: {
          created_at: string
          created_by: string
          exam_date: string
          id: string
          patient_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          exam_date: string
          id?: string
          patient_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          exam_date?: string
          id?: string
          patient_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "myopia_records_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "myopia_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      myopia_threshold_settings: {
        Row: {
          al_red_threshold: number | null
          al_yellow_threshold: number | null
          created_at: string
          id: string
          se_red_threshold: number | null
          se_yellow_threshold: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          al_red_threshold?: number | null
          al_yellow_threshold?: number | null
          created_at?: string
          id?: string
          se_red_threshold?: number | null
          se_yellow_threshold?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          al_red_threshold?: number | null
          al_yellow_threshold?: number | null
          created_at?: string
          id?: string
          se_red_threshold?: number | null
          se_yellow_threshold?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "myopia_threshold_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      myopia_treatments: {
        Row: {
          created_at: string
          exam_id: string
          id: string
          new_prescription: boolean
          notes: string | null
          prescription_details: string | null
          treatment_method: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          exam_id: string
          id?: string
          new_prescription?: boolean
          notes?: string | null
          prescription_details?: string | null
          treatment_method: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          id?: string
          new_prescription?: boolean
          notes?: string | null
          prescription_details?: string | null
          treatment_method?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "myopia_treatments_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "myopia_records"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_guide_files: {
        Row: {
          created_at: string | null
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          guide_id: string
          id: string
          is_primary: boolean | null
          mime_type: string | null
          storage_path: string | null
          thumbnail_url: string | null
          uploaded_at: string | null
        }
        Insert: {
          created_at?: string | null
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          guide_id: string
          id?: string
          is_primary?: boolean | null
          mime_type?: string | null
          storage_path?: string | null
          thumbnail_url?: string | null
          uploaded_at?: string | null
        }
        Update: {
          created_at?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          guide_id?: string
          id?: string
          is_primary?: boolean | null
          mime_type?: string | null
          storage_path?: string | null
          thumbnail_url?: string | null
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_guide_files_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "patient_guides"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_guides: {
        Row: {
          category: string
          created_at: string | null
          created_by: string | null
          description: string | null
          download_count: number | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          order_number: number | null
          tags: string[] | null
          title: string
          updated_at: string | null
          view_count: number | null
          youtube_url: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          download_count?: number | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          order_number?: number | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          view_count?: number | null
          youtube_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          download_count?: number | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          order_number?: number | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      patients: {
        Row: {
          birth_date: string
          chart_number: string | null
          created_at: string
          gender: string
          guardian_name: string | null
          id: string
          memo: string | null
          patient_name: string
          phone: string | null
          type: Database["public"]["Enums"]["환자 타입"]
          updated_at: string
          user_id: string
        }
        Insert: {
          birth_date: string
          chart_number?: string | null
          created_at?: string
          gender: string
          guardian_name?: string | null
          id?: string
          memo?: string | null
          patient_name: string
          phone?: string | null
          type?: Database["public"]["Enums"]["환자 타입"]
          updated_at?: string
          user_id: string
        }
        Update: {
          birth_date?: string
          chart_number?: string | null
          created_at?: string
          gender?: string
          guardian_name?: string | null
          id?: string
          memo?: string | null
          patient_name?: string
          phone?: string | null
          type?: Database["public"]["Enums"]["환자 타입"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_chatbot_config: {
        Row: {
          created_at: string
          daily_limit: number
          daily_usage_count: number
          id: string
          last_reset_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_limit?: number
          daily_usage_count?: number
          id?: string
          last_reset_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_limit?: number
          daily_usage_count?: number
          id?: string
          last_reset_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_chatbot_config_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_chatbot_few_shots: {
        Row: {
          category: string | null
          created_at: string
          id: string
          input: string
          output: string
          tags: string[] | null
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          input: string
          output: string
          tags?: string[] | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          input?: string
          output?: string
          tags?: string[] | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_chatbot_few_shots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          doctor_name: string
          hospital_address: string
          hospital_name: string
          hospital_phone: string
          id: string
          license_number: string
          logo_url: string | null
          show_copyright: boolean
          show_doctor_name: boolean
          show_hospital_address: boolean
          show_hospital_logo: boolean
          show_hospital_name: boolean
          show_hospital_phone: boolean
          show_license_number: boolean
          show_print_date: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          doctor_name: string
          hospital_address: string
          hospital_name: string
          hospital_phone: string
          id?: string
          license_number: string
          logo_url?: string | null
          show_copyright?: boolean
          show_doctor_name?: boolean
          show_hospital_address?: boolean
          show_hospital_logo?: boolean
          show_hospital_name?: boolean
          show_hospital_phone?: boolean
          show_license_number?: boolean
          show_print_date?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          doctor_name?: string
          hospital_address?: string
          hospital_name?: string
          hospital_phone?: string
          id?: string
          license_number?: string
          logo_url?: string | null
          show_copyright?: boolean
          show_doctor_name?: boolean
          show_hospital_address?: boolean
          show_hospital_logo?: boolean
          show_hospital_name?: boolean
          show_hospital_phone?: boolean
          show_license_number?: boolean
          show_print_date?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          clerk_user_id: string
          created_at: string
          email: string | null
          id: string
          is_approved: boolean
          updated_at: string
          user_name: string
        }
        Insert: {
          clerk_user_id: string
          created_at?: string
          email?: string | null
          id?: string
          is_approved?: boolean
          updated_at?: string
          user_name: string
        }
        Update: {
          clerk_user_id?: string
          created_at?: string
          email?: string | null
          id?: string
          is_approved?: boolean
          updated_at?: string
          user_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_user_few_shot_by_clerk_id:
        | {
            Args: { p_clerk_user_id: string; p_few_shot: Json }
            Returns: {
              created_at: string
              daily_limit: number
              daily_usage_count: number
              few_shots: Json
              id: string
              last_reset_at: string
              updated_at: string
              user_id: string
            }[]
          }
        | {
            Args: {
              p_category?: string
              p_clerk_user_id: string
              p_input: string
              p_output: string
              p_tags?: string[]
              p_title?: string
            }
            Returns: {
              category: string
              created_at: string
              id: string
              input: string
              output: string
              tags: string[]
              title: string
              updated_at: string
              user_id: string
            }[]
          }
      delete_user_few_shot: {
        Args: { p_clerk_user_id: string; p_few_shot_id: string }
        Returns: boolean
      }
      get_internal_user_id: {
        Args: { p_clerk_user_id: string }
        Returns: string
      }
      get_user_chatbot_config_by_clerk_id: {
        Args: { p_clerk_user_id: string }
        Returns: {
          created_at: string
          daily_limit: number
          daily_usage_count: number
          id: string
          last_reset_at: string
          updated_at: string
          user_id: string
        }[]
      }
      get_user_few_shots_by_clerk_id: {
        Args: { p_clerk_user_id: string }
        Returns: {
          category: string
          created_at: string
          id: string
          input: string
          output: string
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }[]
      }
      increment_cartoon_view_count: {
        Args: { cartoon_id: string }
        Returns: undefined
      }
      increment_user_chatbot_usage: {
        Args: { p_clerk_user_id: string }
        Returns: {
          allowed: boolean
          daily_limit: number
          usage_count: number
        }[]
      }
      reset_user_chatbot_usage: { Args: never; Returns: number }
      update_user_few_shot: {
        Args: {
          p_category?: string
          p_clerk_user_id: string
          p_few_shot_id: string
          p_input?: string
          p_output?: string
          p_tags?: string[]
          p_title?: string
        }
        Returns: {
          category: string
          created_at: string
          id: string
          input: string
          output: string
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }[]
      }
      upsert_user_chatbot_config_by_clerk_id:
        | {
            Args: {
              p_clerk_user_id: string
              p_daily_limit?: number
              p_daily_usage_count?: number
            }
            Returns: {
              created_at: string
              daily_limit: number
              daily_usage_count: number
              id: string
              last_reset_at: string
              updated_at: string
              user_id: string
            }[]
          }
        | {
            Args: {
              p_clerk_user_id: string
              p_daily_limit?: number
              p_daily_usage_count?: number
              p_few_shots?: Json
            }
            Returns: {
              created_at: string
              daily_limit: number
              daily_usage_count: number
              few_shots: Json
              id: string
              last_reset_at: string
              updated_at: string
              user_id: string
            }[]
          }
    }
    Enums: {
      "환자 타입": "MYOCARE" | "EXAM_RESULTS"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      "환자 타입": ["MYOCARE", "EXAM_RESULTS"],
    },
  },
} as const
