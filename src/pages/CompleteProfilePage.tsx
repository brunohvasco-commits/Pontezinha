import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../lib/AuthProvider";
import {
  Button,
  Card,
  ErrorText,
  Field,
  Input,
  Select,
} from "../components/ui";
import type { Church, UserRole } from "../lib/types";

export default function CompleteProfilePage() {
  const { session, refreshProfile, signOut } = useAuth();
  const metadata = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;

  const [fullName, setFullName] = useState((metadata.full_name as string) ?? "");
  const [phone, setPhone] = useState((metadata.phone as string) ?? "");
  const [role, setRole] = useState<UserRole>(
    (metadata.role as UserRole) === "volunteer" ? "volunteer" : "parent"
  );
  const [churchId, setChurchId] = useState((metadata.church_id as string) ?? "");
  const [churches, setChurches] = useState<Church[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase
      .from("churches")
      .select("*")
      .order("name")
      .then(({ data }) => setChurches((data as Church[]) ?? []));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!session?.user) return;
    if (role === "volunteer" && !churchId) {
      setError("Selecione a igreja em que você vai servir.");
      return;
    }
    setError(null);
    setLoading(true);
    // upsert (não insert): se o usuário já tiver um perfil — por exemplo,
    // reenviou o formulário depois de um sucesso que não navegou a tempo —
    // isso atualiza em vez de falhar com erro de chave duplicada.
    const { error } = await supabase.from("profiles").upsert(
      {
        id: session.user.id,
        full_name: fullName,
        phone,
        role,
        church_id: role === "volunteer" ? churchId : null,
      },
      { onConflict: "id" }
    );
    setLoading(false);
    // 23505 = já existe uma linha (corrida entre abas/cliques duplicados).
    // Não é um erro de verdade: o cadastro já está lá, só falta atualizar
    // a tela.
    if (error && error.code !== "23505") {
      setError(
        "Não foi possível salvar seu cadastro agora. Tente novamente em instantes."
      );
      return;
    }
    await refreshProfile();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-sunny-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-brand-800">Complete seu cadastro</h1>
          <p className="text-sm text-gray-500">
            Só mais um passo para começar a usar a Pontezinha.
          </p>
        </div>
        <Card>
          <form onSubmit={handleSubmit}>
            <Field label="Eu sou">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("parent")}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium ${
                    role === "parent"
                      ? "border-brand-600 bg-brand-50 text-brand-800"
                      : "border-gray-300 text-gray-600"
                  }`}
                >
                  Pai/Responsável
                </button>
                <button
                  type="button"
                  onClick={() => setRole("volunteer")}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium ${
                    role === "volunteer"
                      ? "border-brand-600 bg-brand-50 text-brand-800"
                      : "border-gray-300 text-gray-600"
                  }`}
                >
                  Voluntário
                </button>
              </div>
            </Field>
            <Field label="Nome completo">
              <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </Field>
            <Field label="Telefone">
              <Input required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            {role === "volunteer" && (
              <Field label="Igreja em que vai servir">
                <Select required value={churchId} onChange={(e) => setChurchId(e.target.value)}>
                  <option value="">Selecione...</option>
                  {churches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <ErrorText>{error}</ErrorText>
            <Button type="submit" className="mt-2 w-full" disabled={loading}>
              {loading ? "Salvando..." : "Concluir cadastro"}
            </Button>
          </form>
        </Card>
        <button
          onClick={() => signOut()}
          className="mt-4 w-full text-center text-sm text-gray-500 hover:underline"
        >
          Sair
        </button>
      </div>
    </div>
  );
}
