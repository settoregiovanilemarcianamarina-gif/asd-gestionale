// ============================================================
// STEP 3 — Pagina Scheda Atleta
// Riusa <FormAtleta/> sia per la creazione ("/admin/anagrafica/nuovo")
// sia per la modifica ("/admin/anagrafica/:id"), gestendo la
// conversione tra Timestamp Firestore e stringhe data per gli <input>.
// ============================================================

import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import FormAtleta from "../../components/FormAtleta";
import { getAtleta, creaAtleta, aggiornaAtleta } from "../../services/atletiService";

// Converte un Timestamp Firestore in stringa "YYYY-MM-DD" per gli input date.
function timestampAStringa(ts) {
  if (!ts) return "";
  const data = ts instanceof Timestamp ? ts.toDate() : new Date(ts);
  return data.toISOString().split("T")[0];
}

// Converte i campi data del documento Firestore in stringhe leggibili dal form.
function preparaPerForm(atleta) {
  if (!atleta) return undefined;
  return {
    ...atleta,
    dataNascita: timestampAStringa(atleta.dataNascita),
    dataIscrizioneASD: timestampAStringa(atleta.dataIscrizioneASD),
    certificatoMedico: {
      ...atleta.certificatoMedico,
      dataRilascio: timestampAStringa(atleta.certificatoMedico?.dataRilascio),
      scadenza: timestampAStringa(atleta.certificatoMedico?.scadenza),
    },
    consensoPrivacy: {
      ...atleta.consensoPrivacy,
      dataFirma: timestampAStringa(atleta.consensoPrivacy?.dataFirma),
    },
  };
}

// Converte le stringhe data del form in Timestamp Firestore prima del salvataggio.
function preparaPerFirestore(form) {
  const aTs = (stringa) => (stringa ? Timestamp.fromDate(new Date(stringa)) : null);

  return {
    ...form,
    numeroMaglia: form.numeroMaglia ? Number(form.numeroMaglia) : null,
    dataNascita: aTs(form.dataNascita),
    dataIscrizioneASD: aTs(form.dataIscrizioneASD),
    certificatoMedico: {
      ...form.certificatoMedico,
      dataRilascio: aTs(form.certificatoMedico.dataRilascio),
      scadenza: aTs(form.certificatoMedico.scadenza),
    },
    consensoPrivacy: {
      ...form.consensoPrivacy,
      dataFirma: aTs(form.consensoPrivacy.dataFirma),
    },
  };
}

export default function SchedaAtleta() {
  const { id } = useParams(); // undefined => modalità "nuovo atleta"
  const navigate = useNavigate();

  const [datiAtleta, setDatiAtleta] = useState(undefined);
  const [caricamento, setCaricamento] = useState(!!id);
  const [salvataggio, setSalvataggio] = useState(false);
  const [messaggioOk, setMessaggioOk] = useState(false);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    if (!id) return; // creazione: nessun dato da caricare
    (async () => {
      try {
        const atleta = await getAtleta(id);
        setDatiAtleta(preparaPerForm(atleta));
      } catch (err) {
        console.error(err);
        setErrore("Impossibile caricare la scheda atleta.");
      } finally {
        setCaricamento(false);
      }
    })();
  }, [id]);

  async function gestisciSalvataggio(form) {
    setSalvataggio(true);
    setErrore("");
    setMessaggioOk(false);

    try {
      const datiPronti = preparaPerFirestore(form);

      if (id) {
        await aggiornaAtleta(id, datiPronti);
      } else {
        const nuovoDoc = await creaAtleta(datiPronti);
        // Dopo la creazione si passa in modalità modifica sulla stessa scheda.
        navigate(`/admin/anagrafica/${nuovoDoc.id}`, { replace: true });
      }

      setMessaggioOk(true);
      setTimeout(() => setMessaggioOk(false), 3000);
    } catch (err) {
      console.error(err);
      setErrore("Salvataggio non riuscito. Controlla i campi obbligatori e riprova.");
    } finally {
      setSalvataggio(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <Link to="/admin/anagrafica" className="flex items-center gap-1 text-sm text-gray-500 hover:text-blu-notte mb-4">
        <ArrowLeft size={16} />
        Torna all'anagrafica
      </Link>

      <h1 className="text-2xl font-bold text-blu-notte mb-1">
        {id ? "Modifica scheda atleta" : "Nuovo atleta"}
      </h1>
      <p className="text-gray-500 text-sm mb-6">
        {id ? "Aggiorna i dati anagrafici e sportivi del tesserato." : "Compila i 20 campi anagrafici richiesti."}
      </p>

      {messaggioOk && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-300 text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
          <CheckCircle2 size={16} />
          Scheda salvata correttamente.
        </div>
      )}

      {errore && (
        <div className="bg-red-50 border border-rosso/30 text-rosso text-sm rounded-lg px-4 py-3 mb-4">
          {errore}
        </div>
      )}

      {caricamento ? (
        <div className="flex items-center gap-2 text-gray-500 py-12 justify-center">
          <Loader2 size={20} className="animate-spin" />
          Caricamento scheda...
        </div>
      ) : (
        <FormAtleta datiIniziali={datiAtleta} onSalva={gestisciSalvataggio} inCorso={salvataggio} />
      )}
    </div>
  );
}
