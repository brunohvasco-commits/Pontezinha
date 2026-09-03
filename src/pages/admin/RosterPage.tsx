import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { PageHeader, Field, Input, Select, Spinner } from "../../components/ui";
import ChildrenByAge, { type RosterRow } from "../../components/ChildrenByAge";
import { formatServiceTime } from "../../lib/format";
import type { Checkin, Child, Church, ServiceTime } from "../../lib/types";

const todayStr = () => new Date().toISOString().slice(0, 10);

type Row = Checkin & { children: Child; service_times: ServiceTime };

export default function AdminRosterPage() {
  const [churches, setChurches] = useState<Church[]>([]);
  const [churchId, setChurchId] = useState("");
  const [date, setDate] = useState(todayStr());
  const [serviceTimeId, setServiceTimeId] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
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
      });
  }, []);

  useEffect(() => {
    if (!churchId) return;
    setLoading(true);
    setServiceTimeId("");
    supabase
      .from("checkins")
      .select("*, children(*), service_times(*)")
      .eq("church_id", churchId)
      .eq("checkin_date", date)
      .in("status", ["confirmed", "checked_out"])
      .then(({ data }) => {
        setRows((data as Row[]) ?? []);
        setLoading(false);
      });
  }, [churchId, date]);

  const serviceTimesOnDate = Array.from(
    new Map(rows.map((r) => [r.service_times.id, r.service_times])).values()
  );

  const filteredRows = serviceTimeId
    ? rows.filter((r) => r.service_time_id === serviceTimeId)
    : rows;

  const rosterRows: RosterRow[] = filteredRows.map((r) => ({
    id: r.id,
    daily_number: r.daily_number,
    children: r.children,
    serviceTimeLabel: `${r.service_times.label} · ${formatServiceTime(
      r.service_times.weekday,
      r.service_times.time_of_day
    )}${r.status === "checked_out" ? " · check-out feito" : ""}`,
  }));

  return (
    <div>
      <PageHeader
        title="Crianças por idade"
        subtitle="Escolha a igreja e a data para ver a lista agrupada por idade."
      />

      <div className="mb-4 grid grid-cols-2 gap-3">
        <Field label="Igreja">
          <Select value={churchId} onChange={(e) => setChurchId(e.target.value)}>
            {churches.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Data">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>

      {serviceTimesOnDate.length > 1 && (
        <div className="mb-4">
          <Select value={serviceTimeId} onChange={(e) => setServiceTimeId(e.target.value)}>
            <option value="">Todos os horários do dia</option>
            {serviceTimesOnDate.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label} ({formatServiceTime(st.weekday, st.time_of_day)})
              </option>
            ))}
          </Select>
        </div>
      )}

      {loading ? <Spinner /> : <ChildrenByAge rows={rosterRows} />}
    </div>
  );
}
