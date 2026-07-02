// ============================================================
// STEP 5 — Pagina Shop Tifosi (genitore/tifoso)
// Catalogo prodotti con selezione taglia, carrello in memoria e
// checkout che crea l'ordine su Firestore (stato "in_attesa").
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Loader2, ArrowLeft, Trash2, Package } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getArticoli, quantitaTotale } from "../../services/magazzinoService";
import { creaOrdine } from "../../services/ordiniService";
import { LABEL_CATEGORIA_MAGAZZINO, METODI_PAGAMENTO_SHOP } from "../../config/costanti";
import Logo from "../../components/Logo";

export default function Shop() {
  const { utenteAuth, profilo, logout } = useAuth();

  const [articoli, setArticoli] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");
  const [carrello, setCarrello] = useState([]); // [{ articoloId, nome, taglia, quantita, prezzoUnitario }]
  const [carrelloAperto, setCarrelloAperto] = useState(false);
  const [metodoPagamento, setMetodoPagamento] = useState(METODI_PAGAMENTO_SHOP[0].valore);
  const [invioOrdine, setInvioOrdine] = useState(false);
  const [ordineInviato, setOrdineInviato] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setArticoli(await getArticoli());
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare il catalogo.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, []);

  function aggiungiAlCarrello(articolo, taglia) {
    setCarrello((prev) => {
      const esistente = prev.find((r) => r.articoloId === articolo.id && r.taglia === taglia);
      if (esistente) {
        return prev.map((r) =>
          r === esistente ? { ...r, quantita: r.quantita + 1 } : r
        );
      }
      return [
        ...prev,
        { articoloId: articolo.id, nome: articolo.nome, taglia, quantita: 1, prezzoUnitario: Number(articolo.prezzoVendita) },
      ];
    });
    setCarrelloAperto(true);
  }

  function rimuoviDalCarrello(indice) {
    setCarrello((prev) => prev.filter((_, i) => i !== indice));
  }

  const totaleCarrello = useMemo(
    () => carrello.reduce((tot, r) => tot + r.prezzoUnitario * r.quantita, 0),
    [carrello]
  );

  async function gestisciCheckout() {
    setInvioOrdine(true);
    setErrore("");
    try {
      await creaOrdine({
        utenteUid: utenteAuth.uid,
        articoli: carrello,
        totale: totaleCarrello,
        metodoPagamento,
      });
      setCarrello([]);
      setOrdineInviato(true);
      setCarrelloAperto(false);
    } catch (err) {
      console.error(err);
      setErrore("Invio ordine non riuscito. Riprova.");
    } finally {
      setInvioOrdine(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blu-notte text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link to="/area-famiglia" className="flex items-center gap-1 text-sm text-white/70 hover:text-white">
            <ArrowLeft size={16} /> Area Famiglia
          </Link>
          <Logo variant="icon" />
        </div>
        <div className="flex items-center gap-4 text-sm">
          <button onClick={() => setCarrelloAperto(true)} className="relative flex items-center gap-2">
            <ShoppingCart size={20} />
            {carrello.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-rosso text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                {carrello.length}
              </span>
            )}
          </button>
          <button onClick={logout} className="underline">Esci</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-xl font-bold text-blu-notte mb-1">Shop Tifosi</h1>
        <p className="text-gray-500 text-sm mb-6">Ciao {profilo?.nome || profilo?.username}, scegli i tuoi articoli.</p>

        {ordineInviato && (
          <div className="bg-green-50 border border-green-300 text-green-700 rounded-lg px-4 py-3 mb-6 text-sm">
            Ordine inviato! La segreteria ti contatterà per il ritiro/pagamento.
          </div>
        )}

        {errore && (
          <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-6">{errore}</div>
        )}

        {caricamento ? (
          <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
            <Loader2 size={20} className="animate-spin" />
            Caricamento catalogo...
          </div>
        ) : articoli.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
            <Package size={24} className="mx-auto mb-2 text-gray-300" />
            Il catalogo è momentaneamente vuoto.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5">
            {articoli.map((articolo) => (
              <CardArticolo key={articolo.id} articolo={articolo} onAggiungi={aggiungiAlCarrello} />
            ))}
          </div>
        )}
      </main>

      {/* Pannello carrello */}
      {carrelloAperto && (
        <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
          <div className="bg-white w-full max-w-sm h-full p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-blu-notte">Il tuo carrello</h2>
              <button onClick={() => setCarrelloAperto(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            {carrello.length === 0 ? (
              <p className="text-sm text-gray-400">Il carrello è vuoto.</p>
            ) : (
              <>
                <ul className="space-y-3 mb-4">
                  {carrello.map((riga, i) => (
                    <li key={i} className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
                      <div>
                        <p className="font-medium text-gray-700">{riga.nome}</p>
                        <p className="text-gray-400 text-xs">Taglia {riga.taglia} · {riga.quantita}×</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blu-notte">€ {(riga.prezzoUnitario * riga.quantita).toFixed(2)}</span>
                        <button onClick={() => rimuoviDalCarrello(i)} className="text-gray-300 hover:text-rosso">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="text-right font-bold text-blu-notte mb-4">Totale: € {totaleCarrello.toFixed(2)}</p>

                <label className="block text-xs font-medium text-gray-600 mb-1">Metodo di pagamento</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blu-notte"
                  value={metodoPagamento}
                  onChange={(e) => setMetodoPagamento(e.target.value)}
                >
                  {METODI_PAGAMENTO_SHOP.map((m) => <option key={m.valore} value={m.valore}>{m.label}</option>)}
                </select>

                <button
                  onClick={gestisciCheckout}
                  disabled={invioOrdine}
                  className="w-full flex items-center justify-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
                >
                  {invioOrdine ? <Loader2 size={18} className="animate-spin" /> : "Invia ordine"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------
// Singola card prodotto con selettore taglia.
// ------------------------------------------------------------
function CardArticolo({ articolo, onAggiungi }) {
  const taglieConScorta = Object.entries(articolo.taglieDisponibili || {}).filter(([, q]) => q > 0);
  const [taglia, setTaglia] = useState(taglieConScorta[0]?.[0] ?? "");
  const esaurito = quantitaTotale(articolo) === 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        {articolo.immagineUrl ? (
          <img src={articolo.immagineUrl} alt={articolo.nome} className="w-full h-full object-cover" />
        ) : (
          <Package size={32} className="text-gray-300" />
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-xs text-oro font-semibold uppercase">{LABEL_CATEGORIA_MAGAZZINO[articolo.categoria]}</p>
        <p className="font-semibold text-blu-notte mb-1">{articolo.nome}</p>
        <p className="text-lg font-bold text-rosso mb-3">€ {Number(articolo.prezzoVendita).toFixed(2)}</p>

        {esaurito ? (
          <p className="mt-auto text-xs text-gray-400 font-medium">Esaurito</p>
        ) : (
          <div className="mt-auto space-y-2">
            <select
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm"
              value={taglia}
              onChange={(e) => setTaglia(e.target.value)}
            >
              {taglieConScorta.map(([t]) => <option key={t} value={t}>Taglia {t}</option>)}
            </select>
            <button
              onClick={() => onAggiungi(articolo, taglia)}
              className="w-full bg-blu-notte hover:bg-blu-notte-light text-white text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              Aggiungi al carrello
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
