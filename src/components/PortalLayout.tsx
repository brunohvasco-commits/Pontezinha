import { NavLink, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../lib/AuthProvider";
import { requestNotificationPermission } from "../lib/notifications";

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

export default function PortalLayout({
  title,
  navItems,
  accent = "brand",
}: {
  title: string;
  navItems: NavItem[];
  accent?: "brand" | "slate";
}) {
  const { profile, signOut } = useAuth();

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const headerBg = accent === "slate" ? "bg-slate-800" : "bg-brand-700";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className={`${headerBg} px-4 py-4 text-white shadow-sm`}>
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/70">
              Pontezinha
            </p>
            <h1 className="text-lg font-semibold">{title}</h1>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{profile?.full_name}</p>
            <button
              onClick={() => signOut()}
              className="text-xs text-white/70 hover:text-white hover:underline"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 py-3 text-center text-xs font-medium ${
                  isActive ? "text-brand-700" : "text-gray-500"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
