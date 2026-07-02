// ============================================================
// STEP 4 — Pagina Tesoreria (Bilancini)
// Dashboard finanziaria: saldo di cassa, ripartizione per categoria,
// andamento mensile e registro movimenti, con azioni rapide per
// registrare un movimento manuale o un versamento quota.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { PlusCircle, Wallet, TrendingUp, TrendingDown, Loader2, ReceiptEuro } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { useAuth } from "../../context/AuthContext";
import { getMovimenti, calcolaBilancino, raggruppaPerMese, creaMovimentoManuale } from "../../services/cassaService";
import { registraPagamentoManuale } from "../../services/pagamentiService";
import { getAtleti } from "../../services/atletiService";
import { LABEL_CATEGORIA, PALETTE_GRAFICO } from "../../config/costanti";
import FormMovimento from "../../components/FormMovimento";
import ModalPagamentoQuota from "../../components/ModalPagamentoQuota";

export default function Tesoreria() {
  const { utenteAuth } = useAuth();

  const [movimenti, setMovimenti] = useState([]);
  const [atleti, setAtleti] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  const [modaleMovimento, setModaleMovimento] = useState(false);
  const [modaleQuota, setModaleQuota] = useState(false);
  const [salvataggio, setSalvataggio] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  async function caricaDati() {
    setCaricamento(true);
    setErrore("");
    try {
      const [listaMovimenti, listaAtleti] = await Promise.all([getMovimenti(), getAtleti()]);
      setMovimenti(listaMovimenti);
      setAtleti(listaAtleti);
    } catch (err) {
      console.error(err);
      setErrore("Impossibile caricare i dati di tesoreria.");
    } finally {
      setCaricamento(false);
    }
  }

  const bilancino = useMemo(() => calcolaBilancino(movimenti), [movimenti]);
  const andamentoMensile = useMemo(() => raggruppaPerMese(movimenti), [movimenti]);

  const datiTorta = useMemo(() => {
    return Object.entries(bilancino.perCategoria)
      .map(([categoria, valori]) => ({
        name: LABEL_CATEGORIA[categoria] ?? categoria,
        value: valori.entrate + valori.uscite,
      }))
      .filter((d) => d.value > 0);
  }, [bilancino]);

  async function gestisciNuovoMovimento(datiForm) {
    setSalvataggio(true);
    try {
      await creaMovimentoManuale(datiForm, utenteAuth.uid);
      setModaleMovimento(false);
      await caricaDati();
    } catch (err) {
      console.error(err);
      setErrore("Salvataggio movimento non riuscito.");
    } finally {
      setSalvataggio(false);
    }
  }

  async function gestisciPagamentoQuota(datiForm) {
    setSalvataggio(true);
    try {
      await registraPagamentoManuale({ ...datiForm, uidAdmin: utenteAuth.uid });
      setModaleQuota(false);
      await caricaDati();
    } catch (err) {
      console.error(err);
      setErrore("Registrazione versamento non riuscita.");
    } finally {
      setSalvataggio(false);
    }
  }

  function formattaData(ts) {
    if (!ts?.toDate) return "—";
    return ts.toDate().toLocaleDateString("it-IT");
  }

  if (caricamento) {
    return (
      <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
        <Loader2 size={20} className="animate-spin" />
        Caricamento tesoreria...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-blu-notte">Tesoreria</h1>
          <p className="text-gray-500 text-sm mt-1">Bilancino di cassa e registro movimenti.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setModaleQuota(true)}
            className="flex items-center gap-2 bg-white border border-blu-notte text-blu-notte font-semibold px-4 py-2.5 rounded-lg hover:bg-blu-notte/5 transition-colors"
          >
            <ReceiptEuro size={18} />
            Versamento quota
          </button>
          <button
            onClick={() => setModaleMovimento(true)}
            className="flex items-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            <PlusCircle size={18} />
            Nuovo movimento
          </button>
        </div>
      </div>

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
      )}

      {/* Riepilogo saldo */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
            <Wallet size={16} /> Saldo di cassa
          </div>
          <p className={`text-2xl font-bold ${bilancino.saldo >= 0 ? "text-blu-notte" : "text-rosso"}`}>
            € {bilancino.saldo.toFixed(2)}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
            <TrendingUp size={16} className="text-green-600" /> Totale entrate
          </div>
          <p className="text-2xl font-bold text-green-600">€ {bilancino.totaleEntrate.toFixed(2)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
            <TrendingDown size={16} className="text-rosso" /> Totale uscite
          </div>
          <p className="text-2xl font-bold text-rosso">€ {bilancino.totaleUscite.toFixed(2)}</p>
        </div>
      </div>

      {/* Grafici */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-blu-notte mb-4">Ripartizione per categoria</h3>
          {datiTorta.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">Nessun movimento registrato.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={datiTorta} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {datiTorta.map((_, i) => (
                    <Cell key={i} fill={PALETTE_GRAFICO[i % PALETTE_GRAFICO.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `€ ${v.toFixed(2)}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-blu-notte mb-4">Andamento mensile</h3>
          {andamentoMensile.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">Nessun dato disponibile.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={andamentoMensile}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="mese" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v) => `€ ${v.toFixed(2)}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="entrate" fill="#1B365D" radius={[4, 4, 0, 0]} name="Entrate" />
                <Bar dataKey="uscite" fill="#D3362D" radius={[4, 4, 0, 0]} name="Uscite" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Registro movimenti */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th className="text-left px-4 py-3">Data</th>
              <th className="text-left px-4 py-3">Categoria</th>
              <th className="text-left px-4 py-3">Descrizione</th>
              <th className="text-left px-4 py-3">Metodo</th>
              <th className="text-right px-4 py-3">Importo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {movimenti.map((mov) => (
              <tr key={mov.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-600">{formattaData(mov.data)}</td>
                <td className="px-4 py-3 text-gray-600">{LABEL_CATEGORIA[mov.categoria] ?? mov.categoria}</td>
                <td className="px-4 py-3 text-gray-600">{mov.descrizione || "—"}</td>
                <td className="px-4 py-3 text-gray-500 capitalize">{mov.metodoPagamento}</td>
                <td className={`px-4 py-3 text-right font-semibold ${mov.tipo === "entrata" ? "text-green-600" : "text-rosso"}`}>
                  {mov.tipo === "entrata" ? "+" : "−"} € {Number(mov.importo).toFixed(2)}
                </td>
              </tr>
            ))}

            {movimenti.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-400 py-10">Nessun movimento registrato.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modaleMovimento && (
        <FormMovimento onSalva={gestisciNuovoMovimento} onChiudi={() => setModaleMovimento(false)} inCorso={salvataggio} />
      )}

      {modaleQuota && (
        <ModalPagamentoQuota
          atleti={atleti}
          onSalva={gestisciPagamentoQuota}
          onChiudi={() => setModaleQuota(false)}
          inCorso={salvataggio}
        />
      )}
    </div>
  );
}
