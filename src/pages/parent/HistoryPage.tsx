import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { Card, EmptyState, PageHeader, Spinner } from "../../components/ui";
import StatusBadge from "../../components/StatusBadge";
import { formatDate } from "../../lib/format";
import type { Checkin, Child, Church, DailyActivity, ServiceTime } from "../../lib/types";

type CheckinRow = Checkin & {
  children: Child;
  churches: Church;
  service_times: ServiceTime;
};

export default function HistoryPage() {
  const { profile } = useAuth();
  const [checkins, setCheckins] = useState<CheckinRow[]>([]);
  const [activities, setActivities] = useState<DailyActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      setLoading(true);
      const { data: childrenData } = await supabase
        .from("children")
        .select("id")
        .eq("parent_id", profile.id);
      const childIds = (childrenData ?? []).map((c: { id: string }) => c.id);

      if (childIds.length === 0) {
        setLoading(false);
        return;
      }

      const [checkinsRes, activitiesRes] = await Promise.all([
        supabase
          .from("checkins")
          .select("*, children(*), churches(*), service_times(*)")
          .in("child_id", childIds)
          .order("checkin_date", { ascending: false })
          .order("requested_at", { ascending: false }),
        supabase.from("daily_activities").select("*"),
      ]);

      setCheckins((checkinsRes.data as CheckinRow[]) ?? []);
      setActivities((activitiesRes.data as DailyActivity[]) ?? []);
      setLoading(false);
    })();
  }, [profile]);

  function activitiesFor(c: CheckinRow) {
    return activities.filter(
      (a) =>
        a.church_id === c.church_id &&
        a.service_time_id === c.service_time_id &&
        a.activity_date === c.checkin_date
    );
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Histórico"
        subtitle="Check-ins anteriores e atividades realizadas."
      />
      {checkins.length === 0 ? (
        <EmptyState title="Ainda não há histórico" />
      ) : (
        <div className="space-y-3">
          {checkins.map((c) => {
            const acts = activitiesFor(c);
            return (
              <Card key={c.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{c.children.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {formatDate(c.checkin_date)} · {c.churches.name}
                      {c.daily_number != null &&
                        ` · Nº ${String(c.daily_number).padStart(2, "0")}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.status} />
                    <Link
                      to={`/pai/conversa/${c.id}`}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      ver conversa
                    </Link>
                  </div>
                </div>
                {acts.length > 0 && (
                  <div className="mt-3 border-t border-gray-100 pt-2">
                    <p className="mb-1 text-xs font-medium text-gray-500">
                      Atividades do dia
                    </p>
                    <ul className="list-inside list-disc text-sm text-gray-700">
                      {acts.map((a) => (
                        <li key={a.id}>{a.description}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
