// ============================================================
// STEP 5 — Servizio Magazzino
// CRUD sugli articoli dello shop tifosi + gestione scorte per taglia.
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
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";

const COLLEZIONE = "magazzino";

// ------------------------------------------------------------
// Somma le quantità di tutte le taglie di un articolo: usata per capire
// a colpo d'occhio se un articolo è "in esaurimento" nel suo complesso.
// ------------------------------------------------------------
export function quantitaTotale(articolo) {
  return Object.values(articolo.taglieDisponibili || {}).reduce((tot, q) => tot + (Number(q) || 0), 0);
}

// ------------------------------------------------------------
// Recupera tutti gli articoli del magazzino, ordinati per nome.
// ------------------------------------------------------------
export async function getArticoli() {
  const q = query(collection(db, COLLEZIONE), orderBy("nome", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

// ------------------------------------------------------------
// Recupera un singolo articolo per id.
// ------------------------------------------------------------
export async function getArticolo(articoloId) {
  const snap = await getDoc(doc(db, COLLEZIONE, articoloId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ------------------------------------------------------------
// Crea un nuovo articolo.
// ------------------------------------------------------------
export async function creaArticolo(datiForm) {
  return addDoc(collection(db, COLLEZIONE), {
    ...datiForm,
    aggiornatoIl: serverTimestamp(),
  });
}

// ------------------------------------------------------------
// Aggiorna un articolo esistente.
// ------------------------------------------------------------
export async function aggiornaArticolo(articoloId, datiForm) {
  return updateDoc(doc(db, COLLEZIONE, articoloId), {
    ...datiForm,
    aggiornatoIl: serverTimestamp(),
  });
}

// ------------------------------------------------------------
// Elimina definitivamente un articolo dal catalogo.
// ------------------------------------------------------------
export async function eliminaArticolo(articoloId) {
  return deleteDoc(doc(db, COLLEZIONE, articoloId));
}

// ------------------------------------------------------------
// Scarica dal magazzino le quantità vendute in un ordine (una riga per
// taglia). Va chiamata dall'ADMIN al momento dell'evasione dell'ordine
// (le regole di sicurezza vietano ai genitori la scrittura su "magazzino").
// ------------------------------------------------------------
export async function scaricaMagazzinoPerOrdine(articoliOrdine) {
  const operazioni = articoliOrdine.map((riga) => {
    const refArticolo = doc(db, COLLEZIONE, riga.articoloId);
    return updateDoc(refArticolo, {
      [`taglieDisponibili.${riga.taglia}`]: increment(-riga.quantita),
      aggiornatoIl: serverTimestamp(),
    });
  });
  return Promise.all(operazioni);
}

// ------------------------------------------------------------
// Filtra gli articoli sotto la scorta minima impostata (quantitaMinima),
// per l'alert di riordino nella pagina Magazzino.
// ------------------------------------------------------------
export function filtraSottoScorta(articoli) {
  return articoli.filter((a) => quantitaTotale(a) <= (Number(a.quantitaMinima) || 0));
}
