import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Select,
  Spinner,
} from "../../components/ui";
import type { Church, Profile } from "../../lib/types";

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Profile[]>([]);
  const [churches, setChurches] = useState<Church[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const [volRes, churchRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("role", "volunteer")
        .order("created_at", { ascending: false }),
      supabase.from("churches").select("*").order("name"),
    ]);
    setVolunteers((volRes.data as Profile[]) ?? []);
    setChurches((churchRes.data as Church[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function churchName(id: string | null) {
    return churches.find((c) => c.id === id)?.name ?? "—";
  }

  async function setApproved(id: string, approved: boolean) {
    setBusyId(id);
    await supabase.from("profiles").update({ approved }).eq("id", id);
    setBusyId(null);
    load();
  }

  async function setChurch(id: string, church_id: string) {
    setBusyId(id);
    await supabase.from("profiles").update({ church_id }).eq("id", id);
    setBusyId(null);
    load();
  }

  if (loading) return <Spinner />;

  const pending = volunteers.filter((v) => !v.approved);
  const approved = volunteers.filter((v) => v.approved);

  return (
    <div>
      <PageHeader
        title="Voluntários"
        subtitle="Aprove novas contas e gerencie a igreja de cada voluntário."
      />

      <h2 className="mb-2 text-sm font-semibold text-gray-700">
        Aguardando aprovação
      </h2>
      {pending.length === 0 ? (
        <EmptyState title="Nenhum cadastro pendente" />
      ) : (
        <div className="mb-6 space-y-2">
          {pending.map((v) => (
            <Card key={v.id} className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-900">{v.full_name}</p>
                <p className="text-xs text-gray-500">
                  {v.phone} · {churchName(v.church_id)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="yellow">Pendente</Badge>
                <Button
                  onClick={() => setApproved(v.id, true)}
                  disabled={busyId === v.id}
                >
                  Aprovar
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-2 text-sm font-semibold text-gray-700">Aprovados</h2>
      {approved.length === 0 ? (
        <EmptyState title="Nenhum voluntário aprovado ainda" />
      ) : (
        <div className="space-y-2">
          {approved.map((v) => (
            <Card key={v.id} className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-900">{v.full_name}</p>
                <p className="text-xs text-gray-500">{v.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={v.church_id ?? ""}
                  onChange={(e) => setChurch(v.id, e.target.value)}
                  disabled={busyId === v.id}
                  className="w-44"
                >
                  {churches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                <button
                  onClick={() => setApproved(v.id, false)}
                  className="text-xs text-red-600 hover:underline"
                >
                  revogar
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
