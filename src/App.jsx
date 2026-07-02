// ============================================================
// App.jsx — aggiornato nello STEP 3
// Aggiunge AdminLayout (Sidebar) e le rotte del modulo Anagrafica:
// elenco, nuova scheda, modifica scheda, scadenze mediche.
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import Anagrafica from "./pages/admin/Anagrafica";
import SchedaAtleta from "./pages/admin/SchedaAtleta";
import ScadenzeMediche from "./pages/admin/ScadenzeMediche";
import Tesoreria from "./pages/admin/Tesoreria";
import Magazzino from "./pages/admin/Magazzino";
import Ordini from "./pages/admin/Ordini";
import AreaFamiglia from "./pages/genitore/AreaFamiglia";
import PagamentoQuota from "./pages/genitore/PagamentoQuota";
import Shop from "./pages/genitore/Shop";
import OrdiniStorico from "./pages/genitore/OrdiniStorico";

// Semplice dashboard admin con collegamenti rapidi ai moduli attivi.
function DashboardAdmin() {
  const { profilo } = useAuth();
  return (
    <div>
      <h1 className="text-2xl font-bold text-blu-notte mb-1">
        Benvenuto/a, {profilo?.username} 👋
      </h1>
      <p className="text-gray-500 text-sm">Panoramica gestionale ASD Marciana Marnina.</p>
    </div>
  );
}

// Guardia di rotta: reindirizza al login se non autenticato,
// o alla home corretta se il ruolo non corrisponde alla rotta richiesta.
function RottaProtetta({ children, ruoloRichiesto }) {
  const { utenteAuth, ruolo, caricamento } = useAuth();

  if (caricamento) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blu-notte text-white">
        Caricamento...
      </div>
    );
  }

  if (!utenteAuth) return <Navigate to="/login" replace />;
  if (ruoloRichiesto && ruolo !== ruoloRichiesto) return <Navigate to="/login" replace />;

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Area Admin: tutte le rotte figlie condividono la Sidebar tramite AdminLayout */}
      <Route
        path="/admin"
        element={
          <RottaProtetta ruoloRichiesto="admin">
            <AdminLayout />
          </RottaProtetta>
        }
      >
        <Route path="dashboard" element={<DashboardAdmin />} />
        <Route path="anagrafica" element={<Anagrafica />} />
        <Route path="anagrafica/nuovo" element={<SchedaAtleta />} />
        <Route path="anagrafica/:id" element={<SchedaAtleta />} />
        <Route path="scadenze-mediche" element={<ScadenzeMediche />} />
        <Route path="tesoreria" element={<Tesoreria />} />
        <Route path="magazzino" element={<Magazzino />} />
        <Route path="ordini" element={<Ordini />} />
      </Route>

      {/* Area Famiglia: accessibile solo al ruolo "genitore" */}
      <Route
        path="/area-famiglia"
        element={
          <RottaProtetta ruoloRichiesto="genitore">
            <AreaFamiglia />
          </RottaProtetta>
        }
      />
      <Route
        path="/area-famiglia/:atletaId/pagamento"
        element={
          <RottaProtetta ruoloRichiesto="genitore">
            <PagamentoQuota />
          </RottaProtetta>
        }
      />
      <Route
        path="/area-famiglia/ordini"
        element={
          <RottaProtetta ruoloRichiesto="genitore">
            <OrdiniStorico />
          </RottaProtetta>
        }
      />
      <Route
        path="/negozio"
        element={
          <RottaProtetta ruoloRichiesto="genitore">
            <Shop />
          </RottaProtetta>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
