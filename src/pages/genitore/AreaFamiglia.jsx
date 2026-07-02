// ============================================================
// STEP 4 — Pagina Area Famiglia
// Mostra al genitore i propri figli tesserati con lo stato della
// quota associativa, e permette di aprire la pagina di pagamento.
// ============================================================

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ShieldCheck, ShieldAlert, CreditCard } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getAtletiDiGenitore } from "../../services/atletiService";
import Logo from "../../components/Logo";
import { STATO_CERTIFICATO_LABEL } from "../../config/costanti";

export default function AreaFamiglia() {
  const { utenteAuth, profilo, logout } = useAuth();
  const [figli, setFigli] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    if (!utenteAuth) return;
    (async () => {
      try {
        const lista = await getAtletiDiGenitore(utenteAuth.uid);
        setFigli(lista);
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare i dati dei tesserati.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, [utenteAuth]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blu-notte text-white px-6 py-4 flex items-center justify-between">
        <Logo variant="full" className="[&_p]:text-white [&_p:last-child]:text-oro" />
        <div className="flex items-center gap-4 text-sm">
          <Link to="/negozio" className="hover:text-oro">Shop Tifosi</Link>
          <Link to="/area-famiglia/ordini" className="hover:text-oro">I miei ordini</Link>
          <span>Ciao, {profilo?.nome || profilo?.username}</span>
          <button onClick={logout} className="underline">Esci</button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-xl font-bold text-blu-notte mb-1">I tuoi tesserati</h1>
        <p className="text-gray-500 text-sm mb-6">Stato quota e certificato medico dei tuoi figli.</p>

        {errore && (
          <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
        )}

        {caricamento ? (
          <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
            <Loader2 size={20} className="animate-spin" />
            Caricamento...
          </div>
        ) : figli.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
            Nessun tesserato risulta collegato al tuo account. Contatta la segreteria.
          </div>
        ) : (
          <div className="space-y-4">
            {figli.map((figlio) => {
              const totale = figlio.quoteAssociative?.importoTotale ?? 0;
              const versato = figlio.quoteAssociative?.importoVersato ?? 0;
              const residuo = Math.max(totale - versato, 0);
              const certificato = STATO_CERTIFICATO_LABEL[figlio.certificatoMedico?.stato ?? "assente"];

              return (
                <div key={figlio.id} className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-blu-notte">{figlio.nome} {figlio.cognome}</p>
                      <p className="text-xs text-gray-500">{figlio.categoria}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full border flex items-center gap-1 ${certificato.colore}`}>
                      {figlio.certificatoMedico?.stato === "valido" ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
                      {certificato.testo}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                    <div className="text-sm">
                      <p className="text-gray-500">Quota {figlio.quoteAssociative?.stagione || ""}</p>
                      <p className="font-semibold text-blu-notte">
                        € {versato.toFixed(2)} <span className="text-gray-400 font-normal">/ € {totale.toFixed(2)}</span>
                      </p>
                    </div>

                    {residuo > 0 ? (
                      <Link
                        to={`/area-famiglia/${figlio.id}/pagamento`}
                        className="flex items-center gap-2 bg-rosso hover:bg-rosso-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                      >
                        <CreditCard size={16} />
                        Paga € {residuo.toFixed(2)}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-green-600">Quota saldata ✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
