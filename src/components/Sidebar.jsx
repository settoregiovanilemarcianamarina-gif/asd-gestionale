// ============================================================
// STEP 3 — Sidebar Admin
// Navigazione principale del gestionale. I moduli non ancora
// sviluppati (Tesoreria, Magazzino) sono già elencati ma disabilitati,
// verranno attivati negli STEP 4 e 5.
// ============================================================

import { NavLink } from "react-router-dom";
import {
  Users,
  ShieldAlert,
  Wallet,
  Package,
  ClipboardList,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

const VOCI_MENU = [
  { to: "/admin/dashboard", icona: LayoutDashboard, label: "Dashboard", attivo: true },
  { to: "/admin/anagrafica", icona: Users, label: "Anagrafica Atleti", attivo: true },
  { to: "/admin/scadenze-mediche", icona: ShieldAlert, label: "Scadenze Mediche", attivo: true },
  { to: "/admin/tesoreria", icona: Wallet, label: "Tesoreria", attivo: true },
  { to: "/admin/magazzino", icona: Package, label: "Magazzino & Shop", attivo: true },
  { to: "/admin/ordini", icona: ClipboardList, label: "Ordini Shop", attivo: true },
];

export default function Sidebar() {
  const { profilo, logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 bg-[#1B365D] text-white flex flex-col">
      <div className="px-5 py-6 border-b border-white/10">
        <Logo variant="full" className="[&_p]:text-white [&_p:last-child]:text-oro" />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {VOCI_MENU.map(({ to, icona: Icona, label, attivo }) =>
          attivo ? (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-rosso text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icona size={18} />
              {label}
            </NavLink>
          ) : (
            <div
              key={to}
              title="Disponibile nei prossimi step"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/30 cursor-not-allowed"
            >
              <Icona size={18} />
              {label}
              <span className="ml-auto text-[10px] uppercase bg-white/10 px-1.5 py-0.5 rounded">
                presto
              </span>
            </div>
          )
        )}
      </nav>

      <div className="px-3 py-4 border-t border-white/10">
        <p className="px-3 text-xs text-white/50 mb-2">
          Connesso come <span className="text-oro">{profilo?.username}</span>
        </p>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Esci
        </button>
      </div>
    </aside>
  );
}
