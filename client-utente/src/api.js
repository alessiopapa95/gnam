import Constants from "expo-constants";

// L'IP del Mac che esegue il backend viene rilevato automaticamente dalla
// stessa connessione che Expo Go usa per scaricare il codice (hostUri, es.
// "10.29.228.3:8081"): cosi' non va piu' aggiornato a mano quando cambi
// rete. HOST_MANUALE resta solo come ripiego, usato se per qualche motivo
// l'auto-rilevamento non funziona (es. build di produzione).
const HOST_MANUALE = "10.29.228.3";

function rilevaHost() {
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const ip = hostUri?.split(":")?.[0];
  return ip || HOST_MANUALE;
}

export const API_BASE_URL = `http://${rilevaHost()}:8000`;

async function richiesta(metodo, path, body) {
  const opzioni = {
    method: metodo,
    headers: { "Content-Type": "application/json" },
  };
  if (body !== undefined) {
    opzioni.body = JSON.stringify(body);
  }
  const risposta = await fetch(`${API_BASE_URL}${path}`, opzioni);
  const dati = await risposta.json().catch(() => null);
  if (!risposta.ok) {
    const messaggio = (dati && dati.detail) || `Errore ${risposta.status}`;
    throw new Error(messaggio);
  }
  return dati;
}

export const api = {
  login: (email, password) => richiesta("POST", "/login", { email, password }),
  registrazione: (nome, email, password) =>
    richiesta("POST", "/registrazione", { nome, email, password }),
  esploraMezzi: (lat, lon) => richiesta("GET", `/mezzi?lat=${lat}&lon=${lon}`),
  dettaglioMezzo: (id) => richiesta("GET", `/mezzi/${id}`),
  zoneNoFineCorsa: () => richiesta("GET", "/zone/no-fine-corsa"),
  creaPrenotazione: (idUtente, idMezzo) =>
    richiesta("POST", "/prenotazioni", { idUtente, idMezzo }),
  annullaPrenotazione: (id) => richiesta("DELETE", `/prenotazioni/${id}`),
  avviaCorsa: (idUtente, idMezzo) => richiesta("POST", "/corse", { idUtente, idMezzo }),
  terminaCorsa: (idCorsa) => richiesta("POST", `/corse/${idCorsa}/fine`),
  pagaCorsa: (idCorsa, tipo, importo) =>
    richiesta("POST", `/corse/${idCorsa}/pagamento`, { tipo, importo }),
  storicoCorse: (idUtente) => richiesta("GET", `/corse?idUtente=${idUtente}`),
  tariffe: () => richiesta("GET", "/tariffe"),
  applicaPromozione: (importoBase, codicePromo) =>
    richiesta("POST", "/promozioni/applica", { importoBase, codicePromo }),
  faq: () => richiesta("GET", "/faq"),
  contatti: () => richiesta("GET", "/contatti"),
  inviaSegnalazione: (idMezzo, tipologiaGuasto, descrizione) =>
    richiesta("POST", "/segnalazioni", { idMezzo, tipologiaGuasto, descrizione }),
  tipologieGuasto: () => richiesta("GET", "/segnalazioni/tipologie"),
  statistiche: (idUtente) => richiesta("GET", `/statistiche?idUtente=${idUtente}`),
  // SOLO sviluppo/test: riporta il database allo stato iniziale del seed.
  resetDemo: () => richiesta("POST", "/dev/reset-demo"),
};
