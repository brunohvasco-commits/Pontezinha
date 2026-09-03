import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthProvider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
} from "../../components/ui";
import { formatDate } from "../../lib/format";
import type { Church, UserRole } from "../../lib/types";

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  church_id: string | null;
  approved: boolean;
  created_at: string;
}

const ROLE_LABEL: Record<UserRole, string> = {
  parent: "Pai/Responsável",
  volunteer: "Voluntário",
  admin: "Admin",
};

export default function UsersPage() {
  const { profile } = useAuth();
  const isGlobalAdmin = profile?.role === "admin" && profile.church_id === null;

  const [users, setUsers] = useState<UserRow[]>([]);
  const [churches, setChurches] = useState<Church[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [passwordId, setPasswordId] = useState<string | null>(null);

  async function load() {
    const [usersRes, churchesRes] = await Promise.all([
      supabase.rpc("admin_list_users"),
      supabase.from("churches").select("*").order("name"),
    ]);
    setUsers((usersRes.data as UserRow[]) ?? []);
    setChurches((churchesRes.data as Church[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function churchName(id: string | null) {
    if (!id) return null;
    return churches.find((c) => c.id === id)?.name ?? "—";
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!term) return true;
      return (
        u.full_name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        (u.phone ?? "").includes(term)
      );
    });
  }, [users, search, roleFilter]);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Usuários"
        subtitle={
          isGlobalAdmin
            ? "Todos os cadastros do sistema."
            : "Voluntários e pais com movimento na sua igreja."
        }
      />

      <Card className="mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "")}
          >
            <option value="">Todos os papéis</option>
            <option value="parent">Pais/Responsáveis</option>
            <option value="volunteer">Voluntários</option>
            <option value="admin">Admins</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="Nenhum usuário encontrado" />
      ) : (
        <div className="space-y-2">
          {filtered.map((u) => (
            <UserRowCard
              key={u.id}
              user={u}
              churches={churches}
              churchName={churchName}
              isGlobalAdmin={isGlobalAdmin}
              editing={editingId === u.id}
              settingPassword={passwordId === u.id}
              onToggleEdit={() =>
                setEditingId((cur) => (cur === u.id ? null : u.id))
              }
              onTogglePassword={() =>
                setPasswordId((cur) => (cur === u.id ? null : u.id))
              }
              onSaved={() => {
                setEditingId(null);
                load();
              }}
              onPasswordSet={() => setPasswordId(null)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function UserRowCard({
  user,
  churches,
  churchName,
  isGlobalAdmin,
  editing,
  settingPassword,
  onToggleEdit,
  onTogglePassword,
  onSaved,
  onPasswordSet,
}: {
  user: UserRow;
  churches: Church[];
  churchName: (id: string | null) => string | null;
  isGlobalAdmin: boolean;
  editing: boolean;
  settingPassword: boolean;
  onToggleEdit: () => void;
  onTogglePassword: () => void;
  onSaved: () => void;
  onPasswordSet: () => void;
}) {
  const roleTone =
    user.role === "admin" ? "blue" : user.role === "volunteer" ? "green" : "gray";

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-gray-900">{user.full_name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
          {user.phone && <p className="text-xs text-gray-400">{user.phone}</p>}
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge tone={roleTone as "blue" | "green" | "gray"}>
              {ROLE_LABEL[user.role]}
              {user.role === "admin" &&
                (user.church_id ? ` · ${churchName(user.church_id)}` : " · global")}
            </Badge>
            {user.role === "volunteer" && (
              <Badge tone={user.approved ? "green" : "yellow"}>
                {user.approved ? "Aprovado" : "Pendente"}
                {user.church_id ? ` · ${churchName(user.church_id)}` : ""}
              </Badge>
            )}
            <span className="text-xs text-gray-400">
              desde {formatDate(user.created_at.slice(0, 10))}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <button
            onClick={onToggleEdit}
            className="text-xs font-medium text-brand-700 hover:underline"
          >
            {editing ? "cancelar" : "editar"}
          </button>
          <button
            onClick={onTogglePassword}
            className="text-xs font-medium text-brand-700 hover:underline"
          >
            {settingPassword ? "cancelar" : "redefinir senha"}
          </button>
        </div>
      </div>

      {editing && (
        <EditUserForm
          user={user}
          churches={churches}
          isGlobalAdmin={isGlobalAdmin}
          onSaved={onSaved}
        />
      )}
      {settingPassword && (
        <SetPasswordForm userId={user.id} onDone={onPasswordSet} />
      )}
    </Card>
  );
}

function EditUserForm({
  user,
  churches,
  isGlobalAdmin,
  onSaved,
}: {
  user: UserRow;
  churches: Church[];
  isGlobalAdmin: boolean;
  onSaved: () => void;
}) {
  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [role, setRole] = useState<UserRole>(user.role);
  const [churchId, setChurchId] = useState(user.church_id ?? "");
  const [approved, setApproved] = useState(user.approved);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload: Record<string, unknown> = { full_name: fullName, phone };
    if (isGlobalAdmin) {
      payload.role = role;
      payload.church_id = role === "parent" ? null : churchId || null;
      if (role === "volunteer") payload.approved = approved;
    } else if (user.role === "volunteer") {
      payload.approved = approved;
    }
    const { error } = await supabase.from("profiles").update(payload).eq("id", user.id);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 border-t border-gray-100 pt-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Nome completo">
          <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </Field>
        <Field label="Telefone">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>

      {isGlobalAdmin && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Papel">
            <Select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              <option value="parent">Pai/Responsável</option>
              <option value="volunteer">Voluntário</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
          {role !== "parent" && (
            <Field label={role === "admin" ? "Igreja (admin da igreja)" : "Igreja"}>
              <Select value={churchId} onChange={(e) => setChurchId(e.target.value)}>
                {role === "admin" && <option value="">Admin global (todas)</option>}
                {role === "volunteer" && <option value="">Selecione...</option>}
                {churches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
      )}

      {((isGlobalAdmin && role === "volunteer") ||
        (!isGlobalAdmin && user.role === "volunteer")) && (
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
          />
          Aprovado (acesso liberado)
        </label>
      )}

      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}

function SetPasswordForm({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { data, error } = await supabase.functions.invoke("admin-set-password", {
      body: { user_id: userId, new_password: password },
    });
    setSaving(false);
    if (error || data?.error) {
      setError(data?.error ?? error?.message ?? "Não foi possível redefinir a senha.");
      return;
    }
    setSuccess(true);
    setTimeout(onDone, 1200);
  }

  if (success) {
    return (
      <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
        Senha redefinida com sucesso.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 border-t border-gray-100 pt-3">
      <Field label="Nova senha (mín. 6 caracteres)">
        <Input
          type="text"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ex: pontezinha2026"
        />
      </Field>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Salvando..." : "Redefinir senha"}
      </Button>
    </form>
  );
}
