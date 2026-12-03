export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          website_url: string | null;
          is_seeded: boolean;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          website_url?: string | null;
          is_seeded?: boolean;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          website_url?: string | null;
          is_seeded?: boolean;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      opportunities: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          organisation: string | null;
          category: string;
          opportunity_type: "personal" | "product";
          product_id: string | null;
          source_url: string | null;
          application_url: string | null;
          deadline_date: string | null;
          deadline_time: string | null;
          deadline_timezone: string;
          discovery_date: string;
          eligibility: string | null;
          geographic_restrictions: string | null;
          age_restrictions: string | null;
          benefits: string | null;
          cash_value: number | null;
          currency: string;
          non_cash_benefits: string | null;
          requirements: string | null;
          effort_estimate: "low" | "medium" | "high" | null;
          expected_decision_date: string | null;
          research_notes: string | null;
          status: string;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          organisation?: string | null;
          category?: string;
          opportunity_type: "personal" | "product";
          product_id?: string | null;
          source_url?: string | null;
          application_url?: string | null;
          deadline_date?: string | null;
          deadline_time?: string | null;
          deadline_timezone?: string;
          discovery_date?: string;
          eligibility?: string | null;
          geographic_restrictions?: string | null;
          age_restrictions?: string | null;
          benefits?: string | null;
          cash_value?: number | null;
          currency?: string;
          non_cash_benefits?: string | null;
          requirements?: string | null;
          effort_estimate?: "low" | "medium" | "high" | null;
          expected_decision_date?: string | null;
          research_notes?: string | null;
          status?: string;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          organisation?: string | null;
          category?: string;
          opportunity_type?: "personal" | "product";
          product_id?: string | null;
          source_url?: string | null;
          application_url?: string | null;
          deadline_date?: string | null;
          deadline_time?: string | null;
          deadline_timezone?: string;
          discovery_date?: string;
          eligibility?: string | null;
          geographic_restrictions?: string | null;
          age_restrictions?: string | null;
          benefits?: string | null;
          cash_value?: number | null;
          currency?: string;
          non_cash_benefits?: string | null;
          requirements?: string | null;
          effort_estimate?: "low" | "medium" | "high" | null;
          expected_decision_date?: string | null;
          research_notes?: string | null;
          status?: string;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunities_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          }
        ];
      };
      applications: {
        Row: {
          id: string;
          user_id: string;
          opportunity_id: string;
          status: string;
          submission_date: string | null;
          reference_number: string | null;
          confirmation: string | null;
          expected_decision_date: string | null;
          follow_up_date: string | null;
          interview_date: string | null;
          interview_time: string | null;
          interview_details: string | null;
          outcome_notes: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          opportunity_id: string;
          status?: string;
          submission_date?: string | null;
          reference_number?: string | null;
          confirmation?: string | null;
          expected_decision_date?: string | null;
          follow_up_date?: string | null;
          interview_date?: string | null;
          interview_time?: string | null;
          interview_details?: string | null;
          outcome_notes?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          opportunity_id?: string;
          status?: string;
          submission_date?: string | null;
          reference_number?: string | null;
          confirmation?: string | null;
          expected_decision_date?: string | null;
          follow_up_date?: string | null;
          interview_date?: string | null;
          interview_time?: string | null;
          interview_details?: string | null;
          outcome_notes?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          }
        ];
      };
      materials: {
        Row: {
          id: string;
          user_id: string;
          application_id: string;
          name: string;
          description: string | null;
          status: "needed" | "in_progress" | "ready" | "submitted";
          file_reference: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          application_id: string;
          name: string;
          description?: string | null;
          status?: "needed" | "in_progress" | "ready" | "submitted";
          file_reference?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          application_id?: string;
          name?: string;
          description?: string | null;
          status?: "needed" | "in_progress" | "ready" | "submitted";
          file_reference?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "materials_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          }
        ];
      };
      email_responses: {
        Row: {
          id: string;
          user_id: string;
          application_id: string;
          response_type: string;
          received_date: string;
          sender: string | null;
          summary: string;
          message_text: string | null;
          next_action: string | null;
          next_action_due: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          application_id: string;
          response_type: string;
          received_date?: string;
          sender?: string | null;
          summary: string;
          message_text?: string | null;
          next_action?: string | null;
          next_action_due?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          application_id?: string;
          response_type?: string;
          received_date?: string;
          sender?: string | null;
          summary?: string;
          message_text?: string | null;
          next_action?: string | null;
          next_action_due?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "email_responses_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          }
        ];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          notes: string | null;
          due_date: string;
          due_time: string | null;
          opportunity_id: string | null;
          application_id: string | null;
          completed_at: string | null;
          dismissed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string | null;
          due_date: string;
          due_time?: string | null;
          opportunity_id?: string | null;
          application_id?: string | null;
          completed_at?: string | null;
          dismissed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          notes?: string | null;
          due_date?: string;
          due_time?: string | null;
          opportunity_id?: string | null;
          application_id?: string | null;
          completed_at?: string | null;
          dismissed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminders_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reminders_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          }
        ];
      };
      activity_logs: {
        Row: {
          id: string;
          user_id: string;
          entity_type: string;
          entity_id: string | null;
          action: string;
          summary: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          entity_type: string;
          entity_id?: string | null;
          action: string;
          summary: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          entity_type?: string;
          entity_id?: string | null;
          action?: string;
          summary?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      user_settings: {
        Row: {
          user_id: string;
          display_name: string | null;
          timezone: string;
          browser_notifications: boolean;
          notify_deadlines: boolean;
          notify_follow_ups: boolean;
          remind_days_before: number;
          daily_brief_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          display_name?: string | null;
          timezone?: string;
          browser_notifications?: boolean;
          notify_deadlines?: boolean;
          notify_follow_ups?: boolean;
          remind_days_before?: number;
          daily_brief_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          display_name?: string | null;
          timezone?: string;
          browser_notifications?: boolean;
          notify_deadlines?: boolean;
          notify_follow_ups?: boolean;
          remind_days_before?: number;
          daily_brief_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notification_dismissals: {
        Row: {
          user_id: string;
          notification_key: string;
          dismissed_at: string;
        };
        Insert: {
          user_id: string;
          notification_key: string;
          dismissed_at?: string;
        };
        Update: {
          user_id?: string;
          notification_key?: string;
          dismissed_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Opportunity = Database["public"]["Tables"]["opportunities"]["Row"];
export type Application = Database["public"]["Tables"]["applications"]["Row"];
export type Material = Database["public"]["Tables"]["materials"]["Row"];
export type EmailResponse = Database["public"]["Tables"]["email_responses"]["Row"];
export type Reminder = Database["public"]["Tables"]["reminders"]["Row"];
export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"];
export type UserSettings = Database["public"]["Tables"]["user_settings"]["Row"];
export type NotificationDismissal = Database["public"]["Tables"]["notification_dismissals"]["Row"];

export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type OpportunityInsert = Database["public"]["Tables"]["opportunities"]["Insert"];
export type ApplicationInsert = Database["public"]["Tables"]["applications"]["Insert"];
export type MaterialInsert = Database["public"]["Tables"]["materials"]["Insert"];
export type EmailResponseInsert = Database["public"]["Tables"]["email_responses"]["Insert"];
export type ReminderInsert = Database["public"]["Tables"]["reminders"]["Insert"];
export type ActivityLogInsert = Database["public"]["Tables"]["activity_logs"]["Insert"];
export type UserSettingsInsert = Database["public"]["Tables"]["user_settings"]["Insert"];
export type NotificationDismissalInsert = Database["public"]["Tables"]["notification_dismissals"]["Insert"];
