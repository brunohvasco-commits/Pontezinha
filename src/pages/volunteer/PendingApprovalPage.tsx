import { Card } from "../../components/ui";
import { useAuth } from "../../lib/AuthProvider";

export default function PendingApprovalPage() {
  const { signOut } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-sunny-50 px-4">
      <Card className="max-w-sm text-center">
        <h1 className="mb-2 text-lg font-semibold text-brand-800">
          Cadastro em análise
        </h1>
        <p className="text-sm text-gray-600">
          Sua conta de voluntário foi criada, mas ainda precisa ser aprovada por
          um administrador da Pontezinha antes de você acessar a fila de
          check-in.
        </p>
        <button
          onClick={() => signOut()}
          className="mt-4 text-sm text-brand-700 hover:underline"
        >
          Sair
        </button>
      </Card>
    </div>
  );
}
