import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { useRealtimeRefresh } from "../../lib/useRealtimeRefresh";
import { Card, EmptyState, PageHeader, Spinner } from "../../components/ui";
import { notify } from "../../lib/notifications";
import type { Checkin, Child } from "../../lib/types";

type Row = Checkin & { children: Child };

export default function VolunteerChatInboxPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!profile?.church_id) return;
    const { data } = await supabase
      .from("checkins")
      .select("*, children(*)")
      .eq("church_id", profile.church_id)
      .eq("status", "confirmed")
      .order("daily_number");
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.church_id]);

  useRealtimeRefresh("checkins", load, [profile?.church_id]);
  useRealtimeRefresh(
    "messages",
    () => notify("Nova mensagem de um responsável"),
    [profile?.church_id]
  );

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Mensagens"
        subtitle="Converse com os responsáveis das crianças presentes."
      />
      {rows.length === 0 ? (
        <EmptyState title="Nenhuma criança presente no momento" />
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <Link key={r.id} to={`/voluntario/conversa/${r.id}`}>
              <Card className="flex items-center justify-between hover:border-brand-300">
                <p className="font-medium text-gray-900">
                  Nº {String(r.daily_number).padStart(2, "0")} · {r.children.full_name}
                </p>
                <span className="text-sm text-brand-700">abrir →</span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
