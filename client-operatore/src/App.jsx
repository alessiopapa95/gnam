import { useState, useEffect, useCallback } from "react";
import "./App.css";
import { api } from "./api";
import Mappa from "./Mappa";

function LoginView({ onLogin }) {
  const [email, setEmail] = useState("judy.hopps@gnam.city");
  const [password, setPassword] = useState("password123");
  const [errore, setErrore] = useState("");

  async function gestisciInvio(e) {
    e.preventDefault();
    setErrore("");
    try {
      const utente = await api.login(email, password);
      if (utente.ruolo !== "operatore") {
        setErrore("Questo account non ha il ruolo di operatore");
        return;
      }
      onLogin(utente);
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div className="contenitore-login">
      <form className="card" onSubmit={gestisciInvio}>
        <h1>🛠️ GNAM</h1>
        <p className="sottotitolo">Pannello Operatore del Servizio</p>
        {errore && <p className="errore">{errore}</p>}
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
        />
        <button type="submit">Accedi</button>
      </form>
    </div>
  );
}

const ICONE_TIPOLOGIA = { bici: "🚲", monopattino: "🛴", scooter: "🛵", auto: "🚗" };

const ETICHETTE_STATO = {
  disponibile: "Disponibile",
  prenotato: "Prenotato",
  in_uso: "In uso",
  manutenzione: "In manutenzione",
};

const COLORI_STATO = {
  disponibile: { sfondo: "#dcfce7", testo: "#15803d" },
  prenotato: { sfondo: "#fef3c7", testo: "#92400e" },
  in_uso: { sfondo: "#dbeafe", testo: "#1d4ed8" },
  manutenzione: { sfondo: "#fee2e2", testo: "#b91c1c" },
};

// Stessi colori usati dai marker in Mappa.jsx: la legenda deve corrispondere
// esattamente a quello che si vede sulla mappa, non al colore del badge.
const COLORI_MARKER_MAPPA = {
  disponibile: "#16a34a",
  prenotato: "#f59e0b",
  in_uso: "#1d4ed8",
  manutenzione: "#dc2626",
};

function CardMezzo({ mezzo, selezionabile, selezionato, onSeleziona }) {
  const colore = COLORI_STATO[mezzo.stato] || { sfondo: "#f1f1f1", testo: "#555" };
  const haBollo = mezzo.tipologia === "auto" || mezzo.tipologia === "scooter";
  return (
    <div
      className={`card riga-mezzo ${selezionabile ? "riga-mezzo-selezionabile" : ""} ${selezionato ? "selezionato" : ""}`}
      onClick={selezionabile ? () => onSeleziona(mezzo.idMezzo) : undefined}
    >
      <div className="cerchio-icona-mezzo">{ICONE_TIPOLOGIA[mezzo.tipologia] || "❓"}</div>
      <div className="dettagli-mezzo">
        <div className="riga-superiore-mezzo">
          <span className="tipologia-mezzo">
            #{mezzo.idMezzo} - {mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1)}
          </span>
          <span className="badge-stato-mezzo" style={{ background: colore.sfondo, color: colore.testo }}>
            {ETICHETTE_STATO[mezzo.stato] || mezzo.stato}
          </span>
        </div>
        <div className="info-secondaria-mezzo">
          🔋 {mezzo.livelloCaricaResidua}% · 📍 {mezzo.latitudine.toFixed(4)}, {mezzo.longitudine.toFixed(4)}
          {mezzo.statoBlocco && <span className="etichetta-bloccato"> · 🔒 Bloccato</span>}
        </div>
        {selezionabile && (
          <div className="info-secondaria-mezzo">
            🔧 Scadenza Revisione: {formattaDataBreve(mezzo.scadenzaRevisione)}
            {" · "}🛡️ Scadenza Assicurazione: {formattaDataBreve(mezzo.scadenzaAssicurazione)}
            {haBollo && <> · 🏷️ Scadenza Bollo: {formattaDataBreve(mezzo.scadenzaOmologazione)}</>}
          </div>
        )}
      </div>
    </div>
  );
}

function LegendaStatoMezzi() {
  return (
    <div className="legenda-tipologie">
      {Object.entries(ETICHETTE_STATO)
        .filter(([chiave]) => chiave !== "manutenzione")
        .map(([chiave, etichetta]) => (
          <div className="voce-legenda" key={chiave}>
            <span
              className="puntino-legenda"
              style={{ backgroundColor: COLORI_MARKER_MAPPA[chiave] || "#888" }}
            />
            {etichetta}
          </div>
        ))}
      <div className="voce-legenda">
        🔒 Bloccato
      </div>
    </div>
  );
}

const SEZIONI = [
  {
    chiave: "monitoraFlotta",
    titolo: "Monitora flotta",
    descrizione: "Posizione corrente, tipologia e stato di tutti i mezzi",
    icona: "🛴",
  },
  {
    chiave: "elencoMezzi",
    titolo: "Elenco mezzi",
    descrizione: "Aggiungi, modifica, blocca o elimina i mezzi della flotta",
    icona: "📋",
  },
  {
    chiave: "manutenzioni",
    titolo: "Manutenzioni",
    descrizione: "Storico interventi e pianificazione delle manutenzioni",
    icona: "🔧",
  },
  {
    chiave: "segnalazioniUtenti",
    titolo: "Segnalazioni utenti",
    descrizione: "Elenco delle segnalazioni inviate dagli utenti e relativo stato",
    icona: "🚩",
  },
  {
    chiave: "utenti",
    titolo: "Elenco utenti",
    descrizione: "Anagrafica degli utenti registrati e gestione dello stato dell'account",
    icona: "👤",
  },
  {
    chiave: "zoneNoFineCorsa",
    titolo: "Zone no fine corsa",
    descrizione: "Zone della citta' in cui non e' consentito terminare la corsa",
    icona: "🚫",
  },
  {
    chiave: "zoneIndisponibilita",
    titolo: "Report zone\nindisponibilità mezzi",
    descrizione: "Zone urbane ordinate per numero di ore senza mezzi disponibili",
    icona: "📉",
  },
];

function VistaDashboard({ utente, onNaviga }) {
  return (
    <div>
      <div className="saluto-dashboard">
        <div className="ciao">Ciao, {utente.nome.split(" ")[0]} 👋</div>
        <h1 className="benvenuto">Benvenuto su GNAM</h1>
      </div>

      <div className="griglia-riquadri">
        {SEZIONI.map((s) => (
          <button
            key={s.chiave}
            className="riquadro"
            onClick={() => onNaviga(s.chiave)}
          >
            <div className="icona-riquadro">{s.icona}</div>
            <div className="titolo-riquadro">{s.titolo}</div>
            <div className="descrizione-riquadro">{s.descrizione}</div>
            <div className="vai-riquadro">Vai alla sezione →</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function VistaMonitoraFlotta() {
  const [mezzi, setMezzi] = useState([]);

  useEffect(() => {
    const carica = () => api.flotta().then(setMezzi);
    carica();
    const intervallo = setInterval(carica, 3000);
    return () => clearInterval(intervallo);
  }, []);

  // I mezzi in manutenzione sono in magazzino e non vanno mostrati sulla
  // mappa; prenotato e in uso restano invece visibili (con il loro colore),
  // perche' sono comunque mezzi presenti sul territorio. I mezzi bloccati
  // restano visibili con il lucchetto.
  const mezziSulCampo = mezzi.filter((m) => m.stato !== "manutenzione");

  return (
    <div>
      <LegendaStatoMezzi />
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <Mappa mezzi={mezziSulCampo} />
      </div>
    </div>
  );
}

const TIPOLOGIE_MEZZO_DISPONIBILI = ["bici", "monopattino", "scooter", "auto"];

/** OS-07.1/OS-07.2: form condiviso per aggiungere o modificare un mezzo. */
const STATI_MEZZO_MODIFICABILI = [
  { valore: "disponibile", etichetta: "Disponibile" },
  { valore: "manutenzione", etichetta: "In manutenzione" },
];

function PannelloMezzo({ mezzo, onSalvato, onAnnulla }) {
  const modificare = !!mezzo;
  const [tipologia, setTipologia] = useState(mezzo?.tipologia || "bici");
  const [stato, setStato] = useState(
    mezzo && (mezzo.stato === "disponibile" || mezzo.stato === "manutenzione") ? mezzo.stato : "disponibile"
  );
  const [scadenzaOmologazione, setScadenzaOmologazione] = useState(aDataSemplice(mezzo?.scadenzaOmologazione));
  const [scadenzaAssicurazione, setScadenzaAssicurazione] = useState(aDataSemplice(mezzo?.scadenzaAssicurazione));
  const [scadenzaRevisione, setScadenzaRevisione] = useState(aDataSemplice(mezzo?.scadenzaRevisione));
  const [errore, setErrore] = useState("");
  const haBollo = tipologia === "auto" || tipologia === "scooter";

  async function salva(e) {
    e.preventDefault();
    setErrore("");
    const campi = {
      tipologia,
      scadenzaOmologazione: haBollo ? (scadenzaOmologazione || null) : null,
      scadenzaAssicurazione: scadenzaAssicurazione || null,
      scadenzaRevisione: scadenzaRevisione || null,
    };
    if (modificare) campi.stato = stato;
    try {
      if (modificare) {
        await api.modificaMezzo(mezzo.idMezzo, campi);
      } else {
        await api.aggiungiMezzo(campi);
      }
      onSalvato();
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <form className="card form-inline" onSubmit={salva}>
      {errore && <p className="errore">{errore}</p>}
      <p className="mezzo-scelto">{modificare ? `Modifica mezzo #${mezzo.idMezzo}` : "Nuovo mezzo"}</p>
      {!modificare && (
        <p className="vuoto" style={{ width: "100%", margin: 0 }}>
          Posizione e carica arrivano dal servizio di geolocalizzazione: il mezzo parte dal deposito a carica piena.
        </p>
      )}
      <label>
        Tipologia
        <select value={tipologia} onChange={(e) => setTipologia(e.target.value)}>
          {TIPOLOGIE_MEZZO_DISPONIBILI.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      {modificare && (
        <label>
          Stato
          <select value={stato} onChange={(e) => setStato(e.target.value)}>
            {STATI_MEZZO_MODIFICABILI.map((s) => <option key={s.valore} value={s.valore}>{s.etichetta}</option>)}
          </select>
        </label>
      )}
      <label>
        Scad. revisione
        <input type="date" value={scadenzaRevisione} onChange={(e) => setScadenzaRevisione(e.target.value)} />
      </label>
      <label>
        Scad. assicurazione
        <input type="date" value={scadenzaAssicurazione} onChange={(e) => setScadenzaAssicurazione(e.target.value)} />
      </label>
      {haBollo && (
        <label>
          Scad. bollo
          <input type="date" value={scadenzaOmologazione} onChange={(e) => setScadenzaOmologazione(e.target.value)} />
        </label>
      )}
      <button type="submit">{modificare ? "Salva modifiche" : "Aggiungi mezzo"}</button>
      <button type="button" className="bottone-secondario" onClick={onAnnulla}>Annulla</button>
    </form>
  );
}

/**
 * OS-07 GestisciMezzi: l'Operatore visualizza l'elenco dei mezzi con le
 * relative scadenze, seleziona un mezzo e puo' modificarlo, bloccarlo (o
 * sbloccarlo) o eliminarlo; un pulsante separato permette di aggiungerne uno.
 */
function VistaElencoMezzi() {
  const [mezzi, setMezzi] = useState([]);
  const [idSelezionato, setIdSelezionato] = useState(null);
  const [modalitaForm, setModalitaForm] = useState(null); // null | "aggiungi" | "modifica"

  const carica = useCallback(() => { api.elencoMezzi().then(setMezzi); }, []);
  useEffect(() => { carica(); }, [carica]);

  const mezzoSelezionato = mezzi.find((m) => m.idMezzo === idSelezionato) || null;

  function selezionaMezzo(idMezzo) {
    setIdSelezionato((corrente) => (corrente === idMezzo ? null : idMezzo));
    setModalitaForm(null);
  }

  function chiudiForm() {
    setModalitaForm(null);
    carica();
  }

  async function bloccaSblocca() {
    await api.bloccaSbloccaMezzo(mezzoSelezionato.idMezzo);
    carica();
  }

  async function elimina() {
    if (!window.confirm(`Eliminare il mezzo #${mezzoSelezionato.idMezzo}?`)) return;
    await api.eliminaMezzo(mezzoSelezionato.idMezzo);
    setIdSelezionato(null);
    carica();
  }

  return (
    <div>
      <div className="riga-titolo-sezione">
        <p className="vuoto" style={{ margin: 0 }}>
          {mezzoSelezionato
            ? `Mezzo selezionato: #${mezzoSelezionato.idMezzo}`
            : "Seleziona un mezzo dall'elenco per modificarlo, bloccarlo o eliminarlo."}
        </p>
        <button
          type="button"
          onClick={() => { setIdSelezionato(null); setModalitaForm("aggiungi"); }}
        >
          + Aggiungi mezzo
        </button>
      </div>

      {modalitaForm === "aggiungi" && (
        <PannelloMezzo onSalvato={chiudiForm} onAnnulla={() => setModalitaForm(null)} />
      )}

      {mezzi.length === 0 && <p className="vuoto">Nessun mezzo nella flotta.</p>}

      <div className="elenco-mezzi-righe">
        {mezzi.map((m) => (
          <div key={m.idMezzo}>
            {idSelezionato === m.idMezzo && modalitaForm === "modifica" && (
              <PannelloMezzo mezzo={m} onSalvato={chiudiForm} onAnnulla={() => setModalitaForm(null)} />
            )}
            {idSelezionato === m.idMezzo && !modalitaForm && (
              <div className="azioni-manutenzione azioni-mezzo-sopra">
                <button type="button" onClick={() => setModalitaForm("modifica")}>Modifica</button>
                <button type="button" onClick={bloccaSblocca}>{m.statoBlocco ? "Sblocca" : "Blocca"}</button>
                <button type="button" className="bottone-pericolo" onClick={elimina}>Elimina</button>
              </div>
            )}
            <CardMezzo
              mezzo={m}
              selezionabile
              selezionato={m.idMezzo === idSelezionato}
              onSeleziona={selezionaMezzo}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function aDataLocale(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function aDataSemplice(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formattaDataBreve(iso) {
  return iso ? new Date(iso).toLocaleDateString() : "—";
}

function etichettaMezzo(mezzo) {
  return `#${mezzo.idMezzo} - ${mezzo.tipologia} (${ETICHETTE_STATO[mezzo.stato] || mezzo.stato})`;
}

/**
 * OS-03.1 InserisciManutenzione: l'Operatore puo' pianificare una
 * manutenzione scegliendo il mezzo da una segnalazione esistente oppure
 * direttamente dall'elenco mezzi.
 */
function PannelloInserisciManutenzione({ tipologie, onSalvato, onAnnulla }) {
  const [fonte, setFonte] = useState(null); // null | "mezzi" | "segnalazioni"
  const [mezzi, setMezzi] = useState(null);
  const [segnalazioni, setSegnalazioni] = useState(null);
  const [idMezzo, setIdMezzo] = useState("");
  const [idSegnalazioneScelta, setIdSegnalazioneScelta] = useState("");
  const [tipo, setTipo] = useState(tipologie[0] || "");
  const [data, setData] = useState("");
  const [descrizione, setDescrizione] = useState("");
  const [errore, setErrore] = useState("");

  function scegliFonte(scelta) {
    setFonte(scelta);
    setIdMezzo("");
    setIdSegnalazioneScelta("");
    setDescrizione("");
    if (scelta === "mezzi" && mezzi === null) api.flotta().then(setMezzi);
    if (scelta === "segnalazioni" && segnalazioni === null) api.segnalazioniPerManutenzione().then(setSegnalazioni);
  }

  function selezionaSegnalazione(id) {
    setIdSegnalazioneScelta(id);
    const segnalazione = segnalazioni.find((s) => String(s.idSegnalazione) === id);
    if (segnalazione) {
      setIdMezzo(String(segnalazione.idMezzo));
      setDescrizione(`Segnalazione #${segnalazione.idSegnalazione} (${segnalazione.tipologia}): ${segnalazione.descrizione || ""}`);
    }
  }

  async function salva(e) {
    e.preventDefault();
    setErrore("");
    try {
      await api.pianificaManutenzione(parseInt(idMezzo, 10), tipo, data, descrizione);
      onSalvato();
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div className="card">
      {!fonte && (
        <div className="scelta-fonte">
          <p className="etichetta-scelta-fonte">Da dove vuoi pianificare la manutenzione?</p>
          <div className="bottoni-scelta-fonte">
            <button type="button" onClick={() => scegliFonte("mezzi")}>📋 Da elenco mezzi</button>
            <button type="button" onClick={() => scegliFonte("segnalazioni")}>🚩 Da segnalazione</button>
          </div>
          <button type="button" className="bottone-secondario" onClick={onAnnulla}>Annulla</button>
        </div>
      )}

      {fonte === "segnalazioni" && segnalazioni !== null && segnalazioni.length === 0 && (
        <div>
          <p className="vuoto">Non ci sono segnalazioni da gestire al momento.</p>
          <button type="button" className="bottone-secondario" onClick={() => setFonte(null)}>← Indietro</button>
        </div>
      )}

      {fonte === "segnalazioni" && segnalazioni !== null && segnalazioni.length > 0 && !idMezzo && (
        <div>
          <label>
            Seleziona una segnalazione
            <select value={idSegnalazioneScelta} onChange={(e) => selezionaSegnalazione(e.target.value)}>
              <option value="">-- Scegli --</option>
              {segnalazioni.map((s) => (
                <option key={s.idSegnalazione} value={s.idSegnalazione}>
                  #{s.idSegnalazione} - mezzo #{s.idMezzo} - {s.tipologia}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="bottone-secondario" onClick={() => setFonte(null)}>← Indietro</button>
        </div>
      )}

      {fonte === "mezzi" && mezzi !== null && !idMezzo && (
        <div>
          <label>
            Seleziona un mezzo
            <select value={idMezzo} onChange={(e) => setIdMezzo(e.target.value)}>
              <option value="">-- Scegli --</option>
              {mezzi.map((m) => (
                <option key={m.idMezzo} value={m.idMezzo}>{etichettaMezzo(m)}</option>
              ))}
            </select>
          </label>
          <button type="button" className="bottone-secondario" onClick={() => setFonte(null)}>← Indietro</button>
        </div>
      )}

      {idMezzo && (
        <form className="form-inline" onSubmit={salva} style={{ marginTop: 16 }}>
          {errore && <p className="errore">{errore}</p>}
          <p className="mezzo-scelto">Mezzo selezionato: #{idMezzo}</p>
          <label>
            Tipologia di manutenzione
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {tipologie.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label>
            Data intervento
            <input type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} required />
          </label>
          <label>
            Descrizione
            <input value={descrizione} onChange={(e) => setDescrizione(e.target.value)} />
          </label>
          <button type="submit">Salva manutenzione</button>
          <button type="button" className="bottone-secondario" onClick={onAnnulla}>Annulla</button>
        </form>
      )}
    </div>
  );
}

/** OS-03.2 ModificaManutenzione: l'Operatore modifica una manutenzione pianificata. */
function PannelloModificaManutenzione({ manutenzione, tipologie, onSalvato, onAnnulla }) {
  const [tipo, setTipo] = useState(manutenzione.tipo);
  const [data, setData] = useState(aDataLocale(manutenzione.dataIntervento));
  const [descrizione, setDescrizione] = useState(manutenzione.descrizione || "");
  const [errore, setErrore] = useState("");

  async function salva(e) {
    e.preventDefault();
    setErrore("");
    try {
      await api.modificaManutenzione(manutenzione.idManutenzione, { tipo, data, descrizione });
      onSalvato();
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function completaManutenzione() {
    if (!window.confirm("Segnare questa manutenzione come completata? Verra' spostata nello storico.")) return;
    setErrore("");
    try {
      await api.modificaManutenzione(manutenzione.idManutenzione, { stato: "completata" });
      onSalvato();
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <form className="card form-inline" onSubmit={salva}>
      {errore && <p className="errore">{errore}</p>}
      <p className="mezzo-scelto">Modifica manutenzione #{manutenzione.idManutenzione} (mezzo #{manutenzione.idMezzo})</p>
      <label>
        Tipologia di manutenzione
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          {tipologie.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <label>
        Data intervento
        <input type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} required />
      </label>
      <label>
        Descrizione
        <input value={descrizione} onChange={(e) => setDescrizione(e.target.value)} />
      </label>
      <button type="submit">Salva modifiche</button>
      <button type="button" onClick={completaManutenzione}>Manutenzione completata</button>
      <button type="button" className="bottone-secondario" onClick={onAnnulla}>Annulla</button>
    </form>
  );
}

function TabellaManutenzioniPianificate({ manutenzioni, tipologie, idInModifica, onModifica, onSalvatoModifica, onAnnullaModifica, onElimina }) {
  if (manutenzioni.length === 0) return <p className="vuoto">Nessuna manutenzione pianificata.</p>;
  return (
    <div className="elenco-manutenzioni">
      {manutenzioni.map((m) =>
        idInModifica === m.idManutenzione ? (
          <PannelloModificaManutenzione
            key={m.idManutenzione}
            manutenzione={m}
            tipologie={tipologie}
            onSalvato={onSalvatoModifica}
            onAnnulla={onAnnullaModifica}
          />
        ) : (
          <div className="card riga-manutenzione" key={m.idManutenzione}>
            <div>
              <span className="tipologia-mezzo">#{m.idManutenzione} - Mezzo #{m.idMezzo} - {m.tipo}</span>
              <div className="info-secondaria-mezzo">
                📅 {new Date(m.dataIntervento).toLocaleString()} {m.descrizione && `· ${m.descrizione}`}
              </div>
            </div>
            <div className="azioni-manutenzione">
              <button type="button" onClick={() => onModifica(m.idManutenzione)}>Modifica</button>
              <button type="button" className="bottone-pericolo" onClick={() => onElimina(m.idManutenzione)}>Elimina</button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

function VistaManutenzioni() {
  const [manutenzioni, setManutenzioni] = useState([]);
  const [tipologie, setTipologie] = useState([]);
  const [mostraForm, setMostraForm] = useState(false);
  const [idInModifica, setIdInModifica] = useState(null);

  const carica = useCallback(() => { api.manutenzioni().then(setManutenzioni); }, []);
  useEffect(() => { carica(); api.tipologieManutenzione().then(setTipologie); }, [carica]);

  const pianificate = manutenzioni.filter((m) => m.stato === "pianificata");
  const storico = manutenzioni.filter((m) => m.stato === "completata");

  function chiudiForm() {
    setMostraForm(false);
    carica();
  }

  async function elimina(idManutenzione) {
    if (!window.confirm("Eliminare questa manutenzione pianificata?")) return;
    await api.eliminaManutenzione(idManutenzione);
    carica();
  }

  return (
    <div>
      <div className="riga-titolo-sezione">
        <h3 className="titolo-sezione">Manutenzioni pianificate</h3>
        {!mostraForm && (
          <button type="button" onClick={() => setMostraForm(true)}>+ Pianifica manutenzione</button>
        )}
      </div>

      {mostraForm && (
        <PannelloInserisciManutenzione tipologie={tipologie} onSalvato={chiudiForm} onAnnulla={() => setMostraForm(false)} />
      )}

      <TabellaManutenzioniPianificate
        manutenzioni={pianificate}
        tipologie={tipologie}
        idInModifica={idInModifica}
        onModifica={setIdInModifica}
        onSalvatoModifica={() => { setIdInModifica(null); carica(); }}
        onAnnullaModifica={() => setIdInModifica(null)}
        onElimina={elimina}
      />

      <h3 className="titolo-sezione">Storico interventi</h3>
      <table className="tabella">
        <thead>
          <tr><th>ID</th><th>Mezzo</th><th>Tipo</th><th>Data intervento</th><th>Descrizione</th></tr>
        </thead>
        <tbody>
          {storico.map((m) => (
            <tr key={m.idManutenzione}>
              <td>{m.idManutenzione}</td>
              <td>{m.idMezzo}</td>
              <td>{m.tipo}</td>
              <td>{new Date(m.dataIntervento).toLocaleString()}</td>
              <td>{m.descrizione}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {storico.length === 0 && <p className="vuoto">Nessun intervento completato.</p>}
    </div>
  );
}

const ETICHETTE_STATO_SEGNALAZIONE = { aperta: "Nuova", in_lavorazione: "In corso", chiusa: "Conclusa" };

const COLORI_STATO_SEGNALAZIONE = {
  aperta: { sfondo: "#dbeafe", testo: "#1d4ed8" },
  in_lavorazione: { sfondo: "#fef3c7", testo: "#92400e" },
  chiusa: { sfondo: "#dcfce7", testo: "#15803d" },
};

const TESTO_PROSSIMO_STATO = { aperta: "Segna come In corso →", in_lavorazione: "Concludi segnalazione →" };

const ICONE_GUASTO = {
  meccanico: "⚙️", elettrico: "⚡", batteria: "🔋", pneumatici: "🛞", carrozzeria: "🚧", altro: "❓",
};

/**
 * OS-04 GestisciSegnalazioni: l'Operatore consulta l'elenco delle
 * segnalazioni inviate dagli utenti e ne avanza lo stato con un unico
 * pulsante. Quando una segnalazione viene conclusa esce dall'elenco, quindi
 * il passaggio "In corso" -> "Conclusa" richiede una conferma.
 */
function CardSegnalazione({ segnalazione, onAvanza }) {
  const colore = COLORI_STATO_SEGNALAZIONE[segnalazione.stato] || { sfondo: "#f1f1f1", testo: "#555" };
  const testoBottone = TESTO_PROSSIMO_STATO[segnalazione.stato];

  function gestisciClick() {
    if (segnalazione.stato === "in_lavorazione") {
      if (!window.confirm("Concludere questa segnalazione? Una volta conclusa sparira' dall'elenco.")) return;
    }
    onAvanza(segnalazione.idSegnalazione);
  }

  return (
    <div className="card riga-manutenzione">
      <div>
        <div className="riga-superiore-mezzo">
          <span className="tipologia-mezzo">
            {ICONE_GUASTO[segnalazione.tipologia] || "🚩"} Mezzo #{segnalazione.idMezzo} - {segnalazione.tipologia}
          </span>
          <span className="badge-stato-mezzo" style={{ background: colore.sfondo, color: colore.testo }}>
            {ETICHETTE_STATO_SEGNALAZIONE[segnalazione.stato] || segnalazione.stato}
          </span>
        </div>
        <div className="info-secondaria-mezzo">
          📅 {new Date(segnalazione.data).toLocaleString()} {segnalazione.descrizione && `· ${segnalazione.descrizione}`}
        </div>
      </div>
      {testoBottone && (
        <div className="azioni-manutenzione">
          <button type="button" onClick={gestisciClick}>{testoBottone}</button>
        </div>
      )}
    </div>
  );
}

function VistaSegnalazioniUtenti() {
  const [segnalazioni, setSegnalazioni] = useState([]);

  const carica = useCallback(() => { api.segnalazioniUtenti().then(setSegnalazioni); }, []);
  useEffect(() => { carica(); }, [carica]);

  async function avanza(idSegnalazione) {
    await api.avanzaStatoSegnalazione(idSegnalazione);
    carica();
  }

  if (segnalazioni.length === 0) {
    return <p className="vuoto">Non ci sono segnalazioni da gestire al momento.</p>;
  }

  return (
    <div className="elenco-manutenzioni">
      {segnalazioni.map((s) => (
        <CardSegnalazione key={s.idSegnalazione} segnalazione={s} onAvanza={avanza} />
      ))}
    </div>
  );
}

function nomeECognome(nomeCompleto) {
  const parti = nomeCompleto.trim().split(" ");
  return { nome: parti[0], cognome: parti.slice(1).join(" ") || "-" };
}

/**
 * OS-05 GestisciUtenti: l'Operatore consulta l'elenco degli utenti e puo'
 * sospendere o riattivare un account con un unico pulsante in fondo alla riga.
 */
function VistaElencoUtenti() {
  const [utenti, setUtenti] = useState([]);

  const carica = useCallback(() => { api.utenti().then(setUtenti); }, []);
  useEffect(() => { carica(); }, [carica]);

  async function cambiaStato(utente) {
    const azione = utente.accountAttivo ? "sospendere" : "riattivare";
    if (!window.confirm(`Vuoi ${azione} l'account di ${utente.nome}?`)) return;
    const aggiornati = await api.cambiaStatoUtente(utente.idUtente);
    setUtenti(aggiornati);
  }

  if (utenti.length === 0) {
    return <p className="vuoto">Non ci sono utenti registrati al momento.</p>;
  }

  return (
    <table className="tabella">
      <thead>
        <tr>
          <th>Email</th><th>Nome</th><th>Cognome</th><th>Registrato dal</th><th>Stato</th><th></th>
        </tr>
      </thead>
      <tbody>
        {utenti.map((u) => {
          const { nome, cognome } = nomeECognome(u.nome);
          return (
            <tr key={u.idUtente}>
              <td>{u.email}</td>
              <td>{nome}</td>
              <td>{cognome}</td>
              <td>{new Date(u.dataRegistrazione).toLocaleDateString()}</td>
              <td>
                <span className={`stato ${u.accountAttivo ? "stato-ok" : "stato-errore"}`}>
                  {u.accountAttivo ? "Attivo" : "Sospeso"}
                </span>
              </td>
              <td>
                <button type="button" onClick={() => cambiaStato(u)}>
                  {u.accountAttivo ? "Sospendi" : "Riattiva"}
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const CENTRO_MAPPA_BARI = [41.1171, 16.8719];

/**
 * OS-06 GestisciZoneNoFineCorsa: l'Operatore visualizza sulla mappa le zone
 * di divieto di fine corsa esistenti e ne disegna di nuove punto per punto
 * (come la ricerca per area di immobiliare.it): un solo pulsante "Inserisci
 * zona" attiva la modalita' di disegno, ogni click sulla mappa aggiunge un
 * vertice del perimetro, "Conferma zona" salva il poligono disegnato.
 */
function VistaZoneNoFineCorsa() {
  const [zone, setZone] = useState([]);
  const [disegnoAttivo, setDisegnoAttivo] = useState(false);
  const [punti, setPunti] = useState([]);
  const [errore, setErrore] = useState("");

  const carica = useCallback(() => { api.zoneNoFineCorsa().then(setZone); }, []);
  useEffect(() => { carica(); }, [carica]);

  function iniziaDisegno() {
    setDisegnoAttivo(true);
    setPunti([]);
    setErrore("");
  }

  function aggiungiPunto(latlng) {
    setPunti((precedenti) => [...precedenti, { lat: latlng.lat, lon: latlng.lng }]);
  }

  function annullaDisegno() {
    setDisegnoAttivo(false);
    setPunti([]);
    setErrore("");
  }

  async function confermaDisegno() {
    if (punti.length < 3) {
      setErrore("Servono almeno 3 punti per disegnare una zona");
      return;
    }
    try {
      await api.inserisciZonaNoFineCorsa(punti);
      annullaDisegno();
      carica();
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function elimina(idZona) {
    if (!window.confirm("Eliminare questa zona di divieto di fine corsa?")) return;
    await api.eliminaZonaNoFineCorsa(idZona);
    carica();
  }

  return (
    <div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <Mappa
          mezzi={[]}
          zoneNoFineCorsa={zone}
          centro={CENTRO_MAPPA_BARI}
          disegnoAttivo={disegnoAttivo}
          puntiDisegno={punti}
          onClickMappaVuota={aggiungiPunto}
          onEliminaZona={elimina}
        />
      </div>

      <div className="card barra-disegno-zona">
        {errore && <p className="errore">{errore}</p>}
        {!disegnoAttivo ? (
          <div className="contenitore-bottone-inserisci-zona">
            <button type="button" className="bottone-inserisci-zona" onClick={iniziaDisegno}>+ Inserisci zona</button>
          </div>
        ) : (
          <>
            <p className="vuoto" style={{ margin: 0 }}>
              Clicca sulla mappa per disegnare il perimetro ({punti.length} punti inseriti, ne servono almeno 3).
            </p>
            <div className="azioni-manutenzione">
              <button type="button" disabled={punti.length < 3} onClick={confermaDisegno}>Conferma zona</button>
              <button type="button" className="bottone-secondario" onClick={annullaDisegno}>Annulla</button>
            </div>
          </>
        )}
      </div>

      {!disegnoAttivo && <p className="vuoto">Clicca su una zona della mappa per eliminarla.</p>}

      <h3 className="titolo-sezione">Zone esistenti</h3>
      {zone.length === 0 ? (
        <p className="vuoto">Non ci sono zone di divieto di fine corsa.</p>
      ) : (
        <div className="elenco-manutenzioni">
          {zone.map((z) => (
            <div className="card riga-manutenzione" key={z.idZona}>
              <span className="tipologia-mezzo">Zona #{z.idZona}</span>
              <button type="button" className="bottone-pericolo" onClick={() => elimina(z.idZona)}>Elimina</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const ORE_ULTIMA_SETTIMANA = 24 * 7;

/**
 * OS-02 VisualizzaZoneIndisponibilitàMezzi: visualizza le zone urbane,
 * relative all'ultima settimana, ordinate in modo decrescente per numero
 * di ore in cui sono rimaste prive di mezzi disponibili.
 */
function VistaZoneIndisponibilitaMezzi() {
  const [zone, setZone] = useState([]);

  useEffect(() => { api.zoneIndisponibilita(ORE_ULTIMA_SETTIMANA).then(setZone); }, []);

  const massimo = Math.max(...zone.map((z) => z.oreIndisponibilita), 1);

  return (
    <div>
      <p className="vuoto">Dati relativi all'ultima settimana.</p>

      {zone.length === 0 ? (
        <p className="vuoto">Nessuna zona urbana disponibile.</p>
      ) : (
        <div className="elenco-manutenzioni">
          {zone.map((z) => (
            <div className="card riga-zona-indisponibilita" key={z.idZona}>
              <div className="riga-superiore-mezzo">
                <span className="tipologia-mezzo">{z.nome}</span>
                <span className="valore-ore-indisponibilita">{z.oreIndisponibilita} h</span>
              </div>
              <div className="barra-contenitore-mini">
                <div
                  className="barra-mini barra-indisponibilita"
                  style={{ width: `${(z.oreIndisponibilita / massimo) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const NAV = [
  { chiave: "dashboard", etichetta: "Dashboard", icona: "🏠" },
  { chiave: "monitoraFlotta", etichetta: "Monitora flotta", icona: "🛴" },
  { chiave: "elencoMezzi", etichetta: "Elenco mezzi", icona: "📋" },
  { chiave: "manutenzioni", etichetta: "Manutenzioni", icona: "🔧" },
  { chiave: "segnalazioniUtenti", etichetta: "Segnalazioni utenti", icona: "🚩" },
  { chiave: "utenti", etichetta: "Elenco utenti", icona: "👤" },
  { chiave: "zoneNoFineCorsa", etichetta: "Zone no fine corsa", icona: "🚫" },
  { chiave: "zoneIndisponibilita", etichetta: "Report zone\nindisponibilità mezzi", icona: "📉" },
];

const TITOLI_PAGINA = {
  monitoraFlotta: "Monitora flotta",
  elencoMezzi: "Elenco mezzi",
  manutenzioni: "Manutenzioni",
  segnalazioniUtenti: "Segnalazioni utenti",
  utenti: "Elenco utenti",
  zoneNoFineCorsa: "Zone no fine corsa",
  zoneIndisponibilita: "Report zone indisponibilità mezzi",
};

export default function App() {
  const [utente, setUtente] = useState(null);
  const [scheda, setScheda] = useState("dashboard");

  if (!utente) {
    return <LoginView onLogin={setUtente} />;
  }

  return (
    <div className="app">
      <aside className="barra-laterale">
        <div className="marchio">
          <p className="titolo">🛠️ GNAM</p>
          <p className="sottotitolo">Operatore del Servizio</p>
        </div>

        {NAV.map((n) => (
          <button
            key={n.chiave}
            className={`voce-nav ${scheda === n.chiave ? "attivo" : ""}`}
            onClick={() => setScheda(n.chiave)}
          >
            <span className="icona-nav">{n.icona}</span>
            {n.etichetta}
          </button>
        ))}

        <div className="piede-laterale">
          <div className="nome-utente">{utente.nome}</div>
          <div className="ruolo-utente">Operatore del Servizio</div>
        </div>
      </aside>

      <div className="area-contenuto">
        {scheda !== "dashboard" && (
          <div className="intestazione-pagina">
            <h2>{TITOLI_PAGINA[scheda]}</h2>
          </div>
        )}
        <main className="contenuto">
          {scheda === "dashboard" && <VistaDashboard utente={utente} onNaviga={setScheda} />}
          {scheda === "monitoraFlotta" && <VistaMonitoraFlotta />}
          {scheda === "elencoMezzi" && <VistaElencoMezzi />}
          {scheda === "manutenzioni" && <VistaManutenzioni />}
          {scheda === "segnalazioniUtenti" && <VistaSegnalazioniUtenti />}
          {scheda === "utenti" && <VistaElencoUtenti />}
          {scheda === "zoneNoFineCorsa" && <VistaZoneNoFineCorsa />}
          {scheda === "zoneIndisponibilita" && <VistaZoneIndisponibilitaMezzi />}
        </main>
      </div>
    </div>
  );
}
