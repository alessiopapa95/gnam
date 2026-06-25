import { useState, useEffect } from "react";
import "./App.css";
import { api } from "./api";
import Mappa from "./Mappa";
import SelettorePeriodo from "./SelettorePeriodo";

function usePeriodo() {
  const [periodo, setPeriodo] = useState({ dataInizio: "", dataFine: "" });
  return {
    periodo,
    onCambia: setPeriodo,
    onReset: () => setPeriodo({ dataInizio: "", dataFine: "" }),
  };
}

function LoginView({ onLogin }) {
  const [email, setEmail] = useState("sindaco@zootropolis.city");
  const [password, setPassword] = useState("password123");
  const [errore, setErrore] = useState("");

  async function gestisciInvio(e) {
    e.preventDefault();
    setErrore("");
    try {
      const utente = await api.login(email, password);
      if (utente.ruolo !== "pa") {
        setErrore("Questo account non ha il ruolo di Pubblica Amministrazione");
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
        <h1>🏛️ GNAM</h1>
        <p className="sottotitolo">Pannello Pubblica Amministrazione</p>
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

const TIPOLOGIE_MEZZO = [
  { chiave: "bici", etichetta: "Bici", colore: "#16a34a", icona: "🚲" },
  { chiave: "monopattino", etichetta: "Monopattino", colore: "#2563eb", icona: "🛴" },
  { chiave: "scooter", etichetta: "Scooter", colore: "#ea580c", icona: "🛵" },
  { chiave: "auto", etichetta: "Auto", colore: "#dc2626", icona: "🚗" },
];

function LegendaTipologie() {
  return (
    <div className="legenda-tipologie">
      {TIPOLOGIE_MEZZO.map((t) => (
        <div className="voce-legenda" key={t.chiave}>
          <span className="puntino-legenda" style={{ backgroundColor: t.colore }} />
          {t.icona} {t.etichetta}
        </div>
      ))}
    </div>
  );
}

function GraficoCorseGiornaliere({ dati }) {
  const massimo = Math.max(
    ...dati.flatMap((d) => TIPOLOGIE_MEZZO.map((t) => d[t.chiave] || 0)),
    1
  );

  if (dati.length === 0) {
    return (
      <div className="grafico">
        <p className="vuoto">Nessun dato disponibile.</p>
      </div>
    );
  }

  return (
    <div>
      <LegendaTipologie />
      <div className="griglia-giorni">
        {dati.map((giorno) => (
          <div className="card-giorno" key={giorno.data}>
            <div className="intestazione-giorno">
              <span className="data-giorno">{giorno.data}</span>
              <span className="totale-giorno">{giorno.numeroCorse} corse</span>
            </div>
            {TIPOLOGIE_MEZZO.map((t) => (
              <div className="barra-riga-mini" key={t.chiave}>
                <span className="barra-etichetta-mini">{t.icona}</span>
                <div className="barra-contenitore-mini">
                  <div
                    className="barra-mini"
                    style={{
                      width: `${((giorno[t.chiave] || 0) / massimo) * 100}%`,
                      backgroundColor: t.colore,
                    }}
                  />
                </div>
                <span className="barra-valore-mini">{giorno[t.chiave] || 0}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function GraficoBarre({ dati, etichettaChiave, valoreChiave, unita }) {
  const massimo = Math.max(...dati.map((d) => d[valoreChiave]), 1);
  return (
    <div className="grafico">
      {dati.map((d, i) => (
        <div className="barra-riga" key={i}>
          <span className="barra-etichetta">{d[etichettaChiave]}</span>
          <div className="barra-contenitore">
            <div className="barra" style={{ width: `${(d[valoreChiave] / massimo) * 100}%` }} />
          </div>
          <span className="barra-valore">{d[valoreChiave]} {unita}</span>
        </div>
      ))}
      {dati.length === 0 && <p className="vuoto">Nessun dato disponibile.</p>}
    </div>
  );
}

const SEZIONI = [
  {
    chiave: "zonePerCorse",
    titolo: "Corse per zona",
    descrizione: "Distribuzione geografica delle corse effettuate in citta'",
    icona: "🗺️",
  },
  {
    chiave: "totaleKm",
    titolo: "Totale km per tipologia",
    descrizione: "Chilometri complessivi percorsi da bici, monopattini, scooter e auto",
    icona: "📏",
  },
  {
    chiave: "corseGiornaliere",
    titolo: "Corse giornaliere",
    descrizione: "Andamento del numero di corse completate giorno per giorno",
    icona: "📅",
  },
  {
    chiave: "validitaFlotta",
    titolo: "Validita' della flotta",
    descrizione: "Stato di assicurazione, revisione e omologazione di ogni mezzo",
    icona: "🛠️",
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
            <div className="vai-riquadro">Vai al report →</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function VistaZonePerCorse() {
  const [dati, setDati] = useState([]);
  const { periodo, onCambia, onReset } = usePeriodo();
  useEffect(() => { api.zoneCorse(periodo).then(setDati); }, [periodo]);
  return (
    <div>
      <SelettorePeriodo {...periodo} onCambia={onCambia} onReset={onReset} />
      <GraficoBarre dati={dati} etichettaChiave="nome" valoreChiave="numeroCorse" unita="corse" />
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <Mappa zone={dati} />
      </div>
    </div>
  );
}

function VistaTotaleKm() {
  const [dati, setDati] = useState([]);
  const { periodo, onCambia, onReset } = usePeriodo();
  useEffect(() => { api.totaleKm(periodo).then(setDati); }, [periodo]);
  return (
    <div>
      <SelettorePeriodo {...periodo} onCambia={onCambia} onReset={onReset} />
      <GraficoBarre dati={dati} etichettaChiave="tipologia" valoreChiave="totaleKm" unita="km" />
    </div>
  );
}

function VistaCorseGiornaliere() {
  const [dati, setDati] = useState([]);
  const { periodo, onCambia, onReset } = usePeriodo();
  useEffect(() => { api.corseGiornaliere(periodo).then(setDati); }, [periodo]);
  return (
    <div>
      <SelettorePeriodo {...periodo} onCambia={onCambia} onReset={onReset} />
      <GraficoCorseGiornaliere dati={dati} />
    </div>
  );
}

function VistaValiditaFlotta() {
  const [dati, setDati] = useState([]);
  useEffect(() => { api.validitaFlotta().then(setDati); }, []);
  return (
    <table className="tabella">
      <thead>
        <tr><th>ID mezzo</th><th>Tipologia</th><th>Stato</th><th>Scadenze non valide</th></tr>
      </thead>
      <tbody>
        {dati.map((m) => (
          <tr key={m.idMezzo}>
            <td>{m.idMezzo}</td>
            <td>{m.tipologia}</td>
            <td>
              <span className={`stato ${m.valido ? "stato-ok" : "stato-errore"}`}>
                {m.valido ? "Efficiente" : "Non efficiente"}
              </span>
            </td>
            <td>{m.scadenzeNonValide.join(", ") || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const NAV = [
  { chiave: "dashboard", etichetta: "Dashboard", icona: "🏠" },
  { chiave: "zonePerCorse", etichetta: "Corse per zona", icona: "🗺️" },
  { chiave: "totaleKm", etichetta: "Totale km", icona: "📏" },
  { chiave: "corseGiornaliere", etichetta: "Corse giornaliere", icona: "📅" },
  { chiave: "validitaFlotta", etichetta: "Validita' flotta", icona: "🛠️" },
];

const TITOLI_PAGINA = {
  zonePerCorse: "Corse per zona",
  totaleKm: "Totale km per tipologia",
  corseGiornaliere: "Corse giornaliere",
  validitaFlotta: "Validita' della flotta",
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
          <p className="titolo">🏛️ GNAM</p>
          <p className="sottotitolo">Pubblica Amministrazione</p>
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
          <div className="ruolo-utente">Pubblica Amministrazione</div>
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
          {scheda === "zonePerCorse" && <VistaZonePerCorse />}
          {scheda === "totaleKm" && <VistaTotaleKm />}
          {scheda === "corseGiornaliere" && <VistaCorseGiornaliere />}
          {scheda === "validitaFlotta" && <VistaValiditaFlotta />}
        </main>
      </div>
    </div>
  );
}
