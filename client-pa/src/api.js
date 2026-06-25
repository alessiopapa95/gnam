const API_BASE_URL = "http://localhost:8000";

async function richiesta(metodo, path, body) {
  const opzioni = { method: metodo, headers: { "Content-Type": "application/json" } };
  if (body !== undefined) opzioni.body = JSON.stringify(body);
  const risposta = await fetch(`${API_BASE_URL}${path}`, opzioni);
  const dati = await risposta.json().catch(() => null);
  if (!risposta.ok) {
    throw new Error((dati && dati.detail) || `Errore ${risposta.status}`);
  }
  return dati;
}

function querystringPeriodo(periodo) {
  if (!periodo || (!periodo.dataInizio && !periodo.dataFine)) return "";
  const parametri = new URLSearchParams();
  if (periodo.dataInizio) parametri.set("dataInizio", periodo.dataInizio);
  if (periodo.dataFine) parametri.set("dataFine", periodo.dataFine);
  return `?${parametri.toString()}`;
}

export const api = {
  login: (email, password) => richiesta("POST", "/login", { email, password }),
  dashboard: () => richiesta("GET", "/pa/dashboard"),
  zoneCorse: (periodo) => richiesta("GET", `/report/zone-corse${querystringPeriodo(periodo)}`),
  totaleKm: (periodo) => richiesta("GET", `/report/totale-km${querystringPeriodo(periodo)}`),
  corseGiornaliere: (periodo) => richiesta("GET", `/report/corse-giornaliere${querystringPeriodo(periodo)}`),
  validitaFlotta: () => richiesta("GET", "/report/validita-flotta"),
};
