// ============================================================
// STEP 4 — Servizio Pagamenti
// Due percorsi distinti, entrambi tracciati su movimenti_cassa:
//
// 1) PAGAMENTO MANUALE (contanti/bonifico registrato dall'admin)
//    -> scrittura diretta su Firestore dal client, permessa perché
//       l'utente è già autenticato come admin (vedi firestore.rules).
//
// 2) PAGAMENTO ONLINE (Stripe/PayPal, avviato dal genitore)
//    -> il client NON scrive mai importo/esito su Firestore.
//       Si limita a chiamare una Cloud Function che crea la sessione
//       di pagamento; sarà poi il webhook lato server (Admin SDK) a
//       confermare l'incasso e aggiornare atleti + movimenti_cassa.
//       Questo impedisce che un pagamento venga "falsificato" dal browser.
// ============================================================

import { doc, updateDoc, increment } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { db } from "../firebase";
import { creaMovimentoManuale } from "./cassaService";

const functions = getFunctions();

// ------------------------------------------------------------
// 1) Registrazione manuale di un pagamento quota (contanti/bonifico).
// Aggiorna sia il registro di cassa sia l'importo versato sull'atleta,
// in due scritture: Firestore non offre transazioni multi-collezione
// semplici lato client con `increment`, ma essendo operazioni indipendenti
// e idempotenti nel loro dominio, il rischio di inconsistenza è minimo.
// ------------------------------------------------------------
export async function registraPagamentoManuale({ atletaId, importo, metodoPagamento, descrizione, uidAdmin }) {
  if (!["contanti", "bonifico"].includes(metodoPagamento)) {
    throw new Error("Il pagamento manuale supporta solo contanti o bonifico.");
  }

  await creaMovimentoManuale(
    {
      tipo: "entrata",
      categoria: "quote",
      importo,
      metodoPagamento,
      atletaCollegato: atletaId,
      descrizione: descrizione || "Versamento quota associativa",
    },
    uidAdmin
  );

  const refAtleta = doc(db, "atleti", atletaId);
  await updateDoc(refAtleta, {
    "quoteAssociative.importoVersato": increment(Number(importo)),
  });
}

// ------------------------------------------------------------
// 2a) Avvia un pagamento con carta tramite Stripe Checkout.
// Chiama la Cloud Function "creaSessioneStripe" (vedi functions/index.js)
// che crea la sessione lato server con la chiave segreta Stripe,
// poi reindirizza il browser alla pagina di pagamento ospitata da Stripe.
// ------------------------------------------------------------
export async function avviaPagamentoStripe({ atletaId, importo, descrizione }) {
  const creaSessione = httpsCallable(functions, "creaSessioneStripe");
  const risposta = await creaSessione({ atletaId, importo, descrizione });

  const { url } = risposta.data;
  if (!url) throw new Error("Impossibile creare la sessione di pagamento Stripe.");

  window.location.href = url; // redirect alla pagina Stripe ospitata
}

// ------------------------------------------------------------
// 2b) Avvia un pagamento PayPal.
// Il flusso standard PayPal Buttons gestisce l'approvazione lato client,
// ma la CATTURA del pagamento (cioè l'incasso reale) viene sempre
// confermata da questa Cloud Function server-side prima di considerare
// la quota saldata, così un utente non può marcare un ordine come pagato
// senza che PayPal l'abbia realmente confermato.
// ------------------------------------------------------------
export async function catturaOrdinePaypal({ ordinePaypalId, atletaId, importo }) {
  const cattura = httpsCallable(functions, "catturaOrdinePaypal");
  const risposta = await cattura({ ordinePaypalId, atletaId, importo });
  return risposta.data; // { esito: "completato" | "errore", ... }
}
