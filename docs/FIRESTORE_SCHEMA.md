# 🗂️ Schema Dati Firestore — Gestionale ASD Marciana Marnina

> STEP 1 — Architettura dei Dati e Sicurezza
> Matricola FIGC: `750094`

Questo documento descrive la struttura completa del database NoSQL (Firestore) che useremo per l'intera applicazione. Le collezioni sono progettate per essere scalabili e per supportare in modo nativo le Security Rules basate sui ruoli (Admin / Genitore).

---

## 1. Collezione: `utenti`

Contiene un documento per **ogni account autenticato** (Admin e Genitori). L'ID documento coincide con l'`uid` generato da Firebase Authentication — questo è fondamentale per far funzionare le Security Rules senza query aggiuntive.

```
utenti/{uid}
├── username: string          // es. "asdmarcianamarnina"
├── emailInterna: string      // email tecnica usata per Firebase Auth
├── ruolo: string             // "admin" | "genitore"
├── nome: string
├── cognome: string
├── telefono: string
├── atletiCollegati: array    // array di ID documento in "atleti" (solo per ruolo genitore)
├── attivo: boolean
├── creatoIl: timestamp
└── ultimoAccesso: timestamp
```

---

## 2. Collezione: `config_societa`

Documento singolo (Singleton) con i dati anagrafici della ASD, usato per intestazioni PDF, ricevute, header dell'app. Un solo documento con ID fisso `main`.

```
config_societa/main
├── ragioneSociale: string        // "ASD Marciana Marnina"
├── matricolaFIGC: string         // "750094"
├── codiceFiscale: string
├── partitaIva: string
├── indirizzo: { via, cap, citta, provincia }
├── contatti: { email, telefono, pec }
├── iban: string                  // per bonifici quote
├── logoUrl: string
├── coloriBrand: { primario: "#D3362D", secondario: "#1B365D", accento: "#C5A059" }
├── stagioneSportivaCorrente: string  // es. "2026/2027"
└── aggiornatoIl: timestamp
```

---

## 3. Collezione: `atleti`

Il cuore dell'anagrafica sportiva. **STEP 3** — schema definitivo con i 20 campi anagrafici richiesti, più i moduli di certificazione medica e privacy (obbligatori per legge, tenuti separati dai 20 campi "base").

### I 20 campi anagrafici

| # | Campo | Tipo | Note |
|---|---|---|---|
| 1 | `nome` | string | |
| 2 | `cognome` | string | |
| 3 | `dataNascita` | timestamp | |
| 4 | `luogoNascita` | string | |
| 5 | `sesso` | string | "M" \| "F" |
| 6 | `codiceFiscale` | string | validato in form |
| 7 | `cittadinanza` | string | |
| 8 | `indirizzo.via` | string | |
| 9 | `indirizzo.cap` | string | |
| 10 | `indirizzo.citta` | string | |
| 11 | `indirizzo.provincia` | string | |
| 12 | `telefonoReferente` | string | genitore o atleta se maggiorenne |
| 13 | `emailReferente` | string | |
| 14 | `nomeGenitoreReferente` | string | vuoto se atleta maggiorenne |
| 15 | `categoria` | string | es. "Under 15", "Prima Squadra" |
| 16 | `numeroTesseraFIGC` | string | |
| 17 | `numeroMaglia` | number | |
| 18 | `tagliaAbbigliamento` | string | "XS"…"XXL" |
| 19 | `dataIscrizioneASD` | timestamp | data primo tesseramento in società |
| 20 | `noteMedicheAllergie` | string | testo libero (allergie, intolleranze, altro) |

### Campi aggiuntivi obbligatori (non conteggiati tra i 20, ma richiesti per legge)

```
atleti/{atletaId}
├── ...(i 20 campi sopra)...
├── genitoriUid: array              // uid dei genitori collegati (per le Security Rules)
├── fotoProfiloUrl: string
├── certificatoMedico: {
│     tipo: string                  // "agonistico" | "non agonistico"
│     dataRilascio: timestamp
│     scadenza: timestamp
│     documentoUrl: string
│     stato: string                 // calcolato: "valido" | "in_scadenza" | "scaduto"
│   }
├── consensoPrivacy: {
│     accettato: boolean            // GDPR - trattamento dati minore
│     dataFirma: timestamp
│     firmatarioNome: string        // genitore/tutore che ha firmato
│   }
├── quoteAssociative: {
│     stagione: string
│     importoTotale: number
│     importoVersato: number
│     stato: string                 // "saldato" | "parziale" | "insoluto"
│   }
├── attivo: boolean
├── creatoIl: timestamp
└── aggiornatoIl: timestamp
```

