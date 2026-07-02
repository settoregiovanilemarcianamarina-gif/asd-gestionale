# 📘 Manuale d'Uso — Gestionale ASD Marciana Marnina

Matricola FIGC: `750094`

Questo manuale spiega come usare il gestionale, sia per la segreteria/admin sia per i genitori. Non richiede conoscenze tecniche: per l'installazione e il deploy vedi invece il `README.md` nella root del progetto.

---

## 1. Accesso al sistema

Il gestionale ha due tipi di accesso:

| Ruolo | Chi lo usa | Cosa vede |
|---|---|---|
| **Admin** | Segreteria/dirigenza | Tutto: atleti, tesoreria, magazzino, ordini |
| **Genitore** | Famiglie dei tesserati | Solo i propri figli, le proprie quote, i propri ordini |

Il login si effettua con **username e password** (non serve l'email) dalla pagina iniziale. Le credenziali di test dell'admin sono:

- Username: `asdmarcianamarnina`
- Password: `anagrafica`

Ogni nuovo genitore va creato dalla segreteria (vedi §2.4).

---

## 2. Guida per l'Admin (Segreteria)

### 2.1 Anagrafica Atleti

Dal menu laterale, **Anagrafica Atleti** mostra l'elenco di tutti i tesserati, con ricerca per nome, cognome, categoria o numero tessera.

- **Nuovo atleta**: pulsante in alto a destra, apre la scheda con i 20 campi anagrafici (dati anagrafici, residenza, referente, dati sportivi), più certificato medico e consenso privacy.
- **Apri scheda**: clicca sul nome dell'atleta per modificarne i dati.
- I campi obbligatori (contrassegnati con *) sono il minimo indispensabile per non rallentare l'inserimento a bordo campo; il resto si completa in un secondo momento.

### 2.2 Scadenze Mediche

Questa pagina va controllata **regolarmente** (idealmente ogni mattina): mostra solo gli atleti con certificato medico **scaduto** o **in scadenza entro 30 giorni**, in ordine di urgenza. Da qui puoi cliccare "Aggiorna" per andare direttamente alla scheda dell'atleta e caricare il nuovo certificato.

### 2.3 Tesoreria

La pagina **Tesoreria** mostra:
- il **saldo di cassa** attuale (entrate meno uscite);
- un grafico a torta con la ripartizione per categoria;
- un grafico a barre con l'andamento mensile;
- il registro completo dei movimenti.

Due pulsanti per inserire nuovi movimenti:
- **Nuovo movimento**: per registrare entrate diverse dalle quote (sponsor, contributi FIGC...) o qualsiasi uscita (materiale, affitto campo, arbitri...).
- **Versamento quota**: per registrare un pagamento quota ricevuto **di persona** in contanti o tramite bonifico. Aggiorna automaticamente il saldo versato dell'atleta selezionato.

> I pagamenti con carta (Stripe) o PayPal effettuati dai genitori online **non richiedono nessuna azione manuale**: compaiono da soli nel registro movimenti non appena confermati dal gateway di pagamento.

### 2.4 Creare un account genitore

Per ora la creazione di nuovi account genitore è un'operazione manuale (una versione futura potrà automatizzarla):

1. Vai su Firebase Console → Authentication → Add user, con email nel formato `nomeutente@asdmarcianamarnina.app` e una password provvisoria.
2. Crea il documento corrispondente in Firestore, collezione `utenti`, con id uguale allo uid generato:
   ```
   username: "nomeutente"
   ruolo: "genitore"
   nome, cognome, telefono
   attivo: true
   ```
3. Nella scheda dell'atleta collegato, aggiungi lo uid del genitore all'array `genitoriUid`.
4. Comunica al genitore username e password provvisoria.

### 2.5 Magazzino & Shop

La pagina **Magazzino & Shop** è il catalogo dei prodotti in vendita (abbigliamento, materiale tecnico, gadget). Per ogni articolo puoi impostare:
- prezzo di acquisto e di vendita;
- quantità disponibile **per taglia**;
- una **scorta minima**: se la quantità totale scende sotto questa soglia, l'articolo viene segnalato in un avviso giallo in cima alla pagina.

### 2.6 Ordini Shop

Qui trovi tutti gli ordini effettuati dai genitori sullo Shop Tifosi. Il flusso consigliato è:

`in attesa di pagamento` → `pagato` (quando ricevi il pagamento) → `consegnato` (quando l'articolo viene ritirato).

⚠️ **Importante**: le quantità vengono scaricate dal magazzino solo quando segni l'ordine come **consegnato** — così un ordine annullato o mai ritirato non "blocca" inutilmente lo stock.

---

## 3. Guida per i Genitori (Area Famiglia)

### 3.1 Primo accesso

Accedi con username e password forniti dalla segreteria. Se hai più figli tesserati, li vedrai tutti nella schermata principale.

### 3.2 Stato quota e certificato medico

Per ogni figlio vedi:
- lo stato del **certificato medico** (valido / in scadenza / scaduto);
- l'importo **già versato** e il **residuo** della quota associativa.

Se c'è un residuo da pagare, comparirà un pulsante rosso **"Paga € ..."**.

### 3.3 Pagare la quota online

Cliccando su "Paga", puoi scegliere tra tre metodi:

- **Carta**: reindirizza a una pagina sicura di Stripe. Il pagamento viene confermato automaticamente, non serve avvisare la segreteria.
- **PayPal**: paga direttamente con il tuo account PayPal.
- **Bonifico**: ti mostra IBAN e causale consigliata; il versamento verrà registrato dalla segreteria non appena ricevuto (di solito entro qualche giorno).

### 3.4 Shop Tifosi

Dal menu in alto puoi accedere allo **Shop Tifosi**: sfoglia gli articoli, scegli la taglia e aggiungi al carrello. Al checkout scegli se pagare in contanti al ritiro o tramite bonifico, poi invia l'ordine.

In **"I miei ordini"** puoi seguire lo stato di ogni acquisto: in attesa, pagato, consegnato.

---

## 4. Domande frequenti

**Ho dimenticato la password, cosa faccio?**
Contatta la segreteria: solo l'admin può reimpostarla da Firebase Console (non è ancora attiva una funzione di recupero automatico).

**Perché non vedo il pagamento appena fatto con carta/PayPal aggiornato all'istante nella pagina Tesoreria (admin)?**
La conferma passa da un controllo di sicurezza lato server (pochi secondi); se non compare entro un minuto, aggiorna la pagina.

**Un genitore può vedere i dati di un altro tesserato?**
No. Le regole di sicurezza del database garantiscono che ogni genitore veda solo i propri figli, in conformità al GDPR.

---

*Manuale valido per la versione del gestionale sviluppata negli STEP 1–5. Per dettagli tecnici (installazione, deploy, Cloud Functions) consulta il `README.md`.*
