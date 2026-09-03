import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { useRealtimeRefresh } from "../../lib/useRealtimeRefresh";
import { Button, Card, EmptyState, PageHeader, Spinner } from "../../components/ui";
import { formatAge, formatServiceTime, formatTime } from "../../lib/format";
import { notify } from "../../lib/notifications";
import type { Checkin, Child, ServiceTime } from "../../lib/types";

type Row = Checkin & { children: Child; service_times: ServiceTime };

export default function QueuePage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastCount, setLastCount] = useState<number | null>(null);

  async function load() {
    if (!profile?.church_id) return;
    const { data } = await supabase
      .from("checkins")
      .select("*, children(*), service_times(*)")
      .eq("church_id", profile.church_id)
      .eq("status", "requested")
      .order("requested_at");
    const list = (data as Row[]) ?? [];
    if (lastCount !== null && list.length > lastCount) {
      notify("Novo pedido de check-in", {
        body: "Há uma nova solicitação aguardando confirmação.",
      });
    }
    setLastCount(list.length);
    setRows(list);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.church_id]);

  useRealtimeRefresh("checkins", load, [profile?.church_id]);

  async function confirm(id: string) {
    setConfirmingId(id);
    setError(null);
    const { error } = await supabase.rpc("confirm_checkin", { p_checkin_id: id });
    setConfirmingId(null);
    if (error) {
      setError(error.message);
      return;
    }
    navigate(`/voluntario/etiqueta/${id}`);
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Fila de check-in"
        subtitle="Confirme presencialmente cada criança que chegar."
      />
      {error && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {rows.length === 0 ? (
        <EmptyState title="Nenhum pedido pendente no momento" />
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <Card key={r.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{r.children.full_name}</p>
                <p className="text-xs text-gray-500">
                  {formatAge(r.children.birth_date)} ·{" "}
                  {formatServiceTime(r.service_times.weekday, r.service_times.time_of_day)}{" "}
                  · solicitado às {formatTime(r.requested_at)}
                </p>
                {r.children.notes && (
                  <p className="mt-1 text-xs text-amber-700">⚠ {r.children.notes}</p>
                )}
              </div>
              <Button onClick={() => confirm(r.id)} disabled={confirmingId === r.id}>
                {confirmingId === r.id ? "Confirmando..." : "Confirmar"}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
