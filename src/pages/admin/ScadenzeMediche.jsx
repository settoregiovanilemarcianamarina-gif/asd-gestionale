// ============================================================
// STEP 3 — Pagina Scadenze Mediche
// Dashboard dedicata: mostra solo gli atleti con certificato medico
// scaduto o in scadenza entro 30 giorni, ordinati per urgenza.
// Pensata per essere il primo controllo mattutino della segreteria.
// ============================================================

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ShieldAlert, Loader2, CalendarClock } from "lucide-react";
import { getAtleti, filtraScadenzeMediche } from "../../services/atletiService";
import { STATO_CERTIFICATO_LABEL } from "../../config/costanti";

export default function ScadenzeMediche() {
  const [scadenze, setScadenze] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const atleti = await getAtleti();
        setScadenze(filtraScadenzeMediche(atleti));
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare le scadenze mediche.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, []);

  const scaduti = scadenze.filter((a) => a.certificatoMedico.stato === "scaduto");
  const inScadenza = scadenze.filter((a) => a.certificatoMedico.stato === "in_scadenza");

  function formattaData(ts) {
    if (!ts?.toDate) return "—";
    return ts.toDate().toLocaleDateString("it-IT");
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <ShieldAlert size={26} className="text-rosso" />
        <h1 className="text-2xl font-bold text-blu-notte">Scadenze Mediche</h1>
      </div>
      <p className="text-gray-500 text-sm mb-6">
        Certificati scaduti o in scadenza entro i prossimi 30 giorni.
      </p>

      {/* Riepilogo numerico */}
      <div className="grid grid-cols-2 gap-4 mb-6 max-w-lg">
        <div className="bg-white border border-rosso/30 rounded-xl p-4">
          <p className="text-3xl font-bold text-rosso">{scaduti.length}</p>
          <p className="text-sm text-gray-500">Certificati scaduti</p>
        </div>
        <div className="bg-white border border-oro/40 rounded-xl p-4">
          <p className="text-3xl font-bold text-[#8a6a2f]">{inScadenza.length}</p>
          <p className="text-sm text-gray-500">In scadenza (30gg)</p>
        </div>
      </div>

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">
          {errore}
        </div>
      )}

      {caricamento ? (
        <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
          <Loader2 size={20} className="animate-spin" />
          Verifica certificati in corso...
        </div>
      ) : scadenze.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          <CalendarClock size={28} className="mx-auto mb-2 text-gray-300" />
          Tutti i certificati medici sono in regola. Nessuna azione richiesta.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="text-left px-4 py-3">Atleta</th>
                <th className="text-left px-4 py-3">Categoria</th>
                <th className="text-left px-4 py-3">Scadenza</th>
                <th className="text-left px-4 py-3">Stato</th>
                <th className="text-left px-4 py-3">Referente</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {scadenze.map((atleta) => {
                const stato = STATO_CERTIFICATO_LABEL[atleta.certificatoMedico.stato];
                return (
                  <tr key={atleta.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-blu-notte flex items-center gap-2">
                      {atleta.certificatoMedico.stato === "scaduto" && (
                        <AlertTriangle size={14} className="text-rosso" />
                      )}
                      {atleta.cognome} {atleta.nome}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{atleta.categoria}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {formattaData(atleta.certificatoMedico.scadenza)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full border ${stato.colore}`}>
                        {stato.testo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {atleta.nomeGenitoreReferente || "—"}
                      {atleta.telefonoReferente ? ` · ${atleta.telefonoReferente}` : ""}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/admin/anagrafica/${atleta.id}`} className="text-blu-notte font-medium hover:underline">
                        Aggiorna
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
