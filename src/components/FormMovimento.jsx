// ============================================================
// STEP 4 — FormMovimento
// Form compatto per registrare un movimento di cassa manuale
// (entrate diverse dalle quote, o qualsiasi uscita).
// ============================================================

import { useState } from "react";
import { Save, Loader2, X } from "lucide-react";
import { CATEGORIE_ENTRATA, CATEGORIE_USCITA, LABEL_CATEGORIA } from "../config/costanti";

const OGGI = new Date().toISOString().split("T")[0];

export default function FormMovimento({ onSalva, onChiudi, inCorso }) {
  const [form, setForm] = useState({
    tipo: "entrata",
    categoria: CATEGORIE_ENTRATA[0],
    importo: "",
    metodoPagamento: "contanti",
    descrizione: "",
    data: OGGI,
  });

  const categorieDisponibili = form.tipo === "entrata" ? CATEGORIE_ENTRATA : CATEGORIE_USCITA;

  function aggiorna(campo, valore) {
    setForm((prev) => {
      const aggiornato = { ...prev, [campo]: valore };
      // Cambiando tipo, resetta la categoria sulla prima disponibile per coerenza.
      if (campo === "tipo") {
        aggiornato.categoria = valore === "entrata" ? CATEGORIE_ENTRATA[0] : CATEGORIE_USCITA[0];
      }
      return aggiornato;
    });
  }

  function gestisciSubmit(e) {
    e.preventDefault();
    onSalva(form);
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

        <h2 className="text-lg font-bold text-blu-notte mb-4">Nuovo movimento di cassa</h2>

        <form onSubmit={gestisciSubmit} className="space-y-4">
          {/* Selettore tipo (entrata/uscita) */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => aggiorna("tipo", "entrata")}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold border ${
                form.tipo === "entrata" ? "bg-green-100 border-green-400 text-green-700" : "border-gray-300 text-gray-500"
              }`}
            >
              Entrata
            </button>
            <button
              type="button"
              onClick={() => aggiorna("tipo", "uscita")}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold border ${
                form.tipo === "uscita" ? "bg-red-100 border-rosso text-rosso" : "border-gray-300 text-gray-500"
              }`}
            >
              Uscita
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={classeLabel}>Categoria</label>
              <select className={classeInput} value={form.categoria} onChange={(e) => aggiorna("categoria", e.target.value)}>
                {categorieDisponibili.map((c) => (
                  <option key={c} value={c}>{LABEL_CATEGORIA[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={classeLabel}>Importo (€) *</label>
              <input required type="number" step="0.01" min="0.01" className={classeInput} value={form.importo} onChange={(e) => aggiorna("importo", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Metodo</label>
              <select className={classeInput} value={form.metodoPagamento} onChange={(e) => aggiorna("metodoPagamento", e.target.value)}>
                <option value="contanti">Contanti</option>
                <option value="bonifico">Bonifico</option>
              </select>
            </div>
            <div>
              <label className={classeLabel}>Data</label>
              <input type="date" className={classeInput} value={form.data} onChange={(e) => aggiorna("data", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={classeLabel}>Descrizione</label>
              <input className={classeInput} value={form.descrizione} onChange={(e) => aggiorna("descrizione", e.target.value)} placeholder="es. Acquisto palloni allenamento" />
            </div>
          </div>

          <button
            type="submit"
            disabled={inCorso}
            className="w-full flex items-center justify-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {inCorso ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {inCorso ? "Salvataggio..." : "Registra movimento"}
          </button>
        </form>
      </div>
    </div>
  );
}
