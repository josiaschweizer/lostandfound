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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ai_calls: {
        Row: {
          action: string
          created_at: string
          duration_ms: number
          id: number
          ok: boolean
          organisation_id: string | null
          tokens_in: number | null
          tokens_out: number | null
        }
        Insert: {
          action: string
          created_at?: string
          duration_ms: number
          id?: never
          ok: boolean
          organisation_id?: string | null
          tokens_in?: number | null
          tokens_out?: number | null
        }
        Update: {
          action?: string
          created_at?: string
          duration_ms?: number
          id?: never
          ok?: boolean
          organisation_id?: string | null
          tokens_in?: number | null
          tokens_out?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_calls_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      color_relations: {
        Row: {
          color: Database["public"]["Enums"]["item_color"]
          related: Database["public"]["Enums"]["item_color"]
        }
        Insert: {
          color: Database["public"]["Enums"]["item_color"]
          related: Database["public"]["Enums"]["item_color"]
        }
        Update: {
          color?: Database["public"]["Enums"]["item_color"]
          related?: Database["public"]["Enums"]["item_color"]
        }
        Relationships: []
      }
      found_item_internal: {
        Row: {
          identifying_feature: string
          internal_note: string
          item_id: string
          organisation_id: string
          storage_location: string
        }
        Insert: {
          identifying_feature?: string
          internal_note?: string
          item_id: string
          organisation_id: string
          storage_location: string
        }
        Update: {
          identifying_feature?: string
          internal_note?: string
          item_id?: string
          organisation_id?: string
          storage_location?: string
        }
        Relationships: [
          {
            foreignKeyName: "found_item_internal_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: true
            referencedRelation: "found_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "found_item_internal_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      found_items: {
        Row: {
          brand: string | null
          category: Database["public"]["Enums"]["item_category"]
          colors: Database["public"]["Enums"]["item_color"][]
          created_at: string
          created_by: string | null
          found_location: string
          found_on: string
          id: string
          is_public: boolean
          item_number: string
          organisation_id: string
          photo_path: string | null
          public_description: string
          status: Database["public"]["Enums"]["item_status"]
          title: string
          updated_at: string
        }
        Insert: {
          brand?: string | null
          category: Database["public"]["Enums"]["item_category"]
          colors: Database["public"]["Enums"]["item_color"][]
          created_at?: string
          created_by?: string | null
          found_location: string
          found_on: string
          id?: string
          is_public?: boolean
          item_number: string
          organisation_id: string
          photo_path?: string | null
          public_description?: string
          status?: Database["public"]["Enums"]["item_status"]
          title: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category?: Database["public"]["Enums"]["item_category"]
          colors?: Database["public"]["Enums"]["item_color"][]
          created_at?: string
          created_by?: string | null
          found_location?: string
          found_on?: string
          id?: string
          is_public?: boolean
          item_number?: string
          organisation_id?: string
          photo_path?: string | null
          public_description?: string
          status?: Database["public"]["Enums"]["item_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "found_items_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      item_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          field: string
          id: number
          item_id: string
          new_value: string | null
          old_value: string | null
          organisation_id: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          field: string
          id?: never
          item_id: string
          new_value?: string | null
          old_value?: string | null
          organisation_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          field?: string
          id?: never
          item_id?: string
          new_value?: string | null
          old_value?: string | null
          organisation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "item_history_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "found_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_history_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      item_number_counters: {
        Row: {
          next_seq: number
          organisation_id: string
          year: number
        }
        Insert: {
          next_seq?: number
          organisation_id: string
          year: number
        }
        Update: {
          next_seq?: number
          organisation_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "item_number_counters_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      loss_reports: {
        Row: {
          brand: string | null
          category: Database["public"]["Enums"]["item_category"]
          closed_at: string | null
          colors: Database["public"]["Enums"]["item_color"][]
          created_at: string
          description: string
          id: string
          lost_date_uncertain: boolean
          lost_from: string
          lost_location: string
          lost_to: string
          notify: boolean
          organisation_id: string | null
          private_feature: string
          reporter_email: string
          reporter_name: string | null
          status: Database["public"]["Enums"]["loss_report_status"]
          title: string
          token_hash: string
        }
        Insert: {
          brand?: string | null
          category: Database["public"]["Enums"]["item_category"]
          closed_at?: string | null
          colors?: Database["public"]["Enums"]["item_color"][]
          created_at?: string
          description?: string
          id?: string
          lost_date_uncertain?: boolean
          lost_from: string
          lost_location?: string
          lost_to: string
          notify?: boolean
          organisation_id?: string | null
          private_feature?: string
          reporter_email: string
          reporter_name?: string | null
          status?: Database["public"]["Enums"]["loss_report_status"]
          title: string
          token_hash: string
        }
        Update: {
          brand?: string | null
          category?: Database["public"]["Enums"]["item_category"]
          closed_at?: string | null
          colors?: Database["public"]["Enums"]["item_color"][]
          created_at?: string
          description?: string
          id?: string
          lost_date_uncertain?: boolean
          lost_from?: string
          lost_location?: string
          lost_to?: string
          notify?: boolean
          organisation_id?: string | null
          private_feature?: string
          reporter_email?: string
          reporter_name?: string | null
          status?: Database["public"]["Enums"]["loss_report_status"]
          title?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "loss_reports_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      match_suggestions: {
        Row: {
          created_at: string
          item_id: string
          loss_report_id: string
          notified_at: string | null
          reasons: Json
          score: number
          source: string
        }
        Insert: {
          created_at?: string
          item_id: string
          loss_report_id: string
          notified_at?: string | null
          reasons?: Json
          score: number
          source: string
        }
        Update: {
          created_at?: string
          item_id?: string
          loss_report_id?: string
          notified_at?: string | null
          reasons?: Json
          score?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_suggestions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "found_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_suggestions_loss_report_id_fkey"
            columns: ["loss_report_id"]
            isOneToOne: false
            referencedRelation: "loss_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          full_name: string
          organisation_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name: string
          organisation_id: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          organisation_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          address: string
          contact_email: string
          contact_phone: string | null
          created_at: string
          drop_off_location: string
          id: string
          name: string
          opening_hours: string
          pickup_rules: string | null
          retention_days: number
          short_code: string
          slug: string
          type: Database["public"]["Enums"]["organisation_type"]
        }
        Insert: {
          address: string
          contact_email: string
          contact_phone?: string | null
          created_at?: string
          drop_off_location: string
          id?: string
          name: string
          opening_hours: string
          pickup_rules?: string | null
          retention_days?: number
          short_code: string
          slug: string
          type: Database["public"]["Enums"]["organisation_type"]
        }
        Update: {
          address?: string
          contact_email?: string
          contact_phone?: string | null
          created_at?: string
          drop_off_location?: string
          id?: string
          name?: string
          opening_hours?: string
          pickup_rules?: string | null
          retention_days?: number
          short_code?: string
          slug?: string
          type?: Database["public"]["Enums"]["organisation_type"]
        }
        Relationships: []
      }
      query_expansions: {
        Row: {
          category: Database["public"]["Enums"]["item_category"] | null
          created_at: string
          term: string
          terms: string[]
        }
        Insert: {
          category?: Database["public"]["Enums"]["item_category"] | null
          created_at?: string
          term: string
          terms?: string[]
        }
        Update: {
          category?: Database["public"]["Enums"]["item_category"] | null
          created_at?: string
          term?: string
          terms?: string[]
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          count: number
          key_hash: string
          window_start: string
        }
        Insert: {
          bucket: string
          count?: number
          key_hash: string
          window_start: string
        }
        Update: {
          bucket?: string
          count?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      return_requests: {
        Row: {
          claimant_email: string
          claimant_name: string
          claimant_phone: string | null
          completed_at: string | null
          confirmed_at: string | null
          created_at: string
          decision_note: string | null
          id: string
          item_id: string
          message: string
          organisation_id: string
          pickup_by_other: boolean
          pickup_instructions: string | null
          pickup_person_name: string | null
          recognition_text: string
          rejected_at: string | null
          status: Database["public"]["Enums"]["request_status"]
          token_hash: string
        }
        Insert: {
          claimant_email: string
          claimant_name: string
          claimant_phone?: string | null
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          decision_note?: string | null
          id?: string
          item_id: string
          message?: string
          organisation_id: string
          pickup_by_other?: boolean
          pickup_instructions?: string | null
          pickup_person_name?: string | null
          recognition_text: string
          rejected_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          token_hash: string
        }
        Update: {
          claimant_email?: string
          claimant_name?: string
          claimant_phone?: string | null
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          decision_note?: string | null
          id?: string
          item_id?: string
          message?: string
          organisation_id?: string
          pickup_by_other?: boolean
          pickup_instructions?: string | null
          pickup_person_name?: string | null
          recognition_text?: string
          rejected_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_requests_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "found_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      search_synonyms: {
        Row: {
          group_id: number
          term: string
        }
        Insert: {
          group_id: number
          term: string
        }
        Update: {
          group_id?: number
          term?: string
        }
        Relationships: []
      }
      simulated_emails: {
        Row: {
          body: string
          created_at: string
          delivery_note: string | null
          delivery_status: Database["public"]["Enums"]["email_delivery_status"]
          id: string
          link_path: string | null
          loss_report_id: string | null
          organisation_id: string | null
          recipient: string
          return_request_id: string | null
          sent_at: string | null
          subject: string
        }
        Insert: {
          body: string
          created_at?: string
          delivery_note?: string | null
          delivery_status?: Database["public"]["Enums"]["email_delivery_status"]
          id?: string
          link_path?: string | null
          loss_report_id?: string | null
          organisation_id?: string | null
          recipient: string
          return_request_id?: string | null
          sent_at?: string | null
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          delivery_note?: string | null
          delivery_status?: Database["public"]["Enums"]["email_delivery_status"]
          id?: string
          link_path?: string | null
          loss_report_id?: string | null
          organisation_id?: string | null
          recipient?: string
          return_request_id?: string | null
          sent_at?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulated_emails_loss_report_id_fkey"
            columns: ["loss_report_id"]
            isOneToOne: false
            referencedRelation: "loss_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulated_emails_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulated_emails_return_request_id_fkey"
            columns: ["return_request_id"]
            isOneToOne: false
            referencedRelation: "return_requests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_items: {
        Row: {
          brand: string | null
          category: Database["public"]["Enums"]["item_category"] | null
          colors: Database["public"]["Enums"]["item_color"][] | null
          created_at: string | null
          found_location: string | null
          found_on: string | null
          id: string | null
          item_number: string | null
          organisation_id: string | null
          photo_path: string | null
          public_description: string | null
          status: Database["public"]["Enums"]["item_status"] | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: "found_items_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      ai_allow: {
        Args: {
          p_daily_limit: number
          p_key: string
          p_limit: number
          p_window_seconds: number
        }
        Returns: string
      }
      ai_get_expansion: {
        Args: {
          p_term: string
        }
        Returns: Json
      }
      ai_item_context: {
        Args: {
          p_item_id: string
          p_organisation_id: string
        }
        Returns: Json
      }
      ai_item_json: {
        Args: {
          i: Database["public"]["Tables"]["found_items"]["Row"]
        }
        Returns: Json
      }
      ai_log: {
        Args: {
          p_action: string
          p_duration_ms: number
          p_ok: boolean
          p_organisation_id: string
          p_tokens_in: number
          p_tokens_out: number
        }
        Returns: undefined
      }
      ai_loss_context: {
        Args: {
          p_loss_id?: string
          p_organisation_id?: string
          p_token?: string
        }
        Returns: Json
      }
      ai_loss_json: {
        Args: {
          r: Database["public"]["Tables"]["loss_reports"]["Row"]
        }
        Returns: Json
      }
      ai_put_expansion: {
        Args: {
          p_category: string
          p_term: string
          p_terms: string[]
        }
        Returns: undefined
      }
      ai_stats: {
        Args: never
        Returns: Json
      }
      ai_store_matches: {
        Args: {
          p_pairs: Json
        }
        Returns: number
      }
      check_rate_limit: {
        Args: {
          p_bucket: string
          p_limit: number
          p_window: unknown
        }
        Returns: undefined
      }
      close_loss_report: {
        Args: {
          p_report_id: string
        }
        Returns: undefined
      }
      close_my_loss: {
        Args: {
          p_token: string
        }
        Returns: boolean
      }
      complete_claim: {
        Args: {
          p_claim_id: string
        }
        Returns: undefined
      }
      create_claim: {
        Args: {
          p_email: string
          p_item_id: string
          p_message: string
          p_name: string
          p_phone: string
          p_pickup_by_other: boolean
          p_pickup_person_name: string
          p_recognition_text: string
        }
        Returns: string
      }
      create_loss_report: {
        Args: {
          p_brand: string
          p_category: Database["public"]["Enums"]["item_category"]
          p_colors: Database["public"]["Enums"]["item_color"][]
          p_description: string
          p_email: string
          p_lost_date_uncertain: boolean
          p_lost_from: string
          p_lost_location: string
          p_lost_to: string
          p_name: string
          p_organisation_id: string
          p_private_feature: string
          p_title: string
        }
        Returns: string
      }
      current_member_role: {
        Args: never
        Returns: Database["public"]["Enums"]["member_role"]
      }
      current_organisation_id: {
        Args: never
        Returns: string
      }
      decide_claim: {
        Args: {
          p_claim_id: string
          p_confirm: boolean
          p_text?: string
        }
        Returns: undefined
      }
      email_setting: {
        Args: {
          p_name: string
        }
        Returns: string
      }
      get_my_claim: {
        Args: {
          p_token: string
        }
        Returns: Json
      }
      get_my_loss: {
        Args: {
          p_token: string
        }
        Returns: Json
      }
      greeting: {
        Args: {
          p_name: string
        }
        Returns: string
      }
      hash_token: {
        Args: {
          p_token: string
        }
        Returns: string
      }
      is_email: {
        Args: {
          p_value: string
        }
        Returns: boolean
      }
      is_stopword: {
        Args: {
          p_word: string
        }
        Returns: boolean
      }
      ki_reasons: {
        Args: {
          p_reasons: Json
        }
        Returns: string[]
      }
      match_eval: {
        Args: {
          i: Database["public"]["Tables"]["found_items"]["Row"]
          r_brand: string
          r_category: Database["public"]["Enums"]["item_category"]
          r_colors: Database["public"]["Enums"]["item_color"][]
          r_description: string
          r_from: string
          r_location: string
          r_organisation_id: string
          r_title: string
          r_to: string
        }
        Returns: {
          reasons: string[]
          score: number
        }[]
      }
      match_for_draft: {
        Args: {
          p_brand: string
          p_category: Database["public"]["Enums"]["item_category"]
          p_colors: Database["public"]["Enums"]["item_color"][]
          p_description: string
          p_lost_from: string
          p_lost_location: string
          p_lost_to: string
          p_organisation_id: string
          p_title: string
        }
        Returns: Json
      }
      match_for_item: {
        Args: {
          p_item_id: string
        }
        Returns: Json
      }
      match_for_loss: {
        Args: {
          p_report_id: string
        }
        Returns: Json
      }
      match_items: {
        Args: {
          p_limit: number
          p_min_score: number
          p_public_only: boolean
          r_brand: string
          r_category: Database["public"]["Enums"]["item_category"]
          r_colors: Database["public"]["Enums"]["item_color"][]
          r_description: string
          r_from: string
          r_location: string
          r_organisation_id: string
          r_title: string
          r_to: string
        }
        Returns: {
          item_id: string
          reasons: string[]
          score: number
        }[]
      }
      new_token: {
        Args: never
        Returns: string
      }
      normalize_text: {
        Args: {
          p_text: string
        }
        Returns: string
      }
      notify_loss_match: {
        Args: {
          p_item_id: string
          p_report_id: string
        }
        Returns: boolean
      }
      public_match_json: {
        Args: {
          p_item_id: string
          p_reasons: string[]
          p_score: number
          p_with_score: boolean
        }
        Returns: Json
      }
      purge_old_contacts: {
        Args: never
        Returns: number
      }
      queue_email: {
        Args: {
          p_body: string
          p_link_path?: string
          p_loss_report_id?: string
          p_organisation_id: string
          p_recipient: string
          p_return_request_id?: string
          p_subject: string
        }
        Returns: undefined
      }
      request_client_key: {
        Args: never
        Returns: string
      }
      require_admin: {
        Args: never
        Returns: string
      }
      require_staff: {
        Args: never
        Returns: string
      }
      reset_demo: {
        Args: never
        Returns: undefined
      }
      save_item: {
        Args: {
          p_brand: string
          p_category: Database["public"]["Enums"]["item_category"]
          p_colors: Database["public"]["Enums"]["item_color"][]
          p_found_location: string
          p_found_on: string
          p_identifying_feature: string
          p_internal_note: string
          p_is_public: boolean
          p_item_id: string
          p_photo_path: string
          p_public_description: string
          p_storage_location: string
          p_title: string
        }
        Returns: Json
      }
      seed_demo_data: {
        Args: never
        Returns: undefined
      }
      set_item_status: {
        Args: {
          p_item_id: string
          p_status: Database["public"]["Enums"]["item_status"]
        }
        Returns: undefined
      }
      set_loss_notify: {
        Args: {
          p_notify: boolean
          p_token: string
        }
        Returns: boolean
      }
      staff_match_counts: {
        Args: never
        Returns: Json
      }
      stem_word: {
        Args: {
          p_word: string
        }
        Returns: string
      }
      text_keywords: {
        Args: {
          p_text: string
        }
        Returns: {
          stem: string
          word: string
        }[]
      }
      today_ch: {
        Args: never
        Returns: string
      }
      update_organisation_profile: {
        Args: {
          p_contact_email: string
          p_contact_phone: string
          p_drop_off_location: string
          p_opening_hours: string
          p_pickup_rules: string
          p_retention_days: number
        }
        Returns: undefined
      }
    }
    Enums: {
      email_delivery_status: "pending" | "sent" | "failed" | "skipped"
      item_category:
        | "electronics"
        | "clothing"
        | "keys"
        | "bags"
        | "wallets"
        | "id_cards"
        | "jewellery"
        | "sports"
        | "other"
      item_color:
        | "black"
        | "grey"
        | "white"
        | "beige"
        | "brown"
        | "red"
        | "pink"
        | "orange"
        | "yellow"
        | "green"
        | "turquoise"
        | "blue"
        | "violet"
        | "silver"
        | "gold"
        | "multicolor"
      item_status: "available" | "reserved" | "returned" | "disposed"
      loss_report_status: "open" | "closed"
      member_role: "staff" | "admin"
      organisation_type:
        | "school"
        | "lost_property_office"
        | "company"
        | "leisure"
        | "other"
      request_status: "open" | "confirmed" | "rejected" | "completed"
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
      email_delivery_status: ["pending", "sent", "failed", "skipped"],
      item_category: [
        "electronics",
        "clothing",
        "keys",
        "bags",
        "wallets",
        "id_cards",
        "jewellery",
        "sports",
        "other",
      ],
      item_color: [
        "black",
        "grey",
        "white",
        "beige",
        "brown",
        "red",
        "pink",
        "orange",
        "yellow",
        "green",
        "turquoise",
        "blue",
        "violet",
        "silver",
        "gold",
        "multicolor",
      ],
      item_status: ["available", "reserved", "returned", "disposed"],
      loss_report_status: ["open", "closed"],
      member_role: ["staff", "admin"],
      organisation_type: [
        "school",
        "lost_property_office",
        "company",
        "leisure",
        "other",
      ],
      request_status: ["open", "confirmed", "rejected", "completed"],
    },
  },
} as const
