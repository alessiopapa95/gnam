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

export const api = {
  login: (email, password) => richiesta("POST", "/login", { email, password }),
  dashboard: () => richiesta("GET", "/operatore/dashboard"),
  flotta: () => richiesta("GET", "/flotta"),
  zoneNoFineCorsa: () => richiesta("GET", "/zone/no-fine-corsa"),
  inserisciZonaNoFineCorsa: (punti) =>
    richiesta("POST", "/zone/no-fine-corsa", { punti }),
  eliminaZonaNoFineCorsa: (idZona) =>
    richiesta("DELETE", `/zone/no-fine-corsa/${idZona}`),
  manutenzioni: () => richiesta("GET", "/manutenzioni"),
  tipologieManutenzione: () => richiesta("GET", "/manutenzioni/tipologie"),
  segnalazioniPerManutenzione: () => richiesta("GET", "/segnalazioni"),
  segnalazioniUtenti: () => richiesta("GET", "/segnalazioni"),
  avanzaStatoSegnalazione: (idSegnalazione) =>
    richiesta("PUT", `/segnalazioni/${idSegnalazione}/avanza`),
  pianificaManutenzione: (idMezzo, tipo, data, descrizione) =>
    richiesta("POST", "/manutenzioni", { idMezzo, tipo, data, descrizione }),
  modificaManutenzione: (idManutenzione, campi) =>
    richiesta("PUT", `/manutenzioni/${idManutenzione}`, campi),
  eliminaManutenzione: (idManutenzione) =>
    richiesta("DELETE", `/manutenzioni/${idManutenzione}`),
  utenti: () => richiesta("GET", "/utenti"),
  cambiaStatoUtente: (idUtente) => richiesta("PUT", `/utenti/${idUtente}/stato`),
  elencoMezzi: () => richiesta("GET", "/operatore/mezzi"),
  aggiungiMezzo: (campi) => richiesta("POST", "/operatore/mezzi", campi),
  modificaMezzo: (idMezzo, campi) => richiesta("PUT", `/operatore/mezzi/${idMezzo}`, campi),
  bloccaSbloccaMezzo: (idMezzo) => richiesta("PUT", `/operatore/mezzi/${idMezzo}/blocco`),
  eliminaMezzo: (idMezzo) => richiesta("DELETE", `/operatore/mezzi/${idMezzo}`),
  zoneIndisponibilita: (tempo) => richiesta("GET", `/report/zone-indisponibilita?tempo=${tempo}`),
};
