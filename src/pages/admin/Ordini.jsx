// ============================================================
// STEP 5 — Pagina admin Ordini
// Elenco di tutti gli ordini shop, con cambio stato guidato
// (in_attesa → pagato → consegnato, oppure annullato). Il passaggio
// a "consegnato" scarica automaticamente il magazzino.
// ============================================================

import { useEffect, useState } from "react";
import { Loader2, PackageCheck, ClipboardList } from "lucide-react";
import { getTuttiGliOrdini, cambiaStatoOrdine } from "../../services/ordiniService";
import { LABEL_STATO_ORDINE, STATI_ORDINE } from "../../config/costanti";

export default function Ordini() {
  const [ordini, setOrdini] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");
  const [aggiornamentoInCorso, setAggiornamentoInCorso] = useState(null);

  useEffect(() => {
    caricaOrdini();
  }, []);

  async function caricaOrdini() {
    setCaricamento(true);
    setErrore("");
    try {
      setOrdini(await getTuttiGliOrdini());
    } catch (err) {
      console.error(err);
      setErrore("Impossibile caricare gli ordini.");
    } finally {
      setCaricamento(false);
    }
  }

  async function gestisciCambioStato(ordine, nuovoStato) {
    setAggiornamentoInCorso(ordine.id);
    try {
      await cambiaStatoOrdine(ordine, nuovoStato);
      await caricaOrdini();
    } catch (err) {
      console.error(err);
      setErrore("Impossibile aggiornare lo stato dell'ordine.");
    } finally {
      setAggiornamentoInCorso(null);
    }
  }

  function formattaData(ts) {
    if (!ts?.toDate) return "—";
    return ts.toDate().toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  if (caricamento) {
    return (
      <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
        <Loader2 size={20} className="animate-spin" />
        Caricamento ordini...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <ClipboardList size={26} className="text-blu-notte" />
        <h1 className="text-2xl font-bold text-blu-notte">Ordini Shop Tifosi</h1>
      </div>
      <p className="text-gray-500 text-sm mb-6">{ordini.length} ordini ricevuti in totale.</p>

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
      )}

      {ordini.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          <PackageCheck size={24} className="mx-auto mb-2 text-gray-300" />
          Nessun ordine ricevuto finora.
        </div>
      ) : (
        <div className="space-y-4">
          {ordini.map((ordine) => {
            const stato = LABEL_STATO_ORDINE[ordine.stato];
            return (
              <div key={ordine.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-gray-400">{formattaData(ordine.dataOrdine)}</p>
                    <p className="font-semibold text-blu-notte">Ordine #{ordine.id.slice(0, 6).toUpperCase()}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full border ${stato.colore}`}>
                    {stato.testo}
                  </span>
                </div>

                <ul className="text-sm text-gray-600 mb-3 space-y-1">
                  {ordine.articoli.map((riga, i) => (
                    <li key={i}>
                      {riga.quantita}× articolo (taglia {riga.taglia}) — € {(riga.prezzoUnitario * riga.quantita).toFixed(2)}
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between">
                  <p className="font-bold text-blu-notte">Totale € {Number(ordine.totale).toFixed(2)}</p>

                  <select
                    disabled={aggiornamentoInCorso === ordine.id}
                    value={ordine.stato}
                    onChange={(e) => gestisciCambioStato(ordine, e.target.value)}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blu-notte"
                  >
                    {STATI_ORDINE.map((s) => (
                      <option key={s} value={s}>{LABEL_STATO_ORDINE[s].testo}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
