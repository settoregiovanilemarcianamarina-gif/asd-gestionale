// ============================================================
// STEP 3 — Servizio Atleti
// Centralizza tutte le operazioni Firestore sulla collezione "atleti"
// così i componenti React restano puliti e senza logica di query.
// ============================================================

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";

const COLLEZIONE = "atleti";

// Giorni entro i quali un certificato "in scadenza" deve essere segnalato.
export const SOGLIA_GIORNI_AVVISO = 30;

// ------------------------------------------------------------
// Calcola lo stato del certificato medico a partire dalla data di scadenza.
// Ritorna "scaduto" | "in_scadenza" | "valido" | "assente".
// ------------------------------------------------------------
export function calcolaStatoCertificato(scadenza) {
  if (!scadenza) return "assente";

  const dataScadenza = scadenza instanceof Timestamp ? scadenza.toDate() : new Date(scadenza);
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);

  const giorniMancanti = Math.ceil((dataScadenza - oggi) / (1000 * 60 * 60 * 24));

  if (giorniMancanti < 0) return "scaduto";
  if (giorniMancanti <= SOGLIA_GIORNI_AVVISO) return "in_scadenza";
  return "valido";
}

// ------------------------------------------------------------
// Recupera tutti gli atleti, con stato certificato già calcolato.
// ------------------------------------------------------------
export async function getAtleti() {
  const q = query(collection(db, COLLEZIONE), orderBy("cognome", "asc"));
  const snap = await getDocs(q);

  return snap.docs.map((docSnap) => {
    const dati = docSnap.data();
    return {
      id: docSnap.id,
      ...dati,
      certificatoMedico: {
        ...dati.certificatoMedico,
        stato: calcolaStatoCertificato(dati.certificatoMedico?.scadenza),
      },
    };
  });
}

// ------------------------------------------------------------
// Recupera un singolo atleta per id.
// ------------------------------------------------------------
export async function getAtleta(atletaId) {
  const refDoc = doc(db, COLLEZIONE, atletaId);
  const snap = await getDoc(refDoc);
  if (!snap.exists()) return null;

  const dati = snap.data();
  return {
    id: snap.id,
    ...dati,
    certificatoMedico: {
      ...dati.certificatoMedico,
      stato: calcolaStatoCertificato(dati.certificatoMedico?.scadenza),
    },
  };
}

// ------------------------------------------------------------
// STEP 4 — Recupera solo gli atleti collegati a un genitore (uid),
// usato nell'Area Famiglia per mostrare i figli e lo stato quote.
// Rispetta in automatico le Security Rules (query coerente con
// isGenitoreDiAtleta definita in firestore.rules).
// ------------------------------------------------------------
export async function getAtletiDiGenitore(uidGenitore) {
  const q = query(collection(db, COLLEZIONE), where("genitoriUid", "array-contains", uidGenitore));
  const snap = await getDocs(q);

  return snap.docs.map((docSnap) => {
    const dati = docSnap.data();
    return {
      id: docSnap.id,
      ...dati,
      certificatoMedico: {
        ...dati.certificatoMedico,
        stato: calcolaStatoCertificato(dati.certificatoMedico?.scadenza),
      },
    };
  });
}

// ------------------------------------------------------------
// Crea un nuovo atleta.
// ------------------------------------------------------------
export async function creaAtleta(datiForm) {
  return addDoc(collection(db, COLLEZIONE), {
    ...datiForm,
    attivo: true,
    creatoIl: serverTimestamp(),
    aggiornatoIl: serverTimestamp(),
  });
}

// ------------------------------------------------------------
// Aggiorna un atleta esistente.
// ------------------------------------------------------------
export async function aggiornaAtleta(atletaId, datiForm) {
  const refDoc = doc(db, COLLEZIONE, atletaId);
  return updateDoc(refDoc, {
    ...datiForm,
    aggiornatoIl: serverTimestamp(),
  });
}

// ------------------------------------------------------------
// Disattiva un atleta (soft delete: preferibile alla cancellazione
// definitiva per mantenere lo storico quote/movimenti collegati).
// ------------------------------------------------------------
export async function disattivaAtleta(atletaId) {
  const refDoc = doc(db, COLLEZIONE, atletaId);
  return updateDoc(refDoc, { attivo: false, aggiornatoIl: serverTimestamp() });
}

// ------------------------------------------------------------
// Cancellazione definitiva (da usare solo per errori di inserimento,
// mai per la gestione ordinaria dei tesserati).
// ------------------------------------------------------------
export async function eliminaAtletaDefinitivamente(atletaId) {
  return deleteDoc(doc(db, COLLEZIONE, atletaId));
}

// ------------------------------------------------------------
// Filtra localmente gli atleti con certificato scaduto o in scadenza,
// ordinati per urgenza (scaduti prima, poi i più vicini alla scadenza).
// ------------------------------------------------------------
export function filtraScadenzeMediche(atleti) {
  return atleti
    .filter((a) => ["scaduto", "in_scadenza"].includes(a.certificatoMedico?.stato))
    .sort((a, b) => {
      const dataA = a.certificatoMedico?.scadenza?.toDate?.() ?? new Date(0);
      const dataB = b.certificatoMedico?.scadenza?.toDate?.() ?? new Date(0);
      return dataA - dataB;
    });
}
