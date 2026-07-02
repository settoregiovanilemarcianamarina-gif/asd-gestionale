// ============================================================
// STEP 5 — Servizio Ordini
// Creazione ordini da parte dei genitori/tifosi, lettura elenco per
// l'admin (tutti) o per il singolo utente (solo i propri, coerente
// con le Security Rules) e cambio di stato da parte dell'admin.
// ============================================================

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { scaricaMagazzinoPerOrdine } from "./magazzinoService";

const COLLEZIONE = "ordini";

// ------------------------------------------------------------
// Crea un nuovo ordine a partire dal carrello. `utenteUid` deve
// coincidere con l'utente autenticato (obbligo imposto anche dalle
// Security Rules, qui replicato lato client per un errore più chiaro).
// ------------------------------------------------------------
export async function creaOrdine({ utenteUid, articoli, totale, metodoPagamento }) {
  return addDoc(collection(db, COLLEZIONE), {
    utenteUid,
    articoli,
    totale,
    metodoPagamento,
    stato: "in_attesa",
    dataOrdine: serverTimestamp(),
    dataConsegna: null,
  });
}

// ------------------------------------------------------------
// Recupera TUTTI gli ordini (solo admin, per la gestione evasione shop).
// ------------------------------------------------------------
export async function getTuttiGliOrdini() {
  const q = query(collection(db, COLLEZIONE), orderBy("dataOrdine", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

// ------------------------------------------------------------
// Recupera solo gli ordini dell'utente loggato (per "I miei ordini"
// nell'Area Famiglia).
// ------------------------------------------------------------
export async function getOrdiniUtente(uid) {
  const q = query(collection(db, COLLEZIONE), where("utenteUid", "==", uid), orderBy("dataOrdine", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

// ------------------------------------------------------------
// Cambia lo stato di un ordine. Quando lo stato diventa "consegnato",
// scarica automaticamente le quantità corrispondenti dal magazzino:
// il decremento avviene solo alla consegna reale, non all'ordine,
// per evitare di bloccare stock su ordini poi annullati o mai ritirati.
// ------------------------------------------------------------
export async function cambiaStatoOrdine(ordine, nuovoStato) {
  const refOrdine = doc(db, COLLEZIONE, ordine.id);

  const aggiornamento = { stato: nuovoStato };
  if (nuovoStato === "consegnato") {
    aggiornamento.dataConsegna = serverTimestamp();
  }

  await updateDoc(refOrdine, aggiornamento);

  if (nuovoStato === "consegnato") {
    await scaricaMagazzinoPerOrdine(ordine.articoli);
  }
}
