/**
 * Selettore di periodo "Da / A": due campi data con calendario nativo del
 * browser. Selezionando un giorno il valore si aggiorna automaticamente e
 * il report si ricarica filtrato su quel periodo.
 */
export default function SelettorePeriodo({ dataInizio, dataFine, onCambia, onReset }) {
  return (
    <div className="selettore-periodo">
      <label>
        Da
        <input
          type="date"
          value={dataInizio || ""}
          max={dataFine || undefined}
          onChange={(e) => onCambia({ dataInizio: e.target.value, dataFine })}
        />
      </label>
      <label>
        A
        <input
          type="date"
          value={dataFine || ""}
          min={dataInizio || undefined}
          onChange={(e) => onCambia({ dataInizio, dataFine: e.target.value })}
        />
      </label>
      {(dataInizio || dataFine) && (
        <button type="button" className="bottone-reset-periodo" onClick={onReset}>
          Azzera periodo
        </button>
      )}
    </div>
  );
}
