// ============================================================
// STEP 2 — Componente <Logo />
// Riutilizzato nella Sidebar (STEP 3+) e nella pagina di Login.
// Nessuna immagine esterna richiesta: stemma vettoriale ispirato
// ai colori sociali, così è già pronto anche prima di caricare
// il logo ufficiale su config_societa.logoUrl.
// ============================================================

export default function Logo({ variant = "full", className = "" }) {
  // variant = "full" (icona + testo) | "icon" (solo stemma, per sidebar chiusa)
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        width="42"
        height="42"
        viewBox="0 0 42 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Scudo blu notte */}
        <path
          d="M21 2 L38 8 V20 C38 30 30.5 37.5 21 40 C11.5 37.5 4 30 4 20 V8 L21 2 Z"
          fill="#1B365D"
          stroke="#C5A059"
          strokeWidth="1.5"
        />
        {/* Accento rosso centrale */}
        <circle cx="21" cy="19" r="8" fill="#D3362D" />
        {/* Dettaglio oro */}
        <path
          d="M21 13 L23.5 18 L29 18.5 L25 22 L26 27.5 L21 24.7 L16 27.5 L17 22 L13 18.5 L18.5 18 Z"
          fill="#C5A059"
        />
      </svg>

      {variant === "full" && (
        <div className="leading-tight">
          <p className="text-[#1B365D] font-bold text-lg tracking-tight">
            ASD Marciana Marnina
          </p>
          <p className="text-[#C5A059] text-xs font-medium uppercase tracking-wider">
            Matricola FIGC 750094
          </p>
        </div>
      )}
    </div>
  );
}
