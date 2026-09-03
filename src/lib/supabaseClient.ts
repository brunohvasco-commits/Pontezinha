import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// URL e chave publicável (anon) do projeto Supabase "pontezinha". Não são
// segredos — a chave publicável é feita para rodar no navegador e fica
// protegida pelas políticas de RLS do banco, não pela sua confidencialidade.
// Por isso podem ficar como padrão aqui, sem depender de variáveis de
// ambiente configuradas na hospedagem (Vercel, etc.). As variáveis
// VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY, se definidas, têm prioridade —
// útil para apontar para outro projeto Supabase (ex: staging) sem editar código.
const FALLBACK_URL = "https://gnhzmpxunpuwqdlmlgdw.supabase.co";
const FALLBACK_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImduaHptcHh1bnB1d3FkbG1sZ2R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NTc5MjYsImV4cCI6MjEwNDAzMzkyNn0.lNQDokiNBlxDVc8a4X_oNh8m9zDskHHPPVdkTXah9Ss";

const url = import.meta.env.VITE_SUPABASE_URL || FALLBACK_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_ANON_KEY;

export const supabase = createClient<Database>(url, anonKey);
