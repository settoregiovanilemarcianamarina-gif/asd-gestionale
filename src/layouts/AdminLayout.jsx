// ============================================================
// STEP 3 — AdminLayout
// Wrapper comune a tutte le pagine admin: Sidebar fissa a sinistra
// + area di contenuto scrollabile a destra.
// ============================================================

import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
