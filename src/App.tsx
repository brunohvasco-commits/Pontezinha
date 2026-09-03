import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/AuthProvider";
import { supabase } from "./lib/supabaseClient";
import { FullPageSpinner } from "./components/ui";
import PortalLayout from "./components/PortalLayout";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import CompleteProfilePage from "./pages/CompleteProfilePage";
import AdminSetupPage from "./pages/AdminSetupPage";

import MyChildrenPage from "./pages/parent/MyChildrenPage";
import RequestCheckinPage from "./pages/parent/RequestCheckinPage";
import HistoryPage from "./pages/parent/HistoryPage";
import ParentChatPage from "./pages/parent/ParentChatPage";

import PendingApprovalPage from "./pages/volunteer/PendingApprovalPage";
import QueuePage from "./pages/volunteer/QueuePage";
import CheckoutPage from "./pages/volunteer/CheckoutPage";
import VolunteerChatInboxPage from "./pages/volunteer/VolunteerChatInboxPage";
import VolunteerChatPage from "./pages/volunteer/VolunteerChatPage";
import ActivitiesPage from "./pages/volunteer/ActivitiesPage";
import LabelPrintPage from "./pages/volunteer/LabelPrintPage";
import RosterPage from "./pages/volunteer/RosterPage";

import ChurchesPage from "./pages/admin/ChurchesPage";
import ServiceTimesPage from "./pages/admin/ServiceTimesPage";
import UsersPage from "./pages/admin/UsersPage";
import ReportsPage from "./pages/admin/ReportsPage";
import AdminRosterPage from "./pages/admin/RosterPage";
import ManualPage from "./pages/admin/ManualPage";

export default function App() {
  const { session, loading } = useAuth();

  if (loading) return <FullPageSpinner />;

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/cadastro" element={session ? <Navigate to="/" replace /> : <SignupPage />} />
      <Route
        path="/voluntario/etiqueta/:checkinId"
        element={session ? <LabelPrintPage /> : <Navigate to="/login" replace />}
      />
      <Route path="/*" element={<Gate />} />
    </Routes>
  );
}

function Gate() {
  const { session, profile, needsProfile } = useAuth();

  if (!session) return <Navigate to="/login" replace />;
  if (needsProfile) return <CompleteProfilePage />;
  if (!profile) return <FullPageSpinner />;

  return <AuthenticatedApp />;
}

function AuthenticatedApp() {
  const { profile } = useAuth();
  const [adminExists, setAdminExists] = useState<boolean | null>(null);
  // Estado apenas em memória: some ao recarregar/logar de novo, para que o
  // prompt volte a aparecer enquanto ninguém tiver reivindicado o papel de
  // admin. Nunca é persistido (evitaria vazar entre contas na mesma aba).
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    supabase.rpc("admin_exists").then(({ data }) => setAdminExists(Boolean(data)));
  }, [profile?.role]);

  if (adminExists === null) return <FullPageSpinner />;

  if (!adminExists && profile!.role !== "admin" && !skipped) {
    return <AdminSetupPage onSkip={() => setSkipped(true)} />;
  }

  if (profile!.role === "admin") return <AdminRoutes />;
  if (profile!.role === "volunteer") return <VolunteerRoutes />;
  return <ParentRoutes />;
}

function ParentRoutes() {
  const navItems = [
    { to: "/pai/filhos", label: "Meus filhos" },
    { to: "/pai/checkin", label: "Check-in" },
    { to: "/pai/historico", label: "Histórico" },
  ];
  return (
    <Routes>
      <Route element={<PortalLayout title="Área dos pais" navItems={navItems} />}>
        <Route index element={<Navigate to="/pai/checkin" replace />} />
        <Route path="pai/filhos" element={<MyChildrenPage />} />
        <Route path="pai/checkin" element={<RequestCheckinPage />} />
        <Route path="pai/historico" element={<HistoryPage />} />
        <Route path="pai/conversa/:checkinId" element={<ParentChatPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/pai/checkin" replace />} />
    </Routes>
  );
}

function VolunteerRoutes() {
  const { profile } = useAuth();
  if (!profile?.approved) return <PendingApprovalPage />;

  const navItems = [
    { to: "/voluntario/fila", label: "Fila" },
    { to: "/voluntario/lista", label: "Lista" },
    { to: "/voluntario/checkout", label: "Check-out" },
    { to: "/voluntario/mensagens", label: "Mensagens" },
    { to: "/voluntario/atividades", label: "Atividades" },
  ];
  return (
    <Routes>
      <Route element={<PortalLayout title="Área do voluntário" navItems={navItems} />}>
        <Route index element={<Navigate to="/voluntario/fila" replace />} />
        <Route path="voluntario/fila" element={<QueuePage />} />
        <Route path="voluntario/lista" element={<RosterPage />} />
        <Route path="voluntario/checkout" element={<CheckoutPage />} />
        <Route path="voluntario/mensagens" element={<VolunteerChatInboxPage />} />
        <Route path="voluntario/conversa/:checkinId" element={<VolunteerChatPage />} />
        <Route path="voluntario/atividades" element={<ActivitiesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/voluntario/fila" replace />} />
    </Routes>
  );
}

function AdminRoutes() {
  const { profile } = useAuth();
  const isGlobalAdmin = profile?.church_id === null;

  const navItems = [
    ...(isGlobalAdmin ? [{ to: "/admin/igrejas", label: "Igrejas" }] : []),
    { to: "/admin/horarios", label: "Horários" },
    { to: "/admin/usuarios", label: "Usuários" },
    { to: "/admin/lista", label: "Lista" },
    { to: "/admin/relatorios", label: "Relatórios" },
    { to: "/admin/manual", label: "Manual" },
  ];
  const defaultPath = isGlobalAdmin ? "/admin/igrejas" : "/admin/usuarios";
  return (
    <Routes>
      <Route element={<PortalLayout title="Administração" navItems={navItems} accent="slate" />}>
        <Route index element={<Navigate to={defaultPath} replace />} />
        {isGlobalAdmin && <Route path="admin/igrejas" element={<ChurchesPage />} />}
        <Route path="admin/horarios" element={<ServiceTimesPage />} />
        <Route path="admin/usuarios" element={<UsersPage />} />
        <Route path="admin/lista" element={<AdminRosterPage />} />
        <Route path="admin/relatorios" element={<ReportsPage />} />
        <Route path="admin/manual" element={<ManualPage />} />
        <Route path="*" element={<Navigate to={defaultPath} replace />} />
      </Route>
    </Routes>
  );
}
