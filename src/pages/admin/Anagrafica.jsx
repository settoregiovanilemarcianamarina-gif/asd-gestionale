// ============================================================
// STEP 3 — Pagina Anagrafica (elenco atleti)
// Tabella con ricerca, badge stato certificato medico e accesso
// rapido alla scheda di modifica.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Search, Loader2 } from "lucide-react";
import { getAtleti } from "../../services/atletiService";
import { STATO_CERTIFICATO_LABEL } from "../../config/costanti";

export default function Anagrafica() {
  const [atleti, setAtleti] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [ricerca, setRicerca] = useState("");
  const [errore, setErrore] = useState("");

  useEffect(() => {
    caricaAtleti();
  }, []);

  async function caricaAtleti() {
    setCaricamento(true);
    setErrore("");
    try {
      const lista = await getAtleti();
      setAtleti(lista);
    } catch (err) {
      console.error(err);
      setErrore("Impossibile caricare l'anagrafica. Riprova.");
    } finally {
      setCaricamento(false);
    }
  }

  const atletiFiltrati = useMemo(() => {
    const testo = ricerca.trim().toLowerCase();
    if (!testo) return atleti;
    return atleti.filter((a) =>
      `${a.nome} ${a.cognome} ${a.categoria} ${a.numeroTesseraFIGC ?? ""}`
        .toLowerCase()
        .includes(testo)
    );
  }, [atleti, ricerca]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-blu-notte">Anagrafica Atleti</h1>
          <p className="text-gray-500 text-sm mt-1">
            {atleti.length} tesserati registrati
          </p>
        </div>
        <Link
          to="/admin/anagrafica/nuovo"
          className="flex items-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <UserPlus size={18} />
          Nuovo atleta
        </Link>
      </div>

      {/* Barra di ricerca */}
      <div className="relative mb-4 max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cerca per nome, cognome, categoria o tessera..."
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blu-notte"
        />
      </div>

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">
          {errore}
        </div>
      )}

      {caricamento ? (
        <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
          <Loader2 size={20} className="animate-spin" />
          Caricamento anagrafica...
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="text-left px-4 py-3">Atleta</th>
                <th className="text-left px-4 py-3">Categoria</th>
                <th className="text-left px-4 py-3">Tessera FIGC</th>
                <th className="text-left px-4 py-3">Certificato medico</th>
                <th className="text-left px-4 py-3">Referente</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {atletiFiltrati.map((atleta) => {
                const stato = STATO_CERTIFICATO_LABEL[atleta.certificatoMedico?.stato ?? "assente"];
                return (
                  <tr key={atleta.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-blu-notte">
                      {atleta.cognome} {atleta.nome}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{atleta.categoria}</td>
                    <td className="px-4 py-3 text-gray-600">{atleta.numeroTesseraFIGC || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full border ${stato.colore}`}>
                        {stato.testo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {atleta.nomeGenitoreReferente || atleta.telefonoReferente || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/anagrafica/${atleta.id}`}
                        className="text-blu-notte font-medium hover:underline"
                      >
                        Apri scheda
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {atletiFiltrati.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-10">
                    Nessun atleta trovato.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
