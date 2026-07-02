// ============================================================
// STEP 5 — Pagina "I miei ordini" (genitore)
// Storico degli ordini shop effettuati dall'utente loggato, con stato.
// ============================================================

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, PackageCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getOrdiniUtente } from "../../services/ordiniService";
import { LABEL_STATO_ORDINE } from "../../config/costanti";

export default function OrdiniStorico() {
  const { utenteAuth } = useAuth();
  const [ordini, setOrdini] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    if (!utenteAuth) return;
    (async () => {
      try {
        setOrdini(await getOrdiniUtente(utenteAuth.uid));
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare i tuoi ordini.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, [utenteAuth]);

  function formattaData(ts) {
    if (!ts?.toDate) return "—";
    return ts.toDate().toLocaleDateString("it-IT");
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <Link to="/area-famiglia" className="flex items-center gap-1 text-sm text-gray-500 hover:text-blu-notte mb-4">
          <ArrowLeft size={16} /> Torna all'Area Famiglia
        </Link>

        <h1 className="text-xl font-bold text-blu-notte mb-1">I miei ordini</h1>
        <p className="text-gray-500 text-sm mb-6">Storico degli acquisti effettuati sullo Shop Tifosi.</p>

        {errore && (
          <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
        )}

        {caricamento ? (
          <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
            <Loader2 size={20} className="animate-spin" /> Caricamento...
          </div>
        ) : ordini.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
            <PackageCheck size={24} className="mx-auto mb-2 text-gray-300" />
            Non hai ancora effettuato ordini.
          </div>
        ) : (
          <div className="space-y-4">
            {ordini.map((ordine) => {
              const stato = LABEL_STATO_ORDINE[ordine.stato];
              return (
                <div key={ordine.id} className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-400">{formattaData(ordine.dataOrdine)}</p>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full border ${stato.colore}`}>{stato.testo}</span>
                  </div>
                  <ul className="text-sm text-gray-600 mb-2">
                    {ordine.articoli.map((riga, i) => (
                      <li key={i}>{riga.quantita}× {riga.nome} (taglia {riga.taglia})</li>
                    ))}
                  </ul>
                  <p className="font-bold text-blu-notte">Totale € {Number(ordine.totale).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
