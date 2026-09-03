import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import Logo from "../components/Logo";
import type { Church, UserRole } from "../lib/types";

export default function SignupPage() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [role, setRole] = useState<UserRole>("parent");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [churchId, setChurchId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [churches, setChurches] = useState<Church[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  useEffect(() => {
    supabase
      .from("churches")
      .select("*")
      .order("name")
      .then(({ data }) => setChurches((data as Church[]) ?? []));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (role === "volunteer" && !churchId) {
      setError("Selecione a igreja em que você vai servir.");
      return;
    }

    setLoading(true);
    const metadata = {
      full_name: fullName,
      phone,
      role,
      church_id: role === "volunteer" ? churchId : null,
    };

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });

    if (signUpError) {
      setLoading(false);
      setError(
        signUpError.message.includes("already registered")
          ? "Este e-mail já tem cadastro. Faça login em vez de criar uma conta nova."
          : signUpError.message
      );
      return;
    }

    // Supabase retorna `identities: []` (sem erro) quando o e-mail já tinha
    // conta — não sobrescreve os dados dela, só avisa e manda pro login.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      setLoading(false);
      setError("Este e-mail já tem cadastro. Faça login em vez de criar uma conta nova.");
      return;
    }

    if (data.session && data.user) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: fullName,
          phone,
          role,
          church_id: role === "volunteer" ? churchId : null,
        },
        { onConflict: "id" }
      );
      setLoading(false);
      // 23505 só pode acontecer numa corrida rara (ex: duplo clique) — trata
      // como sucesso, não como erro.
      if (profileError && profileError.code !== "23505") {
        setError(
          "Conta criada, mas houve um erro ao salvar o perfil. Tente entrar pelo login."
        );
        return;
      }
      // Sem isso, o AuthProvider ainda acha que não existe perfil (ele
      // checou antes deste insert terminar) e mostraria a tela de
      // "complete seu cadastro" de novo por engano.
      await refreshProfile();
      navigate("/", { replace: true });
      return;
    }

    setLoading(false);
    setAwaitingConfirmation(true);
  }

  if (awaitingConfirmation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-sunny-50 px-4">
        <Card className="max-w-sm text-center">
          <h1 className="mb-2 text-lg font-semibold text-brand-800">
            Confirme seu e-mail
          </h1>
          <p className="text-sm text-gray-600">
            Enviamos um link de confirmação para <strong>{email}</strong>. Depois de
            confirmar, volte aqui e faça login.
          </p>
          <Link to="/login">
            <Button className="mt-4 w-full">Ir para o login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-sunny-50 px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Logo className="scale-90" />
          <p className="mt-1 text-sm text-gray-500">Criar conta</p>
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
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </Field>

            <Field label="Telefone">
              <Input
                required
                type="tel"
                placeholder="(81) 90000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Field>

            {role === "volunteer" && (
              <Field label="Igreja em que vai servir">
                <Select
                  required
                  value={churchId}
                  onChange={(e) => setChurchId(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {churches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            <Field label="E-mail">
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field label="Senha">
              <Input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            {role === "volunteer" && (
              <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Sua conta de voluntário só terá acesso liberado depois que um
                administrador aprovar o cadastro.
              </p>
            )}

            <ErrorText>{error}</ErrorText>
            <Button type="submit" className="mt-2 w-full" disabled={loading}>
              {loading ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-center text-sm text-gray-600">
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-brand-700 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