> ⚕️ **Logica scadenze mediche** (modulo STEP 3): lo `stato` del certificato viene ricalcolato lato client ad ogni caricamento della lista atleti:
> - `scaduto` → `scadenza` già passata
> - `in_scadenza` → `scadenza` entro i prossimi 30 giorni
> - `valido` → oltre 30 giorni da oggi

---

## 4. Collezione: `movimenti_cassa`

Registro di tesoreria (entrate/uscite). **STEP 4** — schema definitivo con supporto ai pagamenti online (Stripe/PayPal) oltre a contanti e bonifico.

```
movimenti_cassa/{movimentoId}
├── tipo: string               // "entrata" | "uscita"
├── categoria: string          // "quote", "sponsor", "materiale", "affitto_campo", "rimborsi", "altro"
├── importo: number
├── metodoPagamento: string    // "contanti" | "bonifico" | "stripe" | "paypal"
├── origine: string            // "manuale" (inserito da admin) | "online" (via gateway)
├── atletaCollegato: string    // riferimento opzionale ad atleti/{atletaId}, per le quote
├── idTransazioneEsterna: string  // id sessione Stripe / ordine PayPal, per riconciliazione
├── descrizione: string
├── data: timestamp
├── inseritoDa: string         // uid admin, oppure "sistema" per i pagamenti online via webhook
├── ricevutaUrl: string
└── creatoIl: timestamp
```

> 💳 **Sicurezza pagamenti**: le scritture generate da Stripe/PayPal avvengono **esclusivamente** lato server (Cloud Function con Admin SDK, dopo verifica della firma del webhook), mai direttamente dal client. Questo evita che un pagamento possa essere "finto" modificando il codice del browser. Il client si limita ad avviare la sessione di pagamento e a mostrare l'esito.

---

## 5. Collezione: `magazzino`

Gestione inventario materiale sportivo/shop tifosi — verrà usato nello STEP 5.

```
magazzino/{articoloId}
├── nome: string
├── categoria: string          // "abbigliamento", "materiale_tecnico", "gadget"
├── taglieDisponibili: map     // { "S": 4, "M": 10, "L": 6 }
├── prezzoAcquisto: number
├── prezzoVendita: number
├── quantitaMinima: number     // soglia per alert riordino
├── fornitore: string
├── immagineUrl: string
└── aggiornatoIl: timestamp
```

---

## 6. Collezione: `ordini`

Ordini effettuati dai genitori/tifosi sullo shop online.

```
ordini/{ordineId}
├── utenteUid: string
├── articoli: array            // [{ articoloId, nome, taglia, quantita, prezzoUnitario }]
├── totale: number
├── stato: string              // "in_attesa" | "pagato" | "consegnato" | "annullato"
├── metodoPagamento: string
├── dataOrdine: timestamp
└── dataConsegna: timestamp
```

> 📦 **Gestione scorte (STEP 5)**: la creazione di un ordine da parte del genitore NON tocca il magazzino (i genitori non hanno permessi di scrittura su `magazzino`, per regola di sicurezza). Il decremento delle quantità per taglia avviene solo quando l'admin segna l'ordine come `consegnato`, evitando di bloccare stock su ordini poi annullati o mai ritirati.

---

## 🔐 Logica di sicurezza sintetizzata

| Ruolo | atleti | movimenti_cassa | magazzino | ordini | utenti | config_societa |
|---|---|---|---|---|---|---|
| **admin** | R/W tutti | R/W tutti | R/W tutti | R/W tutti | R/W tutti | R/W |
| **genitore** | R solo se `genitoriUid` contiene il suo uid | ❌ nessun accesso | R (solo lettura shop) | R/W solo i propri ordini | R/W solo il proprio documento | R (sola lettura) |

Questa mappatura è implementata nel file `firestore.rules` (STEP 1, sezione seguente).
