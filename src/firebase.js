// ============================================================
// STEP 2 — Configurazione Firebase
// Inizializza Auth e Firestore per il Gestionale ASD Marciana Marnina
// ============================================================

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Le chiavi vanno inserite tramite variabili d'ambiente (.env) e MAI
// committate direttamente nel codice. Vedi il file .env.example incluso.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Dominio "fittizio" usato per trasformare lo username scelto dall'ASD
// (es. "asdmarcianamarnina") in un'email tecnica valida per Firebase Auth,
// che richiede sempre un formato email per il login classico.
// L'utente finale continuerà a digitare solo lo username, mai l'email.
export const DOMINIO_INTERNO = "asdmarcianamarnina.app";

export function usernameToEmail(username) {
  return `${username.trim().toLowerCase()}@${DOMINIO_INTERNO}`;
}

export default app;
