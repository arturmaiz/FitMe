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
          plan_session_id: string | null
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
          plan_session_id?: string | null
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
          plan_session_id?: string | null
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
          pain_flag: boolean
          swapped_from_id: string | null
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
          pain_flag?: boolean
          swapped_from_id?: string | null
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
          pain_flag?: boolean
          swapped_from_id?: string | null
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
      milestones: {
        Row: {
          id: string
          user_id: string
          kind: string
          threshold: number
          achieved_at: string
          seen_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          kind: string
          threshold: number
          achieved_at: string
          seen_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          kind?: string
          threshold?: number
          achieved_at?: string
          seen_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      entitlements: {
        Row: {
          user_id: string
          tier: string
          status: string
          current_period_end: string | null
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          tier?: string
          status?: string
          current_period_end?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          tier?: string
          status?: string
          current_period_end?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          id: string
          user_id: string
          goal_id: string | null
          version: number
          status: string
          source: string
          rationale: string
          is_conservative: boolean
          block_start: string
          block_end: string
          week_index: number
          adapt_failures: number
          adapt_retry_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          goal_id?: string | null
          version: number
          status?: string
          source: string
          rationale: string
          is_conservative?: boolean
          block_start?: string
          block_end: string
          week_index?: number
          adapt_failures?: number
          adapt_retry_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          goal_id?: string | null
          version?: number
          status?: string
          source?: string
          rationale?: string
          is_conservative?: boolean
          block_start?: string
          block_end?: string
          week_index?: number
          adapt_failures?: number
          adapt_retry_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      plan_sessions: {
        Row: {
          id: string
          plan_id: string
          user_id: string
          day_of_week: number
          title: string
          focus: string
          estimated_minutes: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          plan_id: string
          user_id?: string
          day_of_week: number
          title: string
          focus: string
          estimated_minutes: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          plan_id?: string
          user_id?: string
          day_of_week?: number
          title?: string
          focus?: string
          estimated_minutes?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_sessions_plan_id_user_id_fkey"
            columns: ["plan_id", "user_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id", "user_id"]
          }
        ]
      }
      plan_items: {
        Row: {
          id: string
          session_id: string
          user_id: string
          position: number
          section: string
          exercise_id: string
          sets: number
          reps: number | null
          duration_seconds: number | null
          distance_m: number | null
          rpe_target: number
          rest_seconds: number
          notes: string | null
          swapped_from_id: string | null
          protects: string[]
          change: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          user_id?: string
          position: number
          section: string
          exercise_id: string
          sets: number
          reps?: number | null
          duration_seconds?: number | null
          distance_m?: number | null
          rpe_target: number
          rest_seconds: number
          notes?: string | null
          swapped_from_id?: string | null
          protects?: string[]
          change?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          position?: number
          section?: string
          exercise_id?: string
          sets?: number
          reps?: number | null
          duration_seconds?: number | null
          distance_m?: number | null
          rpe_target?: number
          rest_seconds?: number
          notes?: string | null
          swapped_from_id?: string | null
          protects?: string[]
          change?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_items_session_id_user_id_fkey"
            columns: ["session_id", "user_id"]
            isOneToOne: false
            referencedRelation: "plan_sessions"
            referencedColumns: ["id", "user_id"]
          }
        ]
      }
      plan_adaptations: {
        Row: {
          id: string
          plan_id: string
          user_id: string
          week_index: number
          kind: string
          progressed: number
          held: number
          eased: number
          deloaded: number
          created_at: string
        }
        Insert: {
          id?: string
          plan_id: string
          user_id: string
          week_index: number
          kind: string
          progressed?: number
          held?: number
          eased?: number
          deloaded?: number
          created_at?: string
        }
        Update: {
          id?: string
          plan_id?: string
          user_id?: string
          week_index?: number
          kind?: string
          progressed?: number
          held?: number
          eased?: number
          deloaded?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_adaptations_plan_id_user_id_fkey"
            columns: ["plan_id", "user_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id", "user_id"]
          }
        ]
      }
      plan_jobs: {
        Row: {
          id: string
          user_id: string
          status: string
          stage: string
          reason: string
          source: string | null
          plan_id: string | null
          error: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          status?: string
          stage?: string
          reason: string
          source?: string | null
          plan_id?: string | null
          error?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          status?: string
          stage?: string
          reason?: string
          source?: string | null
          plan_id?: string | null
          error?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_jobs_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_requests: {
        Row: {
          id: string
          user_id: string
          purpose: string
          model: string
          outcome: string
          input_tokens: number
          output_tokens: number
          cache_read_tokens: number
          latency_ms: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          purpose: string
          model: string
          outcome: string
          input_tokens?: number
          output_tokens?: number
          cache_read_tokens?: number
          latency_ms?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          purpose?: string
          model?: string
          outcome?: string
          input_tokens?: number
          output_tokens?: number
          cache_read_tokens?: number
          latency_ms?: number
          created_at?: string
        }
        Relationships: []
      }
      foods: {
        Row: {
          id: string
          name: string
          brand: string | null
          category: string | null
          source: string
          barcode: string | null
          unit: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          fiber_g: number | null
          sugar_g: number | null
          sodium_mg: number | null
          serving_g: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          brand?: string | null
          category?: string | null
          source?: string
          barcode?: string | null
          unit?: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          fiber_g?: number | null
          sugar_g?: number | null
          sodium_mg?: number | null
          serving_g?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          brand?: string | null
          category?: string | null
          source?: string
          barcode?: string | null
          unit?: string
          kcal?: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          fiber_g?: number | null
          sugar_g?: number | null
          sodium_mg?: number | null
          serving_g?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      barcode_lookups: {
        Row: {
          id: string
          user_id: string
          barcode: string
          is_found: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          barcode: string
          is_found: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          barcode?: string
          is_found?: boolean
          created_at?: string
        }
        Relationships: []
      }
      nutrition_settings: {
        Row: {
          user_id: string
          is_enabled: boolean
          hide_numbers: boolean
          direction: string | null
          pace_kg_per_week: number | null
          kcal_override: number | null
          protein_override_g: number | null
          carbs_override_g: number | null
          fat_override_g: number | null
          training_day_carbs: boolean
          water_goal_ml: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          is_enabled?: boolean
          hide_numbers?: boolean
          direction?: string | null
          pace_kg_per_week?: number | null
          kcal_override?: number | null
          protein_override_g?: number | null
          carbs_override_g?: number | null
          fat_override_g?: number | null
          training_day_carbs?: boolean
          water_goal_ml?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          is_enabled?: boolean
          hide_numbers?: boolean
          direction?: string | null
          pace_kg_per_week?: number | null
          kcal_override?: number | null
          protein_override_g?: number | null
          carbs_override_g?: number | null
          fat_override_g?: number | null
          training_day_carbs?: boolean
          water_goal_ml?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_foods: {
        Row: {
          id: string
          user_id: string
          name: string
          brand: string | null
          unit: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          fiber_g: number | null
          sugar_g: number | null
          sodium_mg: number | null
          serving_g: number | null
          is_recipe: boolean
          recipe: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          brand?: string | null
          unit?: string
          kcal: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          fiber_g?: number | null
          sugar_g?: number | null
          sodium_mg?: number | null
          serving_g?: number | null
          is_recipe?: boolean
          recipe?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          brand?: string | null
          unit?: string
          kcal?: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          fiber_g?: number | null
          sugar_g?: number | null
          sodium_mg?: number | null
          serving_g?: number | null
          is_recipe?: boolean
          recipe?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          id: string
          user_id: string
          name: string
          items: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          items: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          items?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      food_logs: {
        Row: {
          id: string
          user_id: string
          logged_on: string
          meal_slot: string
          food_id: string | null
          user_food_id: string | null
          food_name: string
          unit: string
          grams: number
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          fiber_g: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          logged_on: string
          meal_slot: string
          food_id?: string | null
          user_food_id?: string | null
          food_name?: string
          unit?: string
          grams: number
          kcal?: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          fiber_g?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          logged_on?: string
          meal_slot?: string
          food_id?: string | null
          user_food_id?: string | null
          food_name?: string
          unit?: string
          grams?: number
          kcal?: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          fiber_g?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_logs_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_logs_user_food_id_user_id_fkey"
            columns: ["user_food_id",  "user_id"]
            isOneToOne: false
            referencedRelation: "user_foods"
            referencedColumns: ["id",  "user_id"]
          }
        ]
      }
      food_favorites: {
        Row: {
          id: string
          user_id: string
          food_id: string | null
          user_food_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          food_id?: string | null
          user_food_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          food_id?: string | null
          user_food_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_favorites_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_favorites_user_food_id_user_id_fkey"
            columns: ["user_food_id",  "user_id"]
            isOneToOne: false
            referencedRelation: "user_foods"
            referencedColumns: ["id",  "user_id"]
          }
        ]
      }
      water_logs: {
        Row: {
          user_id: string
          logged_on: string
          ml: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          logged_on: string
          ml?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          logged_on?: string
          ml?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      coach_threads: {
        Row: {
          id: string
          user_id: string
          kind: string
          adaptation_id: string | null
          last_message_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          kind: string
          adaptation_id?: string | null
          last_message_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          kind?: string
          adaptation_id?: string | null
          last_message_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_threads_adaptation_id_fkey"
            columns: ["adaptation_id"]
            isOneToOne: false
            referencedRelation: "plan_adaptations"
            referencedColumns: ["id"]
          }
        ]
      }
      coach_messages: {
        Row: {
          id: string
          thread_id: string
          user_id: string
          role: string
          kind: string
          content: string
          trigger: string | null
          trigger_key: string | null
          created_at: string
        }
        Insert: {
          id?: string
          thread_id: string
          user_id?: string
          role: string
          kind?: string
          content: string
          trigger?: string | null
          trigger_key?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          thread_id?: string
          user_id?: string
          role?: string
          kind?: string
          content?: string
          trigger?: string | null
          trigger_key?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_messages_thread_id_user_id_fkey"
            columns: ["thread_id",  "user_id"]
            isOneToOne: false
            referencedRelation: "coach_threads"
            referencedColumns: ["id",  "user_id"]
          }
        ]
      }
      coach_proposals: {
        Row: {
          id: string
          user_id: string
          message_id: string
          plan_id: string
          kind: string
          change: Json
          diff: Json
          reason: string
          status: string
          expires_at: string
          decided_at: string | null
          result_job_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          message_id: string
          plan_id: string
          kind: string
          change: Json
          diff?: Json
          reason: string
          status?: string
          expires_at?: string
          decided_at?: string | null
          result_job_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          message_id?: string
          plan_id?: string
          kind?: string
          change?: Json
          diff?: Json
          reason?: string
          status?: string
          expires_at?: string
          decided_at?: string | null
          result_job_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_proposals_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "coach_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_proposals_plan_id_user_id_fkey"
            columns: ["plan_id",  "user_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id",  "user_id"]
          }
        ]
      }
      coach_notes: {
        Row: {
          user_id: string
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent: string | null
          last_sent_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent?: string | null
          last_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          user_agent?: string | null
          last_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_prefs: {
        Row: {
          user_id: string
          inactivity: boolean
          weekly_recap: boolean
          milestone: boolean
          plan_ready: boolean
          quiet_start: number
          quiet_end: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          inactivity?: boolean
          weekly_recap?: boolean
          milestone?: boolean
          plan_ready?: boolean
          quiet_start?: number
          quiet_end?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          inactivity?: boolean
          weekly_recap?: boolean
          milestone?: boolean
          plan_ready?: boolean
          quiet_start?: number
          quiet_end?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          id: string
          user_id: string
          kind: string
          dedupe_key: string
          delivered: number
          sent_at: string
        }
        Insert: {
          id?: string
          user_id: string
          kind: string
          dedupe_key: string
          delivered?: number
          sent_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          kind?: string
          dedupe_key?: string
          delivered?: number
          sent_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      apply_plan_week: {
        Args: {
          p_plan: string
          p_from_week: number
          p_kind: string
          p_items: Json
          p_summary: Json
        }
        Returns: boolean
      }
      complete_onboarding: {
        Args: { goal: Json }
        Returns: string
      }
      current_tier: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      due_plan_adaptations: {
        Args: { p_limit?: number }
        Returns: {
          plan_id: string
          user_id: string
          week_index: number
          is_conservative: boolean
          block_start: string
          adapt_failures: number
          week_from: string
          week_to: string
        }[]
      }
      progress_daily: {
        Args: { days?: number }
        Returns: {
          day: string
          activity: string
          sessions: number
          minutes: number
          distance_km: number
        }[]
      }
      progress_muscles: {
        Args: { days?: number }
        Returns: { muscle: string; sets: number }[]
      }
      progress_prs: {
        Args: { max_rows?: number }
        Returns: {
          exercise_key: string
          exercise_id: string | null
          exercise_name: string
          day: string
          e1rm: number
          weight_kg: number
          reps: number
          previous_e1rm: number
        }[]
      }
      progress_runs: {
        Args: { days?: number }
        Returns: {
          id: string
          day: string
          distance_km: number
          duration_minutes: number | null
          pace_seconds_per_km: number | null
        }[]
      }
      progress_strength: {
        Args: { days?: number }
        Returns: {
          exercise_key: string
          exercise_id: string | null
          exercise_name: string
          day: string
          e1rm: number
          weight_kg: number
          reps: number
        }[]
      }
      progress_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          current_streak_weeks: number
          best_streak_weeks: number
          total_sessions: number
          total_minutes: number
          sessions_this_month: number
          minutes_this_month: number
        }[]
      }
      register_push_subscription: {
        Args: { p_endpoint: string; p_p256dh: string; p_auth: string; p_user_agent?: string | null }
        Returns: string
      }
      record_plan_adapt_failure: {
        Args: { p_plan: string }
        Returns: undefined
      }
      save_generated_plan: {
        Args: { job_id: string; plan: Json }
        Returns: string
      }
      save_plan_for: {
        Args: { p_user: string; p_job: string; p_plan: Json }
        Returns: string
      }
      save_workout_log: {
        Args: { workout: Json; sets: Json }
        Returns: string
      }
      tier_of: {
        Args: { p_user: string }
        Returns: string
      }
      cache_barcode_food: {
        Args: {
          p_barcode: string
          p_name: string
          p_brand: string | null
          p_unit: string
          p_kcal: number
          p_protein_g: number
          p_carbs_g: number
          p_fat_g: number
          p_fiber_g: number | null
          p_sugar_g: number | null
          p_sodium_mg: number | null
          p_serving_g: number | null
        }
        Returns: string
      }
      copy_food_logs: {
        Args: { p_from: string; p_to: string; p_slot?: string | null }
        Returns: string[]
      }
      favorite_foods: {
        Args: Record<PropertyKey, never>
        Returns: {
          kind: string
          id: string
          name: string
          brand: string | null
          unit: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          serving_g: number | null
          is_recipe: boolean
        }[]
      }
      nutrition_trends: {
        Args: { p_days?: number }
        Returns: {
          day: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          entries: number
          water_ml: number
          weight_kg: number | null
          trained: boolean
        }[]
      }
      recent_foods: {
        Args: { p_limit?: number }
        Returns: {
          kind: string
          id: string
          name: string
          brand: string | null
          unit: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          serving_g: number | null
          is_recipe: boolean
          last_grams: number
          last_logged_at: string
        }[]
      }
      search_foods: {
        Args: { p_query: string; p_limit?: number }
        Returns: {
          kind: string
          id: string
          name: string
          brand: string | null
          unit: string
          kcal: number
          protein_g: number
          carbs_g: number
          fat_g: number
          serving_g: number | null
          is_recipe: boolean
        }[]
      }
      apply_coach_proposal: {
        Args: { p_proposal: string; p_items: Json; p_sessions: Json; p_job?: string | null }
        Returns: string
      }
      coach_outreach_candidates: {
        Args: { p_limit?: number }
        Returns: {
          user_id: string
          plan_id: string
          block_start: string
          timezone: string
          local_date: string
        }[]
      }
      due_coach_checkins: {
        Args: { p_limit?: number }
        Returns: {
          adaptation_id: string
          user_id: string
          plan_id: string
          week_index: number
          kind: string
          progressed: number
          eased: number
          week_from: string
          week_to: string
        }[]
      }
      reject_coach_proposal: {
        Args: { p_proposal: string; p_expire?: boolean }
        Returns: string
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
