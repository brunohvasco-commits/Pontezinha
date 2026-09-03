import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../lib/AuthProvider";
import { Button, Card, ErrorText } from "../components/ui";

/**
 * Mostrado quando ainda não existe nenhum administrador no sistema.
 * Qualquer usuário logado pode se tornar o primeiro admin (bootstrap) —
 * depois disso essa tela nunca mais aparece para ninguém.
 */
export default function AdminSetupPage({ onSkip }: { onSkip: () => void }) {
  const { profile, refreshProfile } = useAuth();
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function claimAdmin() {
    if (!profile) return;
    setClaiming(true);
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", profile.id);
    setClaiming(false);
    if (error) {
      setError(error.message);
      return;
    }
    await refreshProfile();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-sunny-50 px-4">
      <Card className="max-w-sm text-center">
        <h1 className="mb-2 text-lg font-semibold text-brand-800">
          Configuração inicial
        </h1>
        <p className="text-sm text-gray-600">
          Ainda não existe um administrador da Pontezinha. Se você é
          responsável por configurar o sistema (igrejas, horários e
          aprovação de voluntários), torne-se o administrador agora.
        </p>
        <ErrorText>{error}</ErrorText>
        <Button onClick={claimAdmin} disabled={claiming} className="mt-4 w-full">
          {claiming ? "..." : "Tornar-me administrador"}
        </Button>
        <button
          onClick={onSkip}
          className="mt-3 text-sm text-gray-500 hover:underline"
        >
          Não sou eu, continuar normalmente
        </button>
      </Card>
    </div>
  );
}
