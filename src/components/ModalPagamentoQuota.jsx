// ============================================================
// STEP 4 — ModalPagamentoQuota
// Usato dall'admin per registrare un versamento quota (contanti/bonifico)
// collegandolo a un atleta specifico e aggiornandone il saldo versato.
// ============================================================

import { useState } from "react";
import { Save, Loader2, X } from "lucide-react";

export default function ModalPagamentoQuota({ atleti, onSalva, onChiudi, inCorso }) {
  const [atletaId, setAtletaId] = useState(atleti[0]?.id ?? "");
  const [importo, setImporto] = useState("");
  const [metodoPagamento, setMetodoPagamento] = useState("contanti");
  const [descrizione, setDescrizione] = useState("");

  const atletaSelezionato = atleti.find((a) => a.id === atletaId);
  const residuo = atletaSelezionato
    ? (atletaSelezionato.quoteAssociative?.importoTotale ?? 0) - (atletaSelezionato.quoteAssociative?.importoVersato ?? 0)
    : null;

  function gestisciSubmit(e) {
    e.preventDefault();
    if (!atletaId || !importo) return;
    onSalva({ atletaId, importo: Number(importo), metodoPagamento, descrizione });
  }

  const classeInput =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blu-notte focus:border-transparent";
  const classeLabel = "block text-xs font-medium text-gray-600 mb-1";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 relative">
        <button onClick={onChiudi} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <h2 className="text-lg font-bold text-blu-notte mb-1">Registra versamento quota</h2>
        <p className="text-xs text-gray-400 mb-4">Solo per contanti o bonifico ricevuti direttamente in segreteria.</p>

        <form onSubmit={gestisciSubmit} className="space-y-4">
          <div>
            <label className={classeLabel}>Atleta *</label>
            <select required className={classeInput} value={atletaId} onChange={(e) => setAtletaId(e.target.value)}>
              {atleti.map((a) => (
                <option key={a.id} value={a.id}>{a.cognome} {a.nome} — {a.categoria}</option>
              ))}
            </select>
          </div>

          {atletaSelezionato && (
            <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-600">
              Quota totale: <strong>€{(atletaSelezionato.quoteAssociative?.importoTotale ?? 0).toFixed(2)}</strong> ·
              {" "}Già versato: <strong>€{(atletaSelezionato.quoteAssociative?.importoVersato ?? 0).toFixed(2)}</strong> ·
              {" "}Residuo: <strong className={residuo > 0 ? "text-rosso" : "text-green-600"}>€{residuo.toFixed(2)}</strong>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={classeLabel}>Importo versato (€) *</label>
              <input required type="number" step="0.01" min="0.01" className={classeInput} value={importo} onChange={(e) => setImporto(e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Metodo</label>
              <select className={classeInput} value={metodoPagamento} onChange={(e) => setMetodoPagamento(e.target.value)}>
                <option value="contanti">Contanti</option>
                <option value="bonifico">Bonifico</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className={classeLabel}>Note (opzionale)</label>
              <input className={classeInput} value={descrizione} onChange={(e) => setDescrizione(e.target.value)} placeholder="es. Prima rata stagione 2026/2027" />
            </div>
          </div>

          <button
            type="submit"
            disabled={inCorso}
            className="w-full flex items-center justify-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {inCorso ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {inCorso ? "Salvataggio..." : "Registra versamento"}
          </button>
        </form>
      </div>
    </div>
  );
}
