import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import { useRealtimeRefresh } from "../../lib/useRealtimeRefresh";
import { Button, Card, EmptyState, PageHeader, Spinner } from "../../components/ui";
import { formatAge, formatServiceTime } from "../../lib/format";
import type { AuthorizedPickup, Checkin, Child, Profile, ServiceTime } from "../../lib/types";

type Row = Checkin & { children: Child; service_times: ServiceTime };

export default function CheckoutPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Row | null>(null);

  async function load() {
    if (!profile?.church_id) return;
    const { data } = await supabase
      .from("checkins")
      .select("*, children(*), service_times(*)")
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

  if (loading) return <Spinner />;

  if (selected) {
    return (
      <CheckoutDetail
        row={selected}
        onBack={() => setSelected(null)}
        onDone={() => {
          setSelected(null);
          load();
        }}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Check-out"
        subtitle="Selecione a criança para registrar a retirada."
      />
      {rows.length === 0 ? (
        <EmptyState title="Nenhuma criança presente no momento" />
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <Card
              key={r.id}
              className="flex cursor-pointer items-center justify-between hover:border-brand-300"
              onClick={() => setSelected(r)}
            >
              <div>
                <p className="font-medium text-gray-900">
                  Nº {String(r.daily_number).padStart(2, "0")} · {r.children.full_name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatAge(r.children.birth_date)} ·{" "}
                  {formatServiceTime(r.service_times.weekday, r.service_times.time_of_day)}
                </p>
              </div>
              <span className="text-sm text-brand-700">retirar →</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CheckoutDetail({
  row,
  onBack,
  onDone,
}: {
  row: Row;
  onBack: () => void;
  onDone: () => void;
}) {
  const [parent, setParent] = useState<Profile | null>(null);
  const [pickups, setPickups] = useState<AuthorizedPickup[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [parentRes, pickupsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", row.children.parent_id).maybeSingle(),
        supabase.from("authorized_pickups").select("*").eq("child_id", row.child_id),
      ]);
      setParent((parentRes.data as Profile) ?? null);
      setPickups((pickupsRes.data as AuthorizedPickup[]) ?? []);
      setLoading(false);
    })();
  }, [row.child_id]);

  async function doCheckout(authorizedPickupId: string | null, key: string) {
    setConfirmingId(key);
    setError(null);
    const { error } = await supabase.rpc("checkout_child", {
      p_checkin_id: row.id,
      p_authorized_pickup_id: authorizedPickupId,
    });
    setConfirmingId(null);
    if (error) {
      setError(error.message);
      return;
    }
    onDone();
  }

  return (
    <div>
      <button onClick={onBack} className="mb-4 text-sm text-brand-700 hover:underline">
        ← voltar
      </button>
      <PageHeader
        title={row.children.full_name}
        subtitle={`Nº ${String(row.daily_number).padStart(2, "0")} · quem está retirando?`}
      />
      {error && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-2">
          {parent && (
            <Card className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{parent.full_name}</p>
                <p className="text-xs text-gray-500">Responsável · {parent.phone}</p>
              </div>
              <Button
                onClick={() => doCheckout(null, "parent")}
                disabled={confirmingId !== null}
              >
                {confirmingId === "parent" ? "..." : "Confirmar"}
              </Button>
            </Card>
          )}
          {pickups.map((p) => (
            <Card key={p.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{p.full_name}</p>
                <p className="text-xs text-gray-500">
                  {p.relationship ?? "Autorizado"}
                  {p.phone ? ` · ${p.phone}` : ""}
                </p>
              </div>
              <Button
                onClick={() => doCheckout(p.id, p.id)}
                disabled={confirmingId !== null}
              >
                {confirmingId === p.id ? "..." : "Confirmar"}
              </Button>
            </Card>
          ))}
          {!parent && pickups.length === 0 && (
            <EmptyState title="Nenhuma pessoa autorizada encontrada" />
          )}
        </div>
      )}
    </div>
  );
}
