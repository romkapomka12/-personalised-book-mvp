// Schema-derived types for the checked-in migrations. Replace with Supabase CLI
// generated types after the hosted schema is applied; never infer from customer rows.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
type RequestRow = {
  id: string; idempotency_key: string; fingerprint: string; created_at: string;
  status: 'new' | 'reviewing' | 'waiting' | 'in_progress' | 'preview_sent' | 'completed' | 'cancelled';
  email: string; parent_name: string; child_name: string; child_age: number;
  book_language: 'uk' | 'en'; book_theme: 'space' | 'forest' | 'dinosaurs'; child_interests: string;
  notification_status: 'pending' | 'sending' | 'sent' | 'accepted' | 'failed' | 'unknown';
  notification_attempted_at: string | null; notification_finished_at: string | null;
};
type ConsentRow = { id: string; request_id: string; policy_version: string; accepted_at: string; purpose: 'request_review' };
type RateRow = { rate_key: string; window_started_at: string; attempts: number };
type Table<Row, Insert> = { Row: Row; Insert: Insert; Update: Partial<Row>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      requests: Table<RequestRow, Pick<RequestRow, 'idempotency_key' | 'fingerprint' | 'email' | 'child_name' | 'child_age' | 'book_language' | 'book_theme'> & Partial<RequestRow>>;
      consents: Table<ConsentRow, Pick<ConsentRow, 'request_id' | 'policy_version'> & Partial<ConsentRow>>;
      request_rate_limits: Table<RateRow, Pick<RateRow, 'rate_key'> & Partial<RateRow>>;
    };
    Views: { [_ in never]: never };
    Functions: {
      save_book_request: { Args: { p_input: Json; p_key: string; p_fingerprint: string; p_rate_key: string; p_policy_version: string }; Returns: Json };
      claim_request_notification: { Args: { p_request_id: string }; Returns: boolean };
      finish_request_notification: { Args: { p_request_id: string; p_status: string }; Returns: undefined };
      verify_request_security: { Args: Record<string, never>; Returns: Json };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
