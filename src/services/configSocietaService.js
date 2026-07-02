// ============================================================
// STEP 4 — Servizio Config Società
// Lettura del documento singleton config_societa/main, usato per
// mostrare l'IBAN nelle istruzioni di pagamento tramite bonifico.
// ============================================================

import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export async function getConfigSocieta() {
  const snap = await getDoc(doc(db, "config_societa", "main"));
  return snap.exists() ? snap.data() : null;
}
