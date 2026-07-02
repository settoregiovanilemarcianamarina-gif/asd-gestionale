// ============================================================
// STEP 3 — Costanti condivise per i form dell'anagrafica
// ============================================================

export const CATEGORIE_SPORTIVE = [
  "Piccoli Amici",
  "Primi Calci",
  "Pulcini",
  "Esordienti",
  "Giovanissimi",
  "Allievi",
  "Juniores",
  "Prima Squadra",
];

export const TAGLIE_ABBIGLIAMENTO = ["4XS", "3XS", "XXS", "XS", "S", "M", "L", "XL", "XXL"];

export const TIPI_CERTIFICATO_MEDICO = ["agonistico", "non agonistico"];

export const STATO_CERTIFICATO_LABEL = {
  valido: { testo: "Valido", colore: "bg-green-100 text-green-700 border-green-300" },
  in_scadenza: { testo: "In scadenza", colore: "bg-oro/20 text-[#8a6a2f] border-oro" },
  scaduto: { testo: "Scaduto", colore: "bg-red-100 text-[#D3362D] border-[#D3362D]/40" },
  assente: { testo: "Non caricato", colore: "bg-gray-100 text-gray-500 border-gray-300" },
};

// ============================================================
// STEP 4 — Costanti Tesoreria e Pagamenti
// ============================================================

export const CATEGORIE_ENTRATA = ["quote", "sponsor", "contributi_figc", "eventi", "altro_entrata"];
export const CATEGORIE_USCITA = ["materiale", "affitto_campo", "arbitri", "assicurazioni", "rimborsi", "utenze", "altro_uscita"];

export const LABEL_CATEGORIA = {
  quote: "Quote associative",
  sponsor: "Sponsorizzazioni",
  contributi_figc: "Contributi FIGC",
  eventi: "Eventi e manifestazioni",
  altro_entrata: "Altra entrata",
  materiale: "Materiale sportivo",
  affitto_campo: "Affitto campo",
  arbitri: "Arbitri e ufficiali di gara",
  assicurazioni: "Assicurazioni",
  rimborsi: "Rimborsi",
  utenze: "Utenze",
  altro_uscita: "Altra uscita",
};

export const METODI_PAGAMENTO = [
  { valore: "contanti", label: "Contanti" },
  { valore: "bonifico", label: "Bonifico bancario" },
  { valore: "stripe", label: "Carta di credito (Stripe)" },
  { valore: "paypal", label: "PayPal" },
];

// Palette coerente con i colori sociali, usata nel grafico a torta del bilancino.
export const PALETTE_GRAFICO = ["#1B365D", "#D3362D", "#C5A059", "#274B7D", "#8a6a2f", "#7a1f19", "#4a6da8", "#e2c98a"];

// ============================================================
// STEP 5 — Costanti Magazzino e Shop Tifosi
// ============================================================

export const CATEGORIE_MAGAZZINO = ["abbigliamento", "materiale_tecnico", "gadget"];

export const LABEL_CATEGORIA_MAGAZZINO = {
  abbigliamento: "Abbigliamento",
  materiale_tecnico: "Materiale tecnico",
  gadget: "Gadget tifosi",
};

// Taglie disponibili per gli articoli dello shop (abbigliamento + "Taglia unica"
// per gadget/materiale tecnico senza taglia).
export const TAGLIE_SHOP = [...TAGLIE_ABBIGLIAMENTO, "UNICA"];

export const STATI_ORDINE = ["in_attesa", "pagato", "consegnato", "annullato"];

export const LABEL_STATO_ORDINE = {
  in_attesa: { testo: "In attesa di pagamento", colore: "bg-oro/20 text-[#8a6a2f] border-oro" },
  pagato: { testo: "Pagato — da ritirare", colore: "bg-blu-notte/10 text-blu-notte border-blu-notte/30" },
  consegnato: { testo: "Consegnato", colore: "bg-green-100 text-green-700 border-green-300" },
  annullato: { testo: "Annullato", colore: "bg-gray-100 text-gray-500 border-gray-300" },
};

export const METODI_PAGAMENTO_SHOP = [
  { valore: "contanti", label: "Contanti al ritiro" },
  { valore: "bonifico", label: "Bonifico bancario" },
];
