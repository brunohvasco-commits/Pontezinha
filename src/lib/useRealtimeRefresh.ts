import { useEffect } from "react";
import { supabase } from "./supabaseClient";

/**
 * Reexecuta `onChange` sempre que houver INSERT/UPDATE/DELETE na tabela.
 * Simplicidade > granularidade: o app sempre refaz o fetch já filtrado por
 * RLS, então basta saber que "algo mudou".
 */
export function useRealtimeRefresh(
  table: string,
  onChange: () => void,
  deps: unknown[] = []
) {
  useEffect(() => {
    const channel = supabase
      .channel(`realtime:${table}:${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => onChange()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
