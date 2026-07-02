// ============================================================
// STEP 2 — AuthContext
// Gestisce lo stato di autenticazione globale e il RUOLO
// (admin | genitore) letto dalla collezione "utenti" su Firestore.
// ============================================================

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utenteAuth, setUtenteAuth] = useState(null); // oggetto Firebase Auth
  const [profilo, setProfilo] = useState(null);        // documento utenti/{uid}
  const [caricamento, setCaricamento] = useState(true);

  useEffect(() => {
    // Listener attivo per tutta la sessione: si aggiorna automaticamente
    // su login/logout senza bisogno di ricaricare la pagina.
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCaricamento(true);

      if (!firebaseUser) {
        setUtenteAuth(null);
        setProfilo(null);
        setCaricamento(false);
        return;
      }

      setUtenteAuth(firebaseUser);

      try {
        const refDoc = doc(db, "utenti", firebaseUser.uid);
        const snap = await getDoc(refDoc);

        if (snap.exists()) {
          setProfilo({ id: snap.id, ...snap.data() });
        } else {
          // Sicurezza: se manca il profilo Firestore, non attribuiamo
          // nessun ruolo di default (fail-safe, non fail-open).
          setProfilo(null);
        }
      } catch (errore) {
        console.error("Errore nel recupero del profilo utente:", errore);
        setProfilo(null);
      } finally {
        setCaricamento(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = () => signOut(auth);

  const value = {
    utenteAuth,
    profilo,
    ruolo: profilo?.ruolo ?? null,
    isAdmin: profilo?.ruolo === "admin",
    isGenitore: profilo?.ruolo === "genitore",
    caricamento,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve essere usato dentro un <AuthProvider>");
  }
  return ctx;
}
