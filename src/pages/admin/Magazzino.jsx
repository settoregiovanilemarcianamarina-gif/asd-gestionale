// ============================================================
// STEP 5 — Pagina Magazzino (admin)
// Catalogo articoli dello shop tifosi, con alert sulle scorte sotto
// soglia minima e CRUD completo (crea/modifica/elimina articolo).
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { PlusCircle, PackageX, Loader2, Pencil, Trash2, AlertTriangle } from "lucide-react";
import {
  getArticoli,
  creaArticolo,
  aggiornaArticolo,
  eliminaArticolo,
  quantitaTotale,
  filtraSottoScorta,
} from "../../services/magazzinoService";
import { LABEL_CATEGORIA_MAGAZZINO } from "../../config/costanti";
import FormArticolo from "../../components/FormArticolo";

export default function Magazzino() {
  const [articoli, setArticoli] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");
  const [modaleForm, setModaleForm] = useState(null); // null | "nuovo" | articolo da modificare
  const [salvataggio, setSalvataggio] = useState(false);

  useEffect(() => {
    caricaArticoli();
  }, []);

  async function caricaArticoli() {
    setCaricamento(true);
    setErrore("");
    try {
      setArticoli(await getArticoli());
    } catch (err) {
      console.error(err);
      setErrore("Impossibile caricare il magazzino.");
    } finally {
      setCaricamento(false);
    }
  }

  const sottoScorta = useMemo(() => filtraSottoScorta(articoli), [articoli]);

  async function gestisciSalvataggio(datiForm) {
    setSalvataggio(true);
    try {
      if (modaleForm && modaleForm !== "nuovo") {
        await aggiornaArticolo(modaleForm.id, datiForm);
      } else {
        await creaArticolo(datiForm);
      }
      setModaleForm(null);
      await caricaArticoli();
    } catch (err) {
      console.error(err);
      setErrore("Salvataggio articolo non riuscito.");
    } finally {
      setSalvataggio(false);
    }
  }

  async function gestisciEliminazione(articolo) {
    if (!confirm(`Eliminare definitivamente "${articolo.nome}" dal catalogo?`)) return;
    try {
      await eliminaArticolo(articolo.id);
      await caricaArticoli();
    } catch (err) {
      console.error(err);
      setErrore("Eliminazione non riuscita.");
    }
  }

  if (caricamento) {
    return (
      <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
        <Loader2 size={20} className="animate-spin" />
        Caricamento magazzino...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-blu-notte">Magazzino & Shop</h1>
          <p className="text-gray-500 text-sm mt-1">{articoli.length} articoli a catalogo</p>
        </div>
        <button
          onClick={() => setModaleForm("nuovo")}
          className="flex items-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <PlusCircle size={18} />
          Nuovo articolo
        </button>
      </div>

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
      )}

      {/* Alert scorte minime */}
      {sottoScorta.length > 0 && (
        <div className="bg-oro/10 border border-oro rounded-xl px-4 py-3 mb-6 flex items-start gap-2">
          <AlertTriangle size={18} className="text-[#8a6a2f] mt-0.5 shrink-0" />
          <div className="text-sm text-[#8a6a2f]">
            <strong>{sottoScorta.length} articoli</strong> sotto scorta minima:{" "}
            {sottoScorta.map((a) => a.nome).join(", ")}.
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th className="text-left px-4 py-3">Articolo</th>
              <th className="text-left px-4 py-3">Categoria</th>
              <th className="text-left px-4 py-3">Disponibilità</th>
              <th className="text-left px-4 py-3">Prezzo vendita</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {articoli.map((articolo) => {
              const totale = quantitaTotale(articolo);
              const inEsaurimento = totale <= (Number(articolo.quantitaMinima) || 0);
              return (
                <tr key={articolo.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-blu-notte">{articolo.nome}</td>
                  <td className="px-4 py-3 text-gray-600">{LABEL_CATEGORIA_MAGAZZINO[articolo.categoria] ?? articolo.categoria}</td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${inEsaurimento ? "text-rosso" : "text-gray-600"}`}>
                      {totale} pz {inEsaurimento && "⚠️"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">€ {Number(articolo.prezzoVendita).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setModaleForm(articolo)} className="text-blu-notte hover:underline flex items-center gap-1">
                        <Pencil size={14} /> Modifica
                      </button>
                      <button onClick={() => gestisciEliminazione(articolo)} className="text-rosso hover:underline flex items-center gap-1">
                        <Trash2 size={14} /> Elimina
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {articoli.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-400 py-10">
                  <PackageX size={24} className="mx-auto mb-2 text-gray-300" />
                  Nessun articolo a catalogo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modaleForm && (
        <FormArticolo
          datiIniziali={modaleForm !== "nuovo" ? modaleForm : undefined}
          onSalva={gestisciSalvataggio}
          onChiudi={() => setModaleForm(null)}
          inCorso={salvataggio}
        />
      )}
    </div>
  );
}
