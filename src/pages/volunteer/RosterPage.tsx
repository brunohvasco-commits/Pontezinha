import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { useRealtimeRefresh } from "../../lib/useRealtimeRefresh";
import { PageHeader, Select, Spinner } from "../../components/ui";
import ChildrenByAge, { type RosterRow } from "../../components/ChildrenByAge";
import { formatServiceTime } from "../../lib/format";
import type { Checkin, Child, ServiceTime } from "../../lib/types";

const todayStr = () => new Date().toISOString().slice(0, 10);

type Row = Checkin & { children: Child; service_times: ServiceTime };

export default function RosterPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [serviceTimeId, setServiceTimeId] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!profile?.church_id) return;
    const { data } = await supabase
      .from("checkins")
      .select("*, children(*), service_times(*)")
      .eq("church_id", profile.church_id)
      .eq("status", "confirmed")
      .eq("checkin_date", todayStr());
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.church_id]);

  useRealtimeRefresh("checkins", load, [profile?.church_id]);

  if (loading) return <Spinner />;

  const serviceTimesToday = Array.from(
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
    )}`,
  }));

  return (
    <div>
      <PageHeader
        title="Crianças presentes"
        subtitle="Lista de hoje, agrupada por idade."
      />
      {serviceTimesToday.length > 1 && (
        <div className="mb-4">
          <Select
            value={serviceTimeId}
            onChange={(e) => setServiceTimeId(e.target.value)}
          >
            <option value="">Todos os horários de hoje</option>
            {serviceTimesToday.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label} ({formatServiceTime(st.weekday, st.time_of_day)})
              </option>
            ))}
          </Select>
        </div>
      )}
      <ChildrenByAge rows={rosterRows} />
    </div>
  );
}
