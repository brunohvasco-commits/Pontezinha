import { FormEvent, useEffect, useState } from "react";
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
  Textarea,
} from "../../components/ui";
import { formatDateTime, formatServiceTime } from "../../lib/format";
import type { DailyActivity, ServiceTime } from "../../lib/types";

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function ActivitiesPage() {
  const { profile } = useAuth();
  const [serviceTimes, setServiceTimes] = useState<ServiceTime[]>([]);
  const [activities, setActivities] = useState<DailyActivity[]>([]);
  const [serviceTimeId, setServiceTimeId] = useState("");
  const [date, setDate] = useState(todayStr());
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!profile?.church_id) return;
    const [stRes, actRes] = await Promise.all([
      supabase.from("service_times").select("*").eq("church_id", profile.church_id),
      supabase
        .from("daily_activities")
        .select("*")
        .eq("church_id", profile.church_id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    setServiceTimes((stRes.data as ServiceTime[]) ?? []);
    setActivities((actRes.data as DailyActivity[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.church_id]);

  useRealtimeRefresh("daily_activities", load, [profile?.church_id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile?.church_id) return;
    if (!serviceTimeId) {
      setError("Selecione o horário do culto.");
      return;
    }
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("daily_activities").insert({
      church_id: profile.church_id,
      service_time_id: serviceTimeId,
      activity_date: date,
      description,
      created_by: profile.id,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDescription("");
    load();
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Atividades do dia"
        subtitle="Registre o que foi aplicado na sessão para os pais verem."
      />

      <Card className="mb-5">
        <form onSubmit={handleSubmit}>
          <Field label="Horário do culto">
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
          </Field>
          <Field label="Data">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </Field>
          <Field label="Atividade aplicada">
            <Textarea
              required
              rows={3}
              placeholder="Ex: História bíblica sobre a arca de Noé + pintura"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Publicando..." : "Publicar atividade"}
          </Button>
        </form>
      </Card>

      <h2 className="mb-2 text-sm font-semibold text-gray-700">Publicadas recentemente</h2>
      {activities.length === 0 ? (
        <EmptyState title="Nenhuma atividade publicada ainda" />
      ) : (
        <div className="space-y-2">
          {activities.map((a) => (
            <Card key={a.id}>
              <p className="text-sm text-gray-800">{a.description}</p>
              <p className="mt-1 text-xs text-gray-400">
                {formatDateTime(a.created_at)}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
