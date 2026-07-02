// ============================================================
// STEP 4 — Pagina Pagamento Quota
// Il genitore sceglie come saldare la quota residua del figlio:
// carta di credito (Stripe Checkout), PayPal, oppure bonifico
// manuale con le coordinate IBAN della società.
// ============================================================

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CreditCard, Landmark, Loader2, Copy, Check } from "lucide-react";
import { getAtleta } from "../../services/atletiService";
import { getConfigSocieta } from "../../services/configSocietaService";
import { avviaPagamentoStripe } from "../../services/pagamentiService";

export default function PagamentoQuota() {
  const { atletaId } = useParams();

  const [atleta, setAtleta] = useState(null);
  const [configSocieta, setConfigSocieta] = useState(null);
  const [caricamento, setCaricamento] = useState(true);
  const [metodoAttivo, setMetodoAttivo] = useState("carta");
  const [avvioStripe, setAvvioStripe] = useState(false);
  const [errore, setErrore] = useState("");
  const [ibanCopiato, setIbanCopiato] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [datiAtleta, datiSocieta] = await Promise.all([getAtleta(atletaId), getConfigSocieta()]);
        setAtleta(datiAtleta);
        setConfigSocieta(datiSocieta);
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare i dati per il pagamento.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, [atletaId]);

  // Carica dinamicamente lo script PayPal solo quando serve, evitando di
  // appesantire il caricamento iniziale dell'app per chi non paga con PayPal.
  useEffect(() => {
    if (metodoAttivo !== "paypal" || !atleta) return;

    const scriptId = "paypal-sdk";
    if (document.getElementById(scriptId)) {
      renderizzaBottonePaypal();
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://www.paypal.com/sdk/js?client-id=${import.meta.env.VITE_PAYPAL_CLIENT_ID}&currency=EUR`;
    script.onload = renderizzaBottonePaypal;
    document.body.appendChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metodoAttivo, atleta]);

  function renderizzaBottonePaypal() {
    if (!window.paypal || !atleta) return;
    const contenitore = document.getElementById("contenitore-paypal");
    if (!contenitore || contenitore.childElementCount > 0) return;

    window.paypal
      .Buttons({
        style: { color: "blue", shape: "pill", label: "pay" },
        createOrder: (data, actions) =>
          actions.order.create({
            purchase_units: [{ amount: { value: residuo.toFixed(2), currency_code: "EUR" } }],
          }),
        onApprove: async (data) => {
          // L'ordine viene approvato qui, ma la CATTURA reale (l'incasso)
          // avviene server-side nella Cloud Function catturaOrdinePaypal
          // (vedi src/services/pagamentiService.js), non nel browser.
          const { catturaOrdinePaypal } = await import("../../services/pagamentiService");
          await catturaOrdinePaypal({ ordinePaypalId: data.orderID, atletaId, importo: residuo });
          window.location.reload();
        },
      })
      .render("#contenitore-paypal");
  }

  async function gestisciPagamentoStripe() {
    setAvvioStripe(true);
    setErrore("");
    try {
      await avviaPagamentoStripe({
        atletaId,
        importo: residuo,
        descrizione: `Quota ${atleta.categoria} — ${atleta.nome} ${atleta.cognome}`,
      });
    } catch (err) {
      console.error(err);
      setErrore("Impossibile avviare il pagamento con carta. Riprova.");
      setAvvioStripe(false);
    }
  }

  function copiaIban() {
    navigator.clipboard.writeText(configSocieta?.iban ?? "");
    setIbanCopiato(true);
    setTimeout(() => setIbanCopiato(false), 2000);
  }

  if (caricamento) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 size={24} className="animate-spin text-blu-notte" />
      </div>
    );
  }

  const totale = atleta?.quoteAssociative?.importoTotale ?? 0;
  const versato = atleta?.quoteAssociative?.importoVersato ?? 0;
  const residuo = Math.max(totale - versato, 0);

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-lg mx-auto">
        <Link to="/area-famiglia" className="flex items-center gap-1 text-sm text-gray-500 hover:text-blu-notte mb-4">
          <ArrowLeft size={16} />
          Torna ai tuoi tesserati
        </Link>

        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4">
          <p className="text-sm text-gray-500">Quota associativa di</p>
          <h1 className="text-xl font-bold text-blu-notte mb-2">{atleta?.nome} {atleta?.cognome}</h1>
          <p className="text-3xl font-bold text-rosso">€ {residuo.toFixed(2)}</p>
          <p className="text-xs text-gray-400 mt-1">
            di cui € {versato.toFixed(2)} già versati su € {totale.toFixed(2)} totali
          </p>
        </div>

        {errore && (
          <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">{errore}</div>
        )}

        {residuo <= 0 ? (
          <div className="bg-green-50 border border-green-300 text-green-700 rounded-xl p-6 text-center font-medium">
            Quota già saldata. Grazie! 🎉
          </div>
        ) : (
          <>
            {/* Selettore metodo di pagamento */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setMetodoAttivo("carta")}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border ${metodoAttivo === "carta" ? "bg-blu-notte text-white border-blu-notte" : "border-gray-300 text-gray-500"}`}
              >
                Carta
              </button>
              <button
                onClick={() => setMetodoAttivo("paypal")}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border ${metodoAttivo === "paypal" ? "bg-blu-notte text-white border-blu-notte" : "border-gray-300 text-gray-500"}`}
              >
                PayPal
              </button>
              <button
                onClick={() => setMetodoAttivo("bonifico")}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border ${metodoAttivo === "bonifico" ? "bg-blu-notte text-white border-blu-notte" : "border-gray-300 text-gray-500"}`}
              >
                Bonifico
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6">
              {metodoAttivo === "carta" && (
                <button
                  onClick={gestisciPagamentoStripe}
                  disabled={avvioStripe}
                  className="w-full flex items-center justify-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60"
                >
                  {avvioStripe ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
                  {avvioStripe ? "Reindirizzamento..." : `Paga € ${residuo.toFixed(2)} con carta`}
                </button>
              )}

              {metodoAttivo === "paypal" && <div id="contenitore-paypal" />}

              {metodoAttivo === "bonifico" && (
                <div className="text-sm">
                  <div className="flex items-center gap-2 text-blu-notte font-semibold mb-3">
                    <Landmark size={18} />
                    Coordinate bancarie
                  </div>
                  <p className="text-gray-500 mb-1">Intestato a: <strong className="text-gray-700">{configSocieta?.ragioneSociale}</strong></p>
                  <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 mt-2">
                    <span className="font-mono text-gray-700">{configSocieta?.iban || "IBAN non ancora configurato"}</span>
                    {configSocieta?.iban && (
                      <button onClick={copiaIban} className="text-blu-notte">
                        {ibanCopiato ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>
                  <p className="text-gray-400 text-xs mt-3">
                    Causale consigliata: "Quota {atleta?.categoria} — {atleta?.nome} {atleta?.cognome}".
                    Il versamento verrà registrato dalla segreteria non appena ricevuto.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
