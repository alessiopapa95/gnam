import { useEffect, useState } from "react";
import "./App.css";
import { ATTORI, VOCI } from "./dati";

function Sidebar({ selezionato, onSeleziona }) {
  return (
    <aside className="barra-laterale">
      <div className="marchio">
        <p className="titolo">🔗 GNAM</p>
        <p className="sottotitolo">Matrice di tracciabilità</p>
      </div>
      {Object.entries(ATTORI).map(([chiaveAttore, info]) => (
        <div className="gruppo-attore" key={chiaveAttore}>
          <p className="etichetta-gruppo" style={{ color: info.colore }}>{info.etichetta}</p>
          {VOCI.filter((v) => v.attore === chiaveAttore).map((v) => (
            <button
              key={v.requisito}
              className={`voce-requisito ${selezionato?.requisito === v.requisito ? "attivo" : ""}`}
              style={selezionato?.requisito === v.requisito ? { borderColor: info.colore, background: info.colore + "18" } : undefined}
              onClick={() => onSeleziona(v)}
            >
              <span className="codice-requisito">{v.requisito}</span>
              <span className="nome-caso-uso">{v.casoUso.nome}</span>
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}

function Freccia() {
  return <div className="freccia-flusso">▼</div>;
}

function BoxClasse({ tipo, nome }) {
  return (
    <div className={`box-classe box-${tipo.replace(/\s/g, "")}`}>
      <span className="stereotipo-classe">«{tipo}»</span>
      <span className="nome-classe">{nome}</span>
    </div>
  );
}

function SchemaClassi({ voce }) {
  return (
    <div className="schema-classi">
      <div className="livello-schema">
        <BoxClasse tipo="Controller" nome={voce.controller} />
      </div>
      {voce.moduli.length > 0 && (
        <>
          <Freccia />
          <div className="livello-schema">
            {voce.moduli.map((m) => <BoxClasse key={m} tipo="Modulo" nome={m} />)}
          </div>
        </>
      )}
      <Freccia />
      <div className="livello-schema">
        {voce.model.map((m) => <BoxClasse key={m} tipo="Model" nome={m} />)}
      </div>
      {voce.servizi.length > 0 && (
        <div className="riga-servizi">
          <span className="etichetta-servizi">Servizi esterni coinvolti:</span>
          {voce.servizi.map((s) => <BoxClasse key={s} tipo="Black box" nome={s} />)}
        </div>
      )}
    </div>
  );
}

function SelettoreDiagrammi({ diagrammi }) {
  const [indice, setIndice] = useState(0);
  useEffect(() => setIndice(0), [diagrammi]);
  const scelto = diagrammi[indice];
  return (
    <>
      {diagrammi.length > 1 && (
        <div className="selettore-diagrammi">
          {diagrammi.map((d, i) => (
            <button
              key={d.file}
              className={`pillola-diagramma ${i === indice ? "attiva" : ""}`}
              onClick={() => setIndice(i)}
            >
              {d.etichetta}
            </button>
          ))}
        </div>
      )}
      <a href={`/diagrammi/${scelto.file}`} target="_blank" rel="noreferrer">
        <img className="immagine-sequenza" src={`/diagrammi/${scelto.file}`} alt={scelto.etichetta} />
      </a>
      <p className="suggerimento-zoom">Clicca per aprire a piena dimensione.</p>
    </>
  );
}

function VistaFlusso({ voce }) {
  const info = ATTORI[voce.attore];
  return (
    <div className="vista-flusso">
      <div className="intestazione-flusso" style={{ borderColor: info.colore }}>
        <span className="badge-attore" style={{ background: info.colore }}>{info.etichetta}</span>
        <h2>{voce.requisito}</h2>
      </div>

      <div className="card-step">
        <p className="etichetta-step">1 · Requisito</p>
        <p className="testo-step">{voce.testoRequisito}</p>
      </div>

      <Freccia />

      <div className="card-step">
        <p className="etichetta-step">2 · Caso d'uso</p>
        <p className="titolo-step">{voce.casoUso.id} — {voce.casoUso.nome}</p>
        <p className="testo-step">{voce.descrizioneCasoUso}</p>
      </div>

      <Freccia />

      <div className="card-step">
        <p className="etichetta-step">3 · Classi coinvolte (diagramma delle classi)</p>
        <SchemaClassi voce={voce} />
      </div>

      <Freccia />

      <div className="card-step">
        <p className="etichetta-step">
          4 · Diagramma di sequenza
          {voce.casoUso.diagrammi.length > 1 && (
            <span className="conteggio-diagrammi"> ({voce.casoUso.diagrammi.length} scenari)</span>
          )}
        </p>
        <SelettoreDiagrammi diagrammi={voce.casoUso.diagrammi} />
      </div>

      <Freccia />

      <div className="card-step">
        <p className="etichetta-step">5 · Implementato in</p>
        <div className="riga-chip">
          {voce.implementazione.frontend.map((f) => <span className="chip chip-frontend" key={f}>{f}</span>)}
        </div>
        <div className="riga-chip">
          {voce.implementazione.endpoint.map((e) => <span className="chip chip-endpoint" key={e}>{e}</span>)}
        </div>
      </div>

      {voce.nota && (
        <div className="nota-incongruenza">
          ⚠️ {voce.nota}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [selezionato, setSelezionato] = useState(VOCI[0]);

  return (
    <div className="app">
      <Sidebar selezionato={selezionato} onSeleziona={setSelezionato} />
      <main className="area-contenuto">
        <VistaFlusso voce={selezionato} />
      </main>
    </div>
  );
}
