import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import {
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
} from "../../components/ui";
import { formatServiceTime } from "../../lib/format";
import type { Church, ServiceTime } from "../../lib/types";

const WEEKDAY_OPTIONS = [
  { value: 0, label: "Domingo" },
  { value: 1, label: "Segunda-feira" },
  { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" },
  { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" },
  { value: 6, label: "Sábado" },
];

export default function ServiceTimesPage() {
  const [churches, setChurches] = useState<Church[]>([]);
  const [churchId, setChurchId] = useState("");
  const [serviceTimes, setServiceTimes] = useState<ServiceTime[]>([]);
  const [label, setLabel] = useState("");
  const [weekday, setWeekday] = useState("0");
  const [time, setTime] = useState("10:00");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("churches")
      .select("*")
      .order("name")
      .then(({ data }) => {
        const list = (data as Church[]) ?? [];
        setChurches(list);
        if (list.length > 0) setChurchId(list[0].id);
        setLoading(false);
      });
  }, []);

  async function loadServiceTimes(id: string) {
    const { data } = await supabase
      .from("service_times")
      .select("*")
      .eq("church_id", id)
      .order("weekday");
    setServiceTimes((data as ServiceTime[]) ?? []);
  }

  useEffect(() => {
    if (churchId) loadServiceTimes(churchId);
  }, [churchId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!churchId) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("service_times").insert({
      church_id: churchId,
      label,
      weekday: Number(weekday),
      time_of_day: time,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setLabel("");
    loadServiceTimes(churchId);
  }

  async function toggleActive(st: ServiceTime) {
    await supabase
      .from("service_times")
      .update({ active: !st.active })
      .eq("id", st.id);
    loadServiceTimes(churchId);
  }

  async function remove(id: string) {
    if (!confirm("Remover este horário?")) return;
    const { error } = await supabase.from("service_times").delete().eq("id", id);
    if (error) alert(error.message);
    loadServiceTimes(churchId);
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Horários de culto"
        subtitle="Cadastre os horários disponíveis para check-in em cada igreja."
      />

      {churches.length === 0 ? (
        <EmptyState title="Cadastre uma igreja primeiro" />
      ) : (
        <>
          <Field label="Igreja">
            <Select value={churchId} onChange={(e) => setChurchId(e.target.value)}>
              {churches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>

          <Card className="mb-5">
            <form onSubmit={handleSubmit}>
              <Field label="Rótulo (ex: Culto da manhã)">
                <Input required value={label} onChange={(e) => setLabel(e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Dia da semana">
                  <Select value={weekday} onChange={(e) => setWeekday(e.target.value)}>
                    {WEEKDAY_OPTIONS.map((w) => (
                      <option key={w.value} value={w.value}>
                        {w.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Horário">
                  <Input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </Field>
              </div>
              <ErrorText>{error}</ErrorText>
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Salvando..." : "Adicionar horário"}
              </Button>
            </form>
          </Card>

          {serviceTimes.length === 0 ? (
            <EmptyState title="Nenhum horário cadastrado para esta igreja" />
          ) : (
            <div className="space-y-2">
              {serviceTimes.map((st) => (
                <Card key={st.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{st.label}</p>
                    <p className="text-xs text-gray-500">
                      {formatServiceTime(st.weekday, st.time_of_day)}
                      {!st.active && " · inativo"}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => toggleActive(st)}
                      className="text-xs text-brand-700 hover:underline"
                    >
                      {st.active ? "desativar" : "ativar"}
                    </button>
                    <button
                      onClick={() => remove(st.id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      remover
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
