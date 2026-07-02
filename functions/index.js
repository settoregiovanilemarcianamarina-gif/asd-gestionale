// ============================================================
// STEP 4 — Cloud Functions (Firebase Functions, Node 20)
// Queste funzioni girano SOLO lato server: usano le chiavi segrete
// di Stripe/PayPal (mai esposte al client) e l'Admin SDK, che scrive
// su Firestore ignorando le Security Rules — per questo sono l'UNICO
// punto autorizzato a confermare un incasso.
//
// Deploy: firebase deploy --only functions
// Config chiavi segrete (una tantum):
//   firebase functions:secrets:set STRIPE_SECRET_KEY
//   firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
//   firebase functions:secrets:set PAYPAL_CLIENT_SECRET
// ============================================================

const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const Stripe = require("stripe");

admin.initializeApp();
const db = admin.firestore();

const STRIPE_SECRET_KEY = defineSecret("STRIPE_SECRET_KEY");
const STRIPE_WEBHOOK_SECRET = defineSecret("STRIPE_WEBHOOK_SECRET");
const PAYPAL_CLIENT_ID = defineSecret("PAYPAL_CLIENT_ID");
const PAYPAL_CLIENT_SECRET = defineSecret("PAYPAL_CLIENT_SECRET");

// URL di base del frontend, per i redirect di successo/annullo di Stripe.
const URL_APP = "https://asd-marciana-marnina.netlify.app";

// ------------------------------------------------------------
// creaSessioneStripe — Callable Function
// Crea una sessione di Stripe Checkout per il pagamento di una quota
// e ritorna l'URL a cui reindirizzare il genitore.
// ------------------------------------------------------------
exports.creaSessioneStripe = onCall({ secrets: [STRIPE_SECRET_KEY] }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Devi effettuare l'accesso per pagare.");
  }

  const { atletaId, importo, descrizione } = request.data;
  if (!atletaId || !importo || importo <= 0) {
    throw new HttpsError("invalid-argument", "Dati pagamento non validi.");
  }

  const stripe = new Stripe(STRIPE_SECRET_KEY.value());

  const sessione = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(importo * 100), // Stripe lavora in centesimi
          product_data: { name: descrizione || "Quota associativa ASD Marciana Marnina" },
        },
        quantity: 1,
      },
    ],
    // Metadati riportati anche nel webhook: permettono di collegare
    // il pagamento all'atleta corretto senza fidarsi di dati dal client.
    metadata: { atletaId, uidGenitore: request.auth.uid },
    success_url: `${URL_APP}/area-famiglia?pagamento=ok`,
    cancel_url: `${URL_APP}/area-famiglia?pagamento=annullato`,
  });

  return { url: sessione.url };
});

// ------------------------------------------------------------
// webhookStripe — HTTPS Function
// Endpoint chiamato da Stripe quando un pagamento va a buon fine.
// Verifica la firma per essere certi che la chiamata arrivi davvero
// da Stripe, poi registra il movimento di cassa e aggiorna la quota.
// Da configurare in Stripe Dashboard > Developers > Webhooks.
// ------------------------------------------------------------
exports.webhookStripe = onRequest(
  { secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET] },
  async (req, res) => {
    const stripe = new Stripe(STRIPE_SECRET_KEY.value());
    let evento;

    try {
      evento = stripe.webhooks.constructEvent(
        req.rawBody,
        req.headers["stripe-signature"],
        STRIPE_WEBHOOK_SECRET.value()
      );
    } catch (err) {
      console.error("Firma webhook Stripe non valida:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (evento.type === "checkout.session.completed") {
      const sessione = evento.data.object;
      const { atletaId } = sessione.metadata;
      const importo = sessione.amount_total / 100;

      await db.collection("movimenti_cassa").add({
        tipo: "entrata",
        categoria: "quote",
        importo,
        metodoPagamento: "stripe",
        origine: "online",
        atletaCollegato: atletaId,
        idTransazioneEsterna: sessione.id,
        descrizione: "Pagamento quota via Stripe Checkout",
        data: admin.firestore.FieldValue.serverTimestamp(),
        inseritoDa: "sistema",
        creatoIl: admin.firestore.FieldValue.serverTimestamp(),
      });

      await db.doc(`atleti/${atletaId}`).update({
        "quoteAssociative.importoVersato": admin.firestore.FieldValue.increment(importo),
      });
    }

    res.status(200).send({ received: true });
  }
);

// ------------------------------------------------------------
// catturaOrdinePaypal — Callable Function
// Conferma lato server (chiamando le API PayPal con client secret)
// che un ordine approvato dall'utente sia stato REALMENTE catturato,
// prima di registrare l'incasso. Evita che un client possa dichiarare
// "pagato" un ordine mai davvero completato.
// ------------------------------------------------------------
exports.catturaOrdinePaypal = onCall(
  { secrets: [PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Devi effettuare l'accesso per pagare.");
    }

    const { ordinePaypalId, atletaId } = request.data;
    const basePaypal = "https://api-m.paypal.com"; // usare api-m.sandbox.paypal.com in test

    // 1) Ottiene un token OAuth con client id/secret (mai esposti al client).
    const tokenResp = await fetch(`${basePaypal}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${PAYPAL_CLIENT_ID.value()}:${PAYPAL_CLIENT_SECRET.value()}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    const { access_token } = await tokenResp.json();

    // 2) Cattura l'ordine: solo qui il pagamento diventa effettivo.
    const catturaResp = await fetch(`${basePaypal}/v2/checkout/orders/${ordinePaypalId}/capture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    });
    const risultato = await catturaResp.json();

    if (risultato.status !== "COMPLETED") {
      throw new HttpsError("aborted", "Il pagamento PayPal non è stato completato.");
    }

    const importo = Number(risultato.purchase_units[0].payments.captures[0].amount.value);

    await db.collection("movimenti_cassa").add({
      tipo: "entrata",
      categoria: "quote",
      importo,
      metodoPagamento: "paypal",
      origine: "online",
      atletaCollegato: atletaId,
      idTransazioneEsterna: ordinePaypalId,
      descrizione: "Pagamento quota via PayPal",
      data: admin.firestore.FieldValue.serverTimestamp(),
      inseritoDa: "sistema",
      creatoIl: admin.firestore.FieldValue.serverTimestamp(),
    });

    await db.doc(`atleti/${atletaId}`).update({
      "quoteAssociative.importoVersato": admin.firestore.FieldValue.increment(importo),
    });

    return { esito: "completato", importo };
  }
);
