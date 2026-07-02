// ============================================================
// STEP 4 — Servizio Cassa
// CRUD sui movimenti di tesoreria + funzioni di aggregazione per
// generare i "bilancini" (saldo, totali per categoria, andamento mensile).
// ============================================================

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";

const COLLEZIONE = "movimenti_cassa";

// ------------------------------------------------------------
// Recupera i movimenti di cassa, opzionalmente filtrati per intervallo date.
// ------------------------------------------------------------
export async function getMovimenti({ dataInizio, dataFine } = {}) {
  const vincoli = [orderBy("data", "desc")];

  if (dataInizio) vincoli.unshift(where("data", ">=", Timestamp.fromDate(new Date(dataInizio))));
  if (dataFine) vincoli.unshift(where("data", "<=", Timestamp.fromDate(new Date(dataFine))));

  const q = query(collection(db, COLLEZIONE), ...vincoli);
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

// ------------------------------------------------------------
// Crea un movimento manuale (contanti/bonifico) inserito dall'admin.
// ------------------------------------------------------------
export async function creaMovimentoManuale(datiForm, uidAdmin) {
  return addDoc(collection(db, COLLEZIONE), {
    ...datiForm,
    importo: Number(datiForm.importo),
    origine: "manuale",
    inseritoDa: uidAdmin,
    data: datiForm.data ? Timestamp.fromDate(new Date(datiForm.data)) : serverTimestamp(),
    creatoIl: serverTimestamp(),
  });
}

// ------------------------------------------------------------
// Aggiorna un movimento esistente (solo correzioni manuali).
// ------------------------------------------------------------
export async function aggiornaMovimento(movimentoId, datiForm) {
  const refDoc = doc(db, COLLEZIONE, movimentoId);
  return updateDoc(refDoc, {
    ...datiForm,
    importo: Number(datiForm.importo),
    data: datiForm.data ? Timestamp.fromDate(new Date(datiForm.data)) : undefined,
  });
}

// ------------------------------------------------------------
// Elimina un movimento (solo per correzione errori di inserimento manuale;
// i movimenti "online" non andrebbero mai cancellati per tracciabilità fiscale).
// ------------------------------------------------------------
export async function eliminaMovimento(movimentoId) {
  return deleteDoc(doc(db, COLLEZIONE, movimentoId));
}

// ------------------------------------------------------------
// Calcola il "bilancino": saldo di cassa, totale entrate/uscite e
// suddivisione per categoria, a partire da una lista di movimenti.
// Pensata per essere pura (nessuna chiamata di rete), così può essere
// riusata sia sull'intero storico sia su un sottoinsieme filtrato.
// ------------------------------------------------------------
export function calcolaBilancino(movimenti) {
  const risultato = {
    totaleEntrate: 0,
    totaleUscite: 0,
    saldo: 0,
    perCategoria: {}, // { categoria: { entrate, uscite } }
  };

  for (const mov of movimenti) {
    const importo = Number(mov.importo) || 0;

    if (!risultato.perCategoria[mov.categoria]) {
      risultato.perCategoria[mov.categoria] = { entrate: 0, uscite: 0 };
    }

    if (mov.tipo === "entrata") {
      risultato.totaleEntrate += importo;
      risultato.perCategoria[mov.categoria].entrate += importo;
    } else {
      risultato.totaleUscite += importo;
      risultato.perCategoria[mov.categoria].uscite += importo;
    }
  }

  risultato.saldo = risultato.totaleEntrate - risultato.totaleUscite;
  return risultato;
}

// ------------------------------------------------------------
// Raggruppa i movimenti per mese (per il grafico andamento cassa).
// Ritorna un array ordinato cronologicamente: [{ mese, entrate, uscite, saldo }]
// ------------------------------------------------------------
export function raggruppaPerMese(movimenti) {
  const mappa = {};

  for (const mov of movimenti) {
    const data = mov.data?.toDate ? mov.data.toDate() : new Date(mov.data);
    const chiave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;

    if (!mappa[chiave]) mappa[chiave] = { mese: chiave, entrate: 0, uscite: 0 };

    const importo = Number(mov.importo) || 0;
    if (mov.tipo === "entrata") mappa[chiave].entrate += importo;
    else mappa[chiave].uscite += importo;
  }

  return Object.values(mappa)
    .sort((a, b) => a.mese.localeCompare(b.mese))
    .map((r) => ({ ...r, saldo: r.entrate - r.uscite }));
}
