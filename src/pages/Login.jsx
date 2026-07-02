// ============================================================
// STEP 2 — Pagina di Login
// Accetta username + password, autentica su Firebase Auth e
// reindirizza in base al ruolo letto da Firestore ("admin" -> dashboard
// gestionale, "genitore" -> area riservata famiglia).
//
// Credenziali di test admin: asdmarcianamarnina / anagrafica
// (l'account va creato una sola volta in Firebase Console con l'email
// tecnica generata da usernameToEmail(), vedi nota in fondo al file)
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { LogIn, Lock, User, Loader2, AlertCircle } from "lucide-react";
import { auth, db, usernameToEmail } from "../firebase";
import Logo from "../components/Logo";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const navigate = useNavigate();

  async function gestisciLogin(e) {
    e.preventDefault();
    setErrore("");

    if (!username.trim() || !password.trim()) {
      setErrore("Inserisci username e password.");
      return;
    }

    setInCorso(true);

    try {
      const email = usernameToEmail(username);
      const credenziali = await signInWithEmailAndPassword(auth, email, password);
      const uid = credenziali.user.uid;

      // Recupera il ruolo dal profilo Firestore per decidere il redirect.
      const snap = await getDoc(doc(db, "utenti", uid));

      if (!snap.exists()) {
        setErrore("Profilo utente non trovato. Contatta la segreteria.");
        setInCorso(false);
        return;
      }

      const { ruolo } = snap.data();

      if (ruolo === "admin") {
        navigate("/admin/dashboard");
      } else if (ruolo === "genitore") {
        navigate("/area-famiglia");
      } else {
        setErrore("Ruolo utente non riconosciuto. Contatta la segreteria.");
      }
    } catch (err) {
      console.error("Errore di login:", err.code);
      // Messaggi in italiano, senza esporre dettagli tecnici sensibili.
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setErrore("Username o password non corretti.");
      } else if (err.code === "auth/too-many-requests") {
        setErrore("Troppi tentativi. Riprova tra qualche minuto.");
      } else {
        setErrore("Si è verificato un errore durante l'accesso. Riprova.");
      }
    } finally {
      setInCorso(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#1B365D] px-4">
      <div className="w-full max-w-md">
        {/* Card di login */}
        <div className="bg-white rounded-2xl shadow-2xl border-t-4 border-[#C5A059] overflow-hidden">
          <div className="px-8 pt-8 pb-6 flex flex-col items-center">
            <Logo variant="full" className="mb-2" />
          </div>

          <form onSubmit={gestisciLogin} className="px-8 pb-8 space-y-4">
            <h1 className="text-center text-[#1B365D] font-semibold text-lg mb-2">
              Accedi al Gestionale
            </h1>

            {/* Campo Username */}
            <div>
              <label className="block text-sm font-medium text-[#1B365D] mb-1">
                Username
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C5A059]"
                />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="es. asdmarcianamarnina"
                  autoComplete="username"
                  disabled={inCorso}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-[#1B365D] focus:border-transparent
                             disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Campo Password */}
            <div>
              <label className="block text-sm font-medium text-[#1B365D] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C5A059]"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={inCorso}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-[#1B365D] focus:border-transparent
                             disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Messaggio di errore */}
            {errore && (
              <div className="flex items-start gap-2 bg-red-50 border border-[#D3362D]/30 text-[#D3362D] text-sm rounded-lg px-3 py-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{errore}</span>
              </div>
            )}

            {/* Bottone di invio */}
            <button
              type="submit"
              disabled={inCorso}
              className="w-full flex items-center justify-center gap-2 bg-[#D3362D] hover:bg-[#b52c24]
                         text-white font-semibold py-2.5 rounded-lg transition-colors
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {inCorso ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Accesso in corso...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Accedi
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-white/70 text-xs mt-6">
          ASD Marciana Marnina · Matricola FIGC 750094
        </p>
      </div>
    </div>
  );
}

/*
  NOTA OPERATIVA — Creazione account admin di test
  --------------------------------------------------
  Firebase Authentication richiede un'email, non uno username.
  Per l'account admin di test vanno eseguiti questi passaggi UNA TANTUM
  in Firebase Console (Authentication > Users > Add user):

    Email:    asdmarcianamarnina@asdmarcianamarnina.app
    Password: anagrafica

  Poi va creato manualmente (o tramite script una tantum) il documento
  Firestore corrispondente:

    utenti/{uid-generato-da-firebase}
      username: "asdmarcianamarnina"
      ruolo: "admin"
      attivo: true

  Nello STEP 3 forniremo uno script di seed per automatizzare questo passaggio.
*/
