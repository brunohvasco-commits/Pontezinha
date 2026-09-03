import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import {
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  Input,
  PageHeader,
  Spinner,
  Textarea,
} from "../../components/ui";
import { formatAge, formatDate } from "../../lib/format";
import type { AuthorizedPickup, Child } from "../../lib/types";

export default function MyChildrenPage() {
  const { profile } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  async function loadChildren() {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase
      .from("children")
      .select("*")
      .eq("parent_id", profile.id)
      .order("created_at");
    setChildren((data as Child[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadChildren();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return (
    <div>
      <PageHeader
        title="Meus filhos"
        subtitle="Cadastre seus filhos e quem pode buscá-los na Pontezinha."
        action={
          <Button onClick={() => setShowAddForm((s) => !s)}>
            {showAddForm ? "Cancelar" : "+ Filho"}
          </Button>
        }
      />

      {showAddForm && (
        <AddChildForm
          onDone={() => {
            setShowAddForm(false);
            loadChildren();
          }}
        />
      )}

      {loading ? (
        <Spinner />
      ) : children.length === 0 ? (
        <EmptyState
          title="Nenhum filho cadastrado"
          description="Adicione seu(s) filho(s) para poder solicitar o check-in."
        />
      ) : (
        <div className="space-y-4">
          {children.map((child) => (
            <ChildCard key={child.id} child={child} onChanged={loadChildren} />
          ))}
        </div>
      )}
    </div>
  );
}

function AddChildForm({ onDone }: { onDone: () => void }) {
  const { profile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("children").insert({
      parent_id: profile.id,
      full_name: fullName,
      birth_date: birthDate,
      notes: notes || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onDone();
  }

  return (
    <Card className="mb-4">
      <form onSubmit={handleSubmit}>
        <Field label="Nome da criança">
          <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </Field>
        <Field label="Data de nascimento">
          <Input
            type="date"
            required
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
          />
        </Field>
        <Field label="Observações (alergias, cuidados especiais...)">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Salvando..." : "Salvar filho"}
        </Button>
      </form>
    </Card>
  );
}

function ChildCard({ child, onChanged }: { child: Child; onChanged: () => void }) {
  const [pickups, setPickups] = useState<AuthorizedPickup[]>([]);
  const [showAddPickup, setShowAddPickup] = useState(false);
  const [loadingPickups, setLoadingPickups] = useState(true);

  async function loadPickups() {
    setLoadingPickups(true);
    const { data } = await supabase
      .from("authorized_pickups")
      .select("*")
      .eq("child_id", child.id)
      .order("created_at");
    setPickups((data as AuthorizedPickup[]) ?? []);
    setLoadingPickups(false);
  }

  useEffect(() => {
    loadPickups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [child.id]);

  async function removePickup(id: string) {
    if (!confirm("Remover esta pessoa da lista de autorizados?")) return;
    await supabase.from("authorized_pickups").delete().eq("id", id);
    loadPickups();
  }

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">{child.full_name}</h3>
          <p className="text-sm text-gray-500">
            {formatAge(child.birth_date)} · nascido em {formatDate(child.birth_date)}
          </p>
          {child.notes && (
            <p className="mt-1 text-sm text-amber-700">⚠ {child.notes}</p>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-gray-100 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">
            Pessoas autorizadas a buscar
          </p>
          <button
            onClick={() => setShowAddPickup((s) => !s)}
            className="text-xs font-medium text-brand-700 hover:underline"
          >
            {showAddPickup ? "cancelar" : "+ adicionar"}
          </button>
        </div>
        <p className="mb-2 text-xs text-gray-400">
          Você (responsável) já pode retirar {child.full_name.split(" ")[0]} por padrão.
        </p>

        {loadingPickups ? (
          <Spinner />
        ) : pickups.length > 0 ? (
          <ul className="space-y-1">
            {pickups.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
              >
                <span>
                  {p.full_name}
                  {p.relationship && (
                    <span className="text-gray-400"> · {p.relationship}</span>
                  )}
                </span>
                <button
                  onClick={() => removePickup(p.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  remover
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {showAddPickup && (
          <AddPickupForm
            childId={child.id}
            onDone={() => {
              setShowAddPickup(false);
              loadPickups();
              onChanged();
            }}
          />
        )}
      </div>
    </Card>
  );
}

function AddPickupForm({
  childId,
  onDone,
}: {
  childId: string;
  onDone: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("authorized_pickups").insert({
      child_id: childId,
      full_name: fullName,
      phone: phone || null,
      relationship: relationship || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-lg bg-gray-50 p-3">
      <Field label="Nome">
        <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </Field>
      <Field label="Telefone">
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <Field label="Parentesco (avó, tio, babá...)">
        <Input
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
        />
      </Field>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Salvando..." : "Adicionar autorizado"}
      </Button>
    </form>
  );
}
