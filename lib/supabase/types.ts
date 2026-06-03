export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ChatRole = "user" | "assistant";

export type Database = {
  public: {
    Tables: {
      bots: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
          welcome_message: string;
          widget_token: string;
          allowed_domains: string[];
          daily_session_limit: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name?: string;
          color?: string;
          welcome_message?: string;
          widget_token?: string;
          allowed_domains?: string[];
          daily_session_limit?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
          welcome_message?: string;
          widget_token?: string;
          allowed_domains?: string[];
          daily_session_limit?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      faq_items: {
        Row: {
          id: string;
          bot_id: string;
          question: string;
          answer: string;
          order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bot_id: string;
          question: string;
          answer: string;
          order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bot_id?: string;
          question?: string;
          answer?: string;
          order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      chat_sessions: {
        Row: {
          id: string;
          bot_id: string;
          visitor_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          bot_id: string;
          visitor_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          bot_id?: string;
          visitor_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          role: ChatRole;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          role: ChatRole;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          role?: ChatRole;
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      chat_role: ChatRole;
    };
    CompositeTypes: Record<string, never>;
  };
};
