// Tipos de domínio usados pelo app. Não é um `Database` gerado automaticamente
// pelo Supabase CLI, mas descreve o schema real criado nas migrations.

export type UserRole = "admin" | "parent" | "volunteer";
export type CheckinStatus = "requested" | "confirmed" | "checked_out";

export interface Church {
  id: string;
  name: string;
  created_at: string;
}

export interface ServiceTime {
  id: string;
  church_id: string;
  label: string;
  weekday: number | null;
  time_of_day: string | null;
  active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  church_id: string | null;
  approved: boolean;
  created_at: string;
}

export interface Child {
  id: string;
  parent_id: string;
  full_name: string;
  birth_date: string;
  notes: string | null;
  created_at: string;
}

export interface AuthorizedPickup {
  id: string;
  child_id: string;
  full_name: string;
  phone: string | null;
  relationship: string | null;
  created_at: string;
}

export interface Checkin {
  id: string;
  child_id: string;
  church_id: string;
  service_time_id: string;
  checkin_date: string;
  daily_number: number | null;
  status: CheckinStatus;
  requested_by: string;
  requested_at: string;
  confirmed_by: string | null;
  confirmed_at: string | null;
  checked_out_by_name: string | null;
  checked_out_by_relationship: string | null;
  checked_out_volunteer_id: string | null;
  checked_out_at: string | null;
}

export interface Message {
  id: string;
  checkin_id: string;
  sender_id: string;
  sender_role: UserRole;
  body: string;
  created_at: string;
  read_at: string | null;
}

export interface DailyActivity {
  id: string;
  church_id: string;
  service_time_id: string;
  activity_date: string;
  description: string;
  created_by: string;
  created_at: string;
}

// Placeholder mínimo para o generic <Database> do supabase-js.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;
