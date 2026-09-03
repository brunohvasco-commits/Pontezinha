import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Card, Field, Input, PageHeader, Spinner } from "../../components/ui";
import type { Checkin, Church } from "../../lib/types";

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export default function ReportsPage() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(daysAgo(0));
  const [churches, setChurches] = useState<Church[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [churchRes, checkinRes] = await Promise.all([
        supabase.from("churches").select("*").order("name"),
        supabase
          .from("checkins")
          .select("*")
          .gte("checkin_date", from)
          .lte("checkin_date", to),
      ]);
      setChurches((churchRes.data as Church[]) ?? []);
      setCheckins((checkinRes.data as Checkin[]) ?? []);
      setLoading(false);
    })();
  }, [from, to]);

  const byChurch = useMemo(() => {
    return churches.map((church) => {
      const rows = checkins.filter((c) => c.church_id === church.id);
      const confirmed = rows.filter((c) => c.status !== "requested");
      const checkedOut = rows.filter((c) => c.status === "checked_out");
      const days = new Set(rows.map((c) => c.checkin_date)).size;
      return {
        church,
        total: confirmed.length,
        checkedOut: checkedOut.length,
        days,
      };
    });
  }, [churches, checkins]);

  const totalConfirmed = checkins.filter((c) => c.status !== "requested").length;

  return (
    <div>
      <PageHeader title="Relatórios" subtitle="Frequência por igreja no período." />

      <Card className="mb-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="De">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="Até">
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : (
        <>
          <Card className="mb-3 bg-brand-50">
            <p className="text-sm text-brand-800">
              Total de check-ins confirmados no período:{" "}
              <span className="font-semibold">{totalConfirmed}</span>
            </p>
          </Card>
          <div className="space-y-2">
            {byChurch.map(({ church, total, checkedOut, days }) => (
              <Card key={church.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{church.name}</p>
                  <p className="text-xs text-gray-500">
                    {days} dia(s) com check-in no período
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-brand-700">{total}</p>
                  <p className="text-xs text-gray-400">{checkedOut} com check-out</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
