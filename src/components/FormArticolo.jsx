// ============================================================
// STEP 5 — FormArticolo
// Form per creare/modificare un articolo dello shop, con editor
// rapido delle quantità disponibili per ciascuna taglia.
// ============================================================

import { useState } from "react";
import { Save, Loader2, X } from "lucide-react";
import { CATEGORIE_MAGAZZINO, LABEL_CATEGORIA_MAGAZZINO, TAGLIE_SHOP } from "../config/costanti";

const TAGLIE_DI_DEFAULT = ["S", "M", "L", "XL"];

export default function FormArticolo({ datiIniziali, onSalva, onChiudi, inCorso }) {
  const [form, setForm] = useState(
    datiIniziali ?? {
      nome: "",
      categoria: CATEGORIE_MAGAZZINO[0],
      prezzoAcquisto: "",
      prezzoVendita: "",
      quantitaMinima: 3,
      fornitore: "",
      immagineUrl: "",
      taglieDisponibili: Object.fromEntries(TAGLIE_DI_DEFAULT.map((t) => [t, 0])),
    }
  );

  function aggiorna(campo, valore) {
    setForm((prev) => ({ ...prev, [campo]: valore }));
  }

  function aggiornaTaglia(taglia, quantita) {
    setForm((prev) => ({
      ...prev,
      taglieDisponibili: { ...prev.taglieDisponibili, [taglia]: Number(quantita) },
    }));
  }

  function aggiungiTaglia(taglia) {
    if (!taglia || form.taglieDisponibili[taglia] !== undefined) return;
    aggiornaTaglia(taglia, 0);
  }

  function rimuoviTaglia(taglia) {
    setForm((prev) => {
      const copia = { ...prev.taglieDisponibili };
      delete copia[taglia];
      return { ...prev, taglieDisponibili: copia };
    });
  }

  function gestisciSubmit(e) {
    e.preventDefault();
    onSalva({
      ...form,
      prezzoAcquisto: Number(form.prezzoAcquisto) || 0,
      prezzoVendita: Number(form.prezzoVendita) || 0,
      quantitaMinima: Number(form.quantitaMinima) || 0,
    });
  }

  const classeInput =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blu-notte focus:border-transparent";
  const classeLabel = "block text-xs font-medium text-gray-600 mb-1";
  const taglieNonAggiunte = TAGLIE_SHOP.filter((t) => form.taglieDisponibili[t] === undefined);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl p-6 relative my-auto">
        <button onClick={onChiudi} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <h2 className="text-lg font-bold text-blu-notte mb-4">
          {datiIniziali ? "Modifica articolo" : "Nuovo articolo"}
        </h2>

        <form onSubmit={gestisciSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={classeLabel}>Nome articolo *</label>
              <input required className={classeInput} value={form.nome} onChange={(e) => aggiorna("nome", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Categoria</label>
              <select className={classeInput} value={form.categoria} onChange={(e) => aggiorna("categoria", e.target.value)}>
                {CATEGORIE_MAGAZZINO.map((c) => <option key={c} value={c}>{LABEL_CATEGORIA_MAGAZZINO[c]}</option>)}
              </select>
            </div>
            <div>
              <label className={classeLabel}>Fornitore</label>
              <input className={classeInput} value={form.fornitore} onChange={(e) => aggiorna("fornitore", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Prezzo acquisto (€)</label>
              <input type="number" step="0.01" min="0" className={classeInput} value={form.prezzoAcquisto} onChange={(e) => aggiorna("prezzoAcquisto", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Prezzo vendita (€) *</label>
              <input required type="number" step="0.01" min="0" className={classeInput} value={form.prezzoVendita} onChange={(e) => aggiorna("prezzoVendita", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Scorta minima (alert)</label>
              <input type="number" min="0" className={classeInput} value={form.quantitaMinima} onChange={(e) => aggiorna("quantitaMinima", e.target.value)} />
            </div>
            <div>
              <label className={classeLabel}>Immagine (URL)</label>
              <input className={classeInput} value={form.immagineUrl} onChange={(e) => aggiorna("immagineUrl", e.target.value)} />
            </div>
          </div>

          {/* Quantità per taglia */}
          <div>
            <label className={classeLabel}>Quantità disponibili per taglia</label>
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(form.taglieDisponibili).map(([taglia, quantita]) => (
                <div key={taglia} className="flex items-center gap-1 bg-gray-50 rounded-lg px-2 py-1.5">
                  <span className="text-xs font-semibold text-gray-500 w-10">{taglia}</span>
                  <input
                    type="number"
                    min="0"
                    className="w-full text-sm bg-transparent focus:outline-none"
                    value={quantita}
                    onChange={(e) => aggiornaTaglia(taglia, e.target.value)}
                  />
                  <button type="button" onClick={() => rimuoviTaglia(taglia)} className="text-gray-400 hover:text-rosso">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            {taglieNonAggiunte.length > 0 && (
              <select
                className={`${classeInput} mt-2`}
                value=""
                onChange={(e) => aggiungiTaglia(e.target.value)}
              >
                <option value="">+ Aggiungi taglia...</option>
                {taglieNonAggiunte.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            )}
          </div>

          <button
            type="submit"
            disabled={inCorso}
            className="w-full flex items-center justify-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {inCorso ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {inCorso ? "Salvataggio..." : "Salva articolo"}
          </button>
        </form>
      </div>
    </div>
  );
}
