// ============================================================
// STEP 3 — FormAtleta
// Form unico usato sia per la creazione che per la modifica di un
// atleta. Contiene i 20 campi anagrafici richiesti, organizzati in
// sezioni logiche, più certificato medico e consenso privacy (GDPR).
// ============================================================

import { useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { CATEGORIE_SPORTIVE, TAGLIE_ABBIGLIAMENTO, TIPI_CERTIFICATO_MEDICO } from "../config/costanti";

const VALORI_INIZIALI = {
  // --- Sezione anagrafica (campi 1-7) ---
  nome: "",
  cognome: "",
  dataNascita: "",
  luogoNascita: "",
  sesso: "M",
  codiceFiscale: "",
  cittadinanza: "Italiana",
  // --- Sezione residenza (campi 8-11) ---
  indirizzo: { via: "", cap: "", citta: "", provincia: "" },
  // --- Sezione contatti/referente (campi 12-14) ---
  telefonoReferente: "",
  emailReferente: "",
  nomeGenitoreReferente: "",
  // --- Sezione sportiva (campi 15-20) ---
  categoria: CATEGORIE_SPORTIVE[0],
  numeroTesseraFIGC: "",
  numeroMaglia: "",
  tagliaAbbigliamento: "M",
  dataIscrizioneASD: "",
  noteMedicheAllergie: "",
  // --- Certificato medico ---
  certificatoMedico: { tipo: TIPI_CERTIFICATO_MEDICO[0], dataRilascio: "", scadenza: "", documentoUrl: "" },
  // --- Privacy GDPR ---
  consensoPrivacy: { accettato: false, dataFirma: "", firmatarioNome: "" },
};

export default function FormAtleta({ datiIniziali, onSalva, inCorso }) {
  const [form, setForm] = useState({ ...VALORI_INIZIALI, ...datiIniziali });

  function aggiornaCampo(campo, valore) {
    setForm((prev) => ({ ...prev, [campo]: valore }));
  }

  function aggiornaSottocampo(gruppo, campo, valore) {
    setForm((prev) => ({ ...prev, [gruppo]: { ...prev[gruppo], [campo]: valore } }));
  }

  function gestisciSubmit(e) {
    e.preventDefault();
    onSalva(form);
  }

  const classeInput =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blu-notte focus:border-transparent";
  const classeLabel = "block text-xs font-medium text-gray-600 mb-1";

  return (
    <form onSubmit={gestisciSubmit} className="space-y-8">
      {/* --- SEZIONE 1: Dati anagrafici --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-blu-notte px-2">Dati anagrafici</legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
          <div>
            <label className={classeLabel}>Nome *</label>
            <input required className={classeInput} value={form.nome} onChange={(e) => aggiornaCampo("nome", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Cognome *</label>
            <input required className={classeInput} value={form.cognome} onChange={(e) => aggiornaCampo("cognome", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Data di nascita *</label>
            <input required type="date" className={classeInput} value={form.dataNascita} onChange={(e) => aggiornaCampo("dataNascita", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Luogo di nascita</label>
            <input className={classeInput} value={form.luogoNascita} onChange={(e) => aggiornaCampo("luogoNascita", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Sesso</label>
            <select className={classeInput} value={form.sesso} onChange={(e) => aggiornaCampo("sesso", e.target.value)}>
              <option value="M">Maschio</option>
              <option value="F">Femmina</option>
            </select>
          </div>
          <div>
            <label className={classeLabel}>Codice fiscale *</label>
            <input required maxLength={16} className={`${classeInput} uppercase`} value={form.codiceFiscale} onChange={(e) => aggiornaCampo("codiceFiscale", e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className={classeLabel}>Cittadinanza</label>
            <input className={classeInput} value={form.cittadinanza} onChange={(e) => aggiornaCampo("cittadinanza", e.target.value)} />
          </div>
        </div>
      </fieldset>

      {/* --- SEZIONE 2: Residenza --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-blu-notte px-2">Residenza</legend>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
          <div className="col-span-2">
            <label className={classeLabel}>Via e civico</label>
            <input className={classeInput} value={form.indirizzo.via} onChange={(e) => aggiornaSottocampo("indirizzo", "via", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>CAP</label>
            <input className={classeInput} value={form.indirizzo.cap} onChange={(e) => aggiornaSottocampo("indirizzo", "cap", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Città</label>
            <input className={classeInput} value={form.indirizzo.citta} onChange={(e) => aggiornaSottocampo("indirizzo", "citta", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Provincia</label>
            <input maxLength={2} className={`${classeInput} uppercase`} value={form.indirizzo.provincia} onChange={(e) => aggiornaSottocampo("indirizzo", "provincia", e.target.value.toUpperCase())} />
          </div>
        </div>
      </fieldset>

      {/* --- SEZIONE 3: Referente/contatti --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-blu-notte px-2">Referente e contatti</legend>
        <p className="text-xs text-gray-400 mb-3 px-2">Lasciare "Nome genitore referente" vuoto se l'atleta è maggiorenne.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className={classeLabel}>Nome genitore referente</label>
            <input className={classeInput} value={form.nomeGenitoreReferente} onChange={(e) => aggiornaCampo("nomeGenitoreReferente", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Telefono referente *</label>
            <input required className={classeInput} value={form.telefonoReferente} onChange={(e) => aggiornaCampo("telefonoReferente", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Email referente *</label>
            <input required type="email" className={classeInput} value={form.emailReferente} onChange={(e) => aggiornaCampo("emailReferente", e.target.value)} />
          </div>
        </div>
      </fieldset>

      {/* --- SEZIONE 4: Dati sportivi --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-blu-notte px-2">Dati sportivi</legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
          <div>
            <label className={classeLabel}>Categoria *</label>
            <select required className={classeInput} value={form.categoria} onChange={(e) => aggiornaCampo("categoria", e.target.value)}>
              {CATEGORIE_SPORTIVE.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={classeLabel}>N° tessera FIGC</label>
            <input className={classeInput} value={form.numeroTesseraFIGC} onChange={(e) => aggiornaCampo("numeroTesseraFIGC", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Numero maglia</label>
            <input type="number" min="1" max="99" className={classeInput} value={form.numeroMaglia} onChange={(e) => aggiornaCampo("numeroMaglia", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Taglia abbigliamento</label>
            <select className={classeInput} value={form.tagliaAbbigliamento} onChange={(e) => aggiornaCampo("tagliaAbbigliamento", e.target.value)}>
              {TAGLIE_ABBIGLIAMENTO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={classeLabel}>Data iscrizione ASD</label>
            <input type="date" className={classeInput} value={form.dataIscrizioneASD} onChange={(e) => aggiornaCampo("dataIscrizioneASD", e.target.value)} />
          </div>
          <div className="col-span-2 md:col-span-3">
            <label className={classeLabel}>Note mediche / allergie</label>
            <textarea rows={2} className={classeInput} value={form.noteMedicheAllergie} onChange={(e) => aggiornaCampo("noteMedicheAllergie", e.target.value)} />
          </div>
        </div>
      </fieldset>

      {/* --- SEZIONE 5: Certificato medico --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-rosso px-2">Certificato medico sportivo</legend>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
          <div>
            <label className={classeLabel}>Tipo</label>
            <select className={classeInput} value={form.certificatoMedico.tipo} onChange={(e) => aggiornaSottocampo("certificatoMedico", "tipo", e.target.value)}>
              {TIPI_CERTIFICATO_MEDICO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={classeLabel}>Data rilascio</label>
            <input type="date" className={classeInput} value={form.certificatoMedico.dataRilascio} onChange={(e) => aggiornaSottocampo("certificatoMedico", "dataRilascio", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Data scadenza *</label>
            <input required type="date" className={classeInput} value={form.certificatoMedico.scadenza} onChange={(e) => aggiornaSottocampo("certificatoMedico", "scadenza", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Link documento</label>
            <input placeholder="URL PDF" className={classeInput} value={form.certificatoMedico.documentoUrl} onChange={(e) => aggiornaSottocampo("certificatoMedico", "documentoUrl", e.target.value)} />
          </div>
        </div>
      </fieldset>

      {/* --- SEZIONE 6: Privacy GDPR --- */}
      <fieldset className="bg-white rounded-xl border border-gray-200 p-6">
        <legend className="text-sm font-bold text-blu-notte px-2">Consenso privacy (GDPR)</legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2 items-end">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.consensoPrivacy.accettato}
              onChange={(e) => aggiornaSottocampo("consensoPrivacy", "accettato", e.target.checked)}
              className="w-4 h-4 accent-rosso"
            />
            Consenso raccolto
          </label>
          <div>
            <label className={classeLabel}>Data firma</label>
            <input type="date" className={classeInput} value={form.consensoPrivacy.dataFirma} onChange={(e) => aggiornaSottocampo("consensoPrivacy", "dataFirma", e.target.value)} />
          </div>
          <div>
            <label className={classeLabel}>Firmatario (genitore/tutore)</label>
            <input className={classeInput} value={form.consensoPrivacy.firmatarioNome} onChange={(e) => aggiornaSottocampo("consensoPrivacy", "firmatarioNome", e.target.value)} />
          </div>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={inCorso}
        className="flex items-center gap-2 bg-rosso hover:bg-rosso-hover text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
      >
        {inCorso ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        {inCorso ? "Salvataggio..." : "Salva scheda atleta"}
      </button>
    </form>
  );
}
