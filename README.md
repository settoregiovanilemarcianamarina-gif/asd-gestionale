# ⚽ Gestionale ASD Marciana Marnina — STEP 1 & 2

Matricola FIGC: `750094`

## Cosa contiene questa consegna

```
asd-gestionale/
├── docs/
│   └── FIRESTORE_SCHEMA.md      ← STEP 1: schema completo collezioni
├── firestore.rules              ← STEP 1: security rules ruoli admin/genitore
├── .env.example                 ← STEP 2: template variabili Firebase
├── package.json                 ← STEP 2: dipendenze progetto
├── tailwind.config.js           ← STEP 2: colori sociali (rosso/blu-notte/oro)
└── src/
    ├── firebase.js              ← STEP 2: inizializzazione Auth + Firestore
    ├── App.jsx                  ← STEP 2: routing + rotte protette per ruolo
    ├── context/AuthContext.jsx  ← STEP 2: stato globale utente + ruolo
    ├── components/Logo.jsx      ← Logo riutilizzabile (sidebar + login)
    └── pages/Login.jsx          ← STEP 2: pagina di login funzionante
```

## Setup rapido

1. **Crea il progetto Vite** (se parti da zero):
   ```bash
   npm create vite@latest asd-gestionale -- --template react
   cd asd-gestionale
   npm install firebase lucide-react react-router-dom
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p
   ```
   Poi copia i file di questa consegna nelle rispettive cartelle (sovrascrivendo `App.jsx` e `tailwind.config.js`).

2. **Configura Firebase**:
   - Crea un progetto su [console.firebase.google.com](https://console.firebase.google.com)
   - Attiva **Authentication → Email/Password**
   - Attiva **Firestore Database** (in modalità produzione)
   - Copia le chiavi in un file `.env` (basato su `.env.example`)
   - Pubblica le regole: `firebase deploy --only firestore:rules`

3. **Crea l'account admin di test** (una tantum, vedi nota in fondo a `Login.jsx`):
   - Email: `asdmarcianamarnina@asdmarcianamarnina.app`
   - Password: `anagrafica`
   - Crea manualmente il documento `utenti/{uid}` con `ruolo: "admin"`

4. **Avvia il progetto**:
   ```bash
   npm run dev
   ```

## STEP 3 — Anagrafica e Scadenze Mediche

- `src/components/FormAtleta.jsx` — form con i 20 campi anagrafici
- `src/pages/admin/Anagrafica.jsx` — elenco e ricerca tesserati
- `src/pages/admin/SchedaAtleta.jsx` — creazione/modifica scheda
- `src/pages/admin/ScadenzeMediche.jsx` — dashboard certificati scaduti/in scadenza
- `src/services/atletiService.js` — CRUD Firestore + calcolo stato certificato

## STEP 4 — Tesoreria (Bilancini) e Pagamenti

- `src/pages/admin/Tesoreria.jsx` — saldo cassa, grafici a torta/barre, registro movimenti
- `src/services/cassaService.js` — CRUD movimenti + calcolo bilancino e andamento mensile
- `src/services/pagamentiService.js` — registrazione versamenti manuali e avvio pagamenti online
- `src/pages/genitore/AreaFamiglia.jsx` — il genitore vede i figli e lo stato quote
- `src/pages/genitore/PagamentoQuota.jsx` — pagamento con carta (Stripe), PayPal o bonifico (IBAN)
- `functions/index.js` — **Cloud Functions obbligatorie** per i pagamenti online

### ⚠️ Setup pagamenti online (passaggio server, non opzionale)

Stripe e PayPal richiedono chiavi segrete che **non possono mai** stare nel codice del browser. Vanno quindi deployate le Cloud Functions incluse in `functions/`:

```bash
cd functions
npm install
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
firebase functions:secrets:set PAYPAL_CLIENT_ID
firebase functions:secrets:set PAYPAL_CLIENT_SECRET
firebase deploy --only functions
```

Poi, in Stripe Dashboard → Developers → Webhooks, aggiungi un endpoint verso l'URL della function `webhookStripe` deployata, ascoltando l'evento `checkout.session.completed`.

Senza questo passaggio, il bottone "Paga con carta"/PayPal nell'Area Famiglia non funzionerà (fallirà la chiamata alla Cloud Function) — è una scelta intenzionale per non permettere mai a un pagamento di essere confermato solo dal browser.

## STEP 5 — Magazzino, Shop Tifosi e Manuale d'Uso

- `src/pages/admin/Magazzino.jsx` — catalogo articoli, alert scorte minime, CRUD
- `src/pages/admin/Ordini.jsx` — gestione stato ordini (in attesa → pagato → consegnato)
- `src/services/magazzinoService.js` — CRUD articoli + calcolo scorte
- `src/services/ordiniService.js` — creazione ordini + scarico automatico magazzino alla consegna
- `src/pages/genitore/Shop.jsx` — catalogo, carrello, checkout
- `src/pages/genitore/OrdiniStorico.jsx` — "I miei ordini" per il genitore
- `netlify.toml` — configurazione di deploy (redirect SPA)
- **`docs/MANUALE_USO.md`** — manuale d'uso completo per admin e genitori

## 🎉 Progetto completo (STEP 1–5)

Il gestionale copre ora tutte le funzioni richieste: anagrafica atleti con scadenze mediche, tesoreria con bilancini e pagamenti online (Stripe/PayPal/bonifico), magazzino e shop tifosi. Per l'uso quotidiano, consulta `docs/MANUALE_USO.md`; per lo sviluppo/deploy tecnico, questo README.

### Deploy su Netlify

1. Collega la repository Git a Netlify (o trascina la cartella `dist` dopo `npm run build`).
2. Netlify userà automaticamente `netlify.toml` per build command e redirect SPA.
3. Imposta le variabili d'ambiente (`VITE_FIREBASE_*`, `VITE_PAYPAL_CLIENT_ID`) in Netlify → Site settings → Environment variables.
4. Ricorda di deployare separatamente le Cloud Functions (`firebase deploy --only functions`) — Netlify ospita solo il frontend.

---
*Deploy previsto su Netlify — la configurazione `netlify.toml` verrà aggiunta nello STEP 5 insieme al README finale.*
