import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { useRealtimeRefresh } from "../../lib/useRealtimeRefresh";
import {
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  PageHeader,
  Select,
  Spinner,
} from "../../components/ui";
import StatusBadge from "../../components/StatusBadge";
import { formatServiceTime, formatTime } from "../../lib/format";
import type { Checkin, Child, Church, ServiceTime } from "../../lib/types";

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function RequestCheckinPage() {
  const { profile } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [churches, setChurches] = useState<Church[]>([]);
  const [serviceTimes, setServiceTimes] = useState<ServiceTime[]>([]);
  const [todayCheckins, setTodayCheckins] = useState<(Checkin & { children: Child })[]>([]);

  const [churchId, setChurchId] = useState("");
  const [serviceTimeId, setServiceTimeId] = useState("");
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    if (!profile) return;
    setLoading(true);
    const [childrenRes, churchesRes, checkinsRes] = await Promise.all([
      supabase.from("children").select("*").eq("parent_id", profile.id),
      supabase.from("churches").select("*").order("name"),
      supabase
        .from("checkins")
        .select("*, children(*)")
        .eq("checkin_date", todayStr())
        .order("requested_at", { ascending: false }),
    ]);
    setChildren((childrenRes.data as Child[]) ?? []);
    setChurches((churchesRes.data as Church[]) ?? []);
    setTodayCheckins((checkinsRes.data as (Checkin & { children: Child })[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  useRealtimeRefresh("checkins", loadAll, [profile?.id]);

  useEffect(() => {
    if (!churchId) {
      setServiceTimes([]);
      setServiceTimeId("");
      return;
    }
    supabase
      .from("service_times")
      .select("*")
      .eq("church_id", churchId)
      .eq("active", true)
      .then(({ data }) => setServiceTimes((data as ServiceTime[]) ?? []));
  }, [churchId]);

  const checkedInChildIds = useMemo(
    () => new Set(todayCheckins.map((c) => c.child_id)),
    [todayCheckins]
  );
  const availableChildren = children.filter((c) => !checkedInChildIds.has(c.id));

  function toggleChild(id: string) {
    setSelectedChildIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    if (!churchId || !serviceTimeId || selectedChildIds.length === 0) {
      setError("Escolha a igreja, o horário e ao menos um filho.");
      return;
    }
    setSaving(true);
    setError(null);
    const rows = selectedChildIds.map((child_id) => ({
      child_id,
      church_id: churchId,
      service_time_id: serviceTimeId,
      requested_by: profile.id,
      status: "requested" as const,
    }));
    const { error } = await supabase.from("checkins").insert(rows);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSelectedChildIds([]);
    loadAll();
  }

  async function cancelRequest(id: string) {
    if (!confirm("Cancelar esta solicitação de check-in?")) return;
    await supabase.from("checkins").delete().eq("id", id);
    loadAll();
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Solicitar check-in"
        subtitle="Escolha a igreja, o horário do culto e o(s) filho(s)."
      />

      {children.length === 0 ? (
        <EmptyState
          title="Cadastre um filho primeiro"
          description="Vá em “Meus filhos” para adicionar seu(s) filho(s)."
        />
      ) : availableChildren.length === 0 ? (
        <Card className="mb-5 text-sm text-gray-600">
          Todos os seus filhos já têm um check-in hoje. Veja o status abaixo.
        </Card>
      ) : (
        <Card className="mb-5">
          <form onSubmit={handleSubmit}>
            <Field label="Igreja">
              <Select
                required
                value={churchId}
                onChange={(e) => setChurchId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {churches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>

            {churchId && (
              <Field label="Horário do culto">
                {serviceTimes.length === 0 ? (
                  <p className="text-sm text-amber-700">
                    Nenhum horário cadastrado para esta igreja ainda.
                  </p>
                ) : (
                  <Select
                    required
                    value={serviceTimeId}
                    onChange={(e) => setServiceTimeId(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {serviceTimes.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label} ({formatServiceTime(st.weekday, st.time_of_day)})
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}

            <Field label="Filho(s)">
              <div className="space-y-2">
                {availableChildren.map((child) => (
                  <label
                    key={child.id}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedChildIds.includes(child.id)}
                      onChange={() => toggleChild(child.id)}
                    />
                    {child.full_name}
                  </label>
                ))}
              </div>
            </Field>

            <ErrorText>{error}</ErrorText>
            <Button type="submit" disabled={saving} className="w-full">
              {saving ? "Enviando..." : "Solicitar check-in"}
            </Button>
          </form>
        </Card>
      )}

      <h2 className="mb-2 text-sm font-semibold text-gray-700">Check-ins de hoje</h2>
      {todayCheckins.length === 0 ? (
        <EmptyState title="Nenhum check-in hoje ainda" />
      ) : (
        <div className="space-y-2">
          {todayCheckins.map((c) => (
            <Card key={c.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{c.children.full_name}</p>
                <p className="text-xs text-gray-500">
                  {c.status === "confirmed" && c.daily_number != null
                    ? `Nº do dia: ${String(c.daily_number).padStart(2, "0")} · `
                    : ""}
                  solicitado às {formatTime(c.requested_at)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={c.status} />
                {c.status === "requested" && (
                  <button
                    onClick={() => cancelRequest(c.id)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    cancelar
                  </button>
                )}
                {c.status === "confirmed" && (
                  <Link
                    to={`/pai/conversa/${c.id}`}
                    className="text-xs font-medium text-brand-700 hover:underline"
                  >
                    conversar
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
