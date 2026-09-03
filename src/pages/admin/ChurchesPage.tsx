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
  Spinner,
} from "../../components/ui";
import type { Church } from "../../lib/types";

export default function ChurchesPage() {
  const [churches, setChurches] = useState<Church[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from("churches").select("*").order("name");
    setChurches((data as Church[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("churches").insert({ name });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setName("");
    load();
  }

  async function remove(id: string) {
    if (!confirm("Remover esta igreja? Isso só é possível se não houver horários/check-ins vinculados.")) return;
    const { error } = await supabase.from("churches").delete().eq("id", id);
    if (error) alert(error.message);
    load();
  }

  return (
    <div>
      <PageHeader title="Igrejas" subtitle="Unidades da igreja atendidas pela Pontezinha." />

      <Card className="mb-5">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <div className="flex-1">
            <Field label="Nome da nova igreja/unidade">
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" disabled={saving} className="mb-4">
            {saving ? "..." : "Adicionar"}
          </Button>
        </form>
        <ErrorText>{error}</ErrorText>
      </Card>

      {loading ? (
        <Spinner />
      ) : churches.length === 0 ? (
        <EmptyState title="Nenhuma igreja cadastrada" />
      ) : (
        <div className="space-y-2">
          {churches.map((c) => (
            <Card key={c.id} className="flex items-center justify-between">
              <span className="font-medium text-gray-900">{c.name}</span>
              <button
                onClick={() => remove(c.id)}
                className="text-xs text-red-600 hover:underline"
              >
                remover
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
