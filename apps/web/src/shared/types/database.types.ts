// Generated-format types for the Supabase schema (see supabase/migrations).
// Regenerate with `npm run db:types` once the project is linked; do not edit by hand.
/* eslint-disable */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          birth_year: number | null
          sex: string | null
          height_cm: number | null
          weight_kg: number | null
          experience_level: string | null
          units: string
          timezone: string
          onboarding_step: number
          onboarding_draft: Json
          onboarding_completed_at: string | null
          parq_answers: Json | null
          parq_completed_at: string | null
          health_consent_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          birth_year?: number | null
          sex?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          experience_level?: string | null
          units?: string
          timezone?: string
          onboarding_step?: number
          onboarding_draft?: Json
          onboarding_completed_at?: string | null
          parq_answers?: Json | null
          parq_completed_at?: string | null
          health_consent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          birth_year?: number | null
          sex?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          experience_level?: string | null
          units?: string
          timezone?: string
          onboarding_step?: number
          onboarding_draft?: Json
          onboarding_completed_at?: string | null
          parq_answers?: Json | null
          parq_completed_at?: string | null
          health_consent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      health_conditions: {
        Row: {
          id: string
          user_id: string
          body_region: string
          side: string
          condition_type: string
          severity: number
          notes: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          body_region: string
          side?: string
          condition_type: string
          severity: number
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          body_region?: string
          side?: string
          condition_type?: string
          severity?: number
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      exercises: {
        Row: {
          id: string
          name: string
          activity: string
          pattern: string
          primary_muscles: string[]
          secondary_muscles: string[]
          equipment: string[]
          difficulty: string
          load: string
          stress_tags: string[]
          measure: string
          regression_id: string | null
          progression_id: string | null
          cues: string[]
          breathing: string
          common_mistakes: string[]
          animation_key: string | null
          is_premium: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          activity: string
          pattern: string
          primary_muscles?: string[]
          secondary_muscles?: string[]
          equipment?: string[]
          difficulty: string
          load: string
          stress_tags?: string[]
          measure: string
          regression_id?: string | null
          progression_id?: string | null
          cues?: string[]
          breathing?: string
          common_mistakes?: string[]
          animation_key?: string | null
          is_premium?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          activity?: string
          pattern?: string
          primary_muscles?: string[]
          secondary_muscles?: string[]
          equipment?: string[]
          difficulty?: string
          load?: string
          stress_tags?: string[]
          measure?: string
          regression_id?: string | null
          progression_id?: string | null
          cues?: string[]
          breathing?: string
          common_mistakes?: string[]
          animation_key?: string | null
          is_premium?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercises_progression_id_fkey"
            columns: ["progression_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercises_regression_id_fkey"
            columns: ["regression_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          id: string
          user_id: string
          primary_goal: string
          target_date: string | null
          days_per_week: number
          minutes_per_session: number
          equipment: string[]
          preferred_activities: string[]
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          primary_goal: string
          target_date?: string | null
          days_per_week: number
          minutes_per_session: number
          equipment?: string[]
          preferred_activities?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          primary_goal?: string
          target_date?: string | null
          days_per_week?: number
          minutes_per_session?: number
          equipment?: string[]
          preferred_activities?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      workout_logs: {
        Row: {
          id: string
          user_id: string
          activity: string
          title: string
          performed_at: string
          duration_minutes: number | null
          distance_km: number | null
          rpe: number | null
          mood: number | null
          pain_flag: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          activity: string
          title: string
          performed_at?: string
          duration_minutes?: number | null
          distance_km?: number | null
          rpe?: number | null
          mood?: number | null
          pain_flag?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          activity?: string
          title?: string
          performed_at?: string
          duration_minutes?: number | null
          distance_km?: number | null
          rpe?: number | null
          mood?: number | null
          pain_flag?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      set_logs: {
        Row: {
          id: string
          workout_log_id: string
          user_id: string
          exercise_id: string | null
          exercise_name: string
          set_number: number
          reps: number | null
          weight_kg: number | null
          duration_seconds: number | null
          rpe: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workout_log_id: string
          user_id?: string
          exercise_id?: string | null
          exercise_name: string
          set_number: number
          reps?: number | null
          weight_kg?: number | null
          duration_seconds?: number | null
          rpe?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          workout_log_id?: string
          user_id?: string
          exercise_id?: string | null
          exercise_name?: string
          set_number?: number
          reps?: number | null
          weight_kg?: number | null
          duration_seconds?: number | null
          rpe?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "set_logs_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "set_logs_workout_log_id_user_id_fkey"
            columns: ["workout_log_id", "user_id"]
            isOneToOne: false
            referencedRelation: "workout_logs"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      body_metrics: {
        Row: {
          id: string
          user_id: string
          measured_on: string
          weight_kg: number
          body_fat_pct: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          measured_on?: string
          weight_kg: number
          body_fat_pct?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          measured_on?: string
          weight_kg?: number
          body_fat_pct?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      complete_onboarding: {
        Args: { goal: Json }
        Returns: string
      }
      save_workout_log: {
        Args: { workout: Json; sets: Json }
        Returns: string
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
