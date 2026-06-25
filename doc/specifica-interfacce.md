# Specifica delle interfacce

I layer e i servizi comunicano tra loro tramite interfacce. Un interfaccia indica cosa si puo chiedere a una componente e cosa si riceve in risposta, senza mostrare come funziona al suo interno. In questo modo una componente puo essere modificata o sostituita senza impattare le altre.

## IWebServer (REST API, HTTPS)

E l interfaccia esposta dal Web Server verso i client. I tre client chiamano gli endpoint REST resi disponibili da FastAPI e ricevono la risposta in formato JSON. La risposta contiene i dati che la View mostra poi sullo schermo.

| Metodo | Endpoint REST | Classe sorgente | Classe destinazione |
|---|---|---|---|
| autenticaUtente(): boolean | POST /login | ViewUtente | Web Server |
| avviaEsplorazione(lat, lon): Mezzo[] | GET /mezzi | ViewUtente | Web Server |
| gestisciPrenotazione(idMezzo): Prenotazione | POST /prenotazioni | ViewUtente | Web Server |
| gestisciAnnullaPrenotazione(idPrenotazione): boolean | DELETE /prenotazioni/{id} | ViewUtente | Web Server |
| avviaCorsa(idMezzo): Corsa | POST /corse | ViewUtente | Web Server |
| terminaCorsa(idCorsa): Corsa | POST /corse/{id}/fine | ViewUtente | Web Server |
| gestisciPagamento(tipo): boolean | POST /corse/{id}/pagamento | ViewUtente | Web Server |
| gestisciApplicaPromozione(importoBase, codicePromo): double | POST /promozioni/applica | ViewUtente | Web Server |
| visualizzaTariffe(): Tariffa[] | GET /tariffe | ViewUtente | Web Server |
| visualizzaStoricoCorse(): Corsa[] | GET /corse | ViewUtente | Web Server |
| visualizzaStatistiche(): Statistica | GET /statistiche | ViewUtente | Web Server |
| avviaAssistenza(): FAQ[] | GET /faq | ViewUtente | Web Server |
| inviaSegnalazione(idMezzo, tipologiaGuasto, descrizione): boolean | POST /segnalazioni | ViewUtente | Web Server |
| avviaDashboard(): DashboardOperatore | GET /operatore/dashboard | ViewOperatore | Web Server |
| monitoraFlotta(): Mezzo[] | GET /flotta | ViewOperatore | Web Server |
| visualizzaZoneIndisponibilita(): list | GET /zone/indisponibili | ViewOperatore | Web Server |
| gestisciManutenzioni(): Manutenzione[] | GET /manutenzioni | ViewOperatore | Web Server |
| avviaPianificazione(idMezzo): Mezzo | GET /mezzi/{id} | ViewOperatore | Web Server |
| pianificaManutenzione(idMezzo, tipo, data): boolean | POST /manutenzioni | ViewOperatore | Web Server |
| avviaDashboard(): DashboardPA | GET /pa/dashboard | ViewPA | Web Server |
| visualizzaZonePerCorse(): list | GET /report/zone-corse | ViewPA | Web Server |
| visualizzaTotaleKm(): double | GET /report/totale-km | ViewPA | Web Server |
| visualizzaCorseGiornaliere(): list | GET /report/corse-giornaliere | ViewPA | Web Server |
| visualizzaStatoValiditaFlotta(): list | GET /report/validita-flotta | ViewPA | Web Server |

## IController

E l interfaccia interna tra il Web Server e il Controller. Il Web Server riceve la richiesta dal client e la inoltra al controller di profilo competente. Espone le stesse operazioni di IWebServer.

| Operazioni inoltrate | Classe sorgente | Classe destinazione |
|---|---|---|
| operazioni utente: login, esplora mezzi, prenota, avvia e termina corsa, pagamento, promozione, tariffe, storico, statistiche, assistenza, segnalazione | Web Server | ControllerUtente |
| operazioni operatore: dashboard, monitoraggio flotta, zone indisponibili, manutenzioni, pianificazione manutenzione | Web Server | ControllerOperatore |
| operazioni PA: dashboard, zone per corse, totale km, corse giornaliere, validita flotta | Web Server | ControllerPA |

## IModel

E l interfaccia tra il Controller e il Model.

| Metodo | Classe sorgente | Classe destinazione |
|---|---|---|
| registraUtente(): boolean | GestioneAccount | Utente |
| validaDati(): boolean | GestioneAccount | Utente |
| validaCredenziali(): boolean | GestioneAccount | Utente |
| esisteEmail(): boolean | GestioneAccount | Utente |
| verificaRuolo(): string | GestioneAccount | Utente |
| trovaPerEmail(): boolean | GestioneAccount | Utente |
| getIdUtente(): int | GestioneAccount | Utente |
| getContatti(): ContattiServizio | GestioneAccount | ContattiServizio |
| getIdFAQ(): int | GestioneAccount | FAQ |
| creaPrenotazione(idMezzo): boolean | GestionePrenotazioni | Prenotazione |
| annullaPrenotazione(idPrenotazione): boolean | GestionePrenotazioni | Prenotazione |
| verificaPrenotazioneAttiva(idMezzo): boolean | GestionePrenotazioni | Prenotazione |
| isScaduta(idPrenotazione): boolean | GestionePrenotazioni | Prenotazione |
| getIdPrenotazione(): int | GestionePrenotazioni | Prenotazione |
| creaCorsa(idMezzo): boolean | GestioneCorse | Corsa |
| calcolaTotale(durata, tipologia): double | GestioneCorse | Corsa |
| concludiCorsa(idCorsa): int | GestioneCorse | Corsa |
| getCorseComplete(): Corsa[] | GestioneCorse | Corsa |
| getCorseSingola(): Corsa | GestioneCorse | Corsa |
| getIdCorsa(): int | GestioneCorse | Corsa |
| getTariffe(): list | GestioneCorse | Tariffa |
| isValido(codicePromo): boolean | GestioneCorse | Promozione |
| trovaCodice(codicePromo): boolean | GestioneCorse | Promozione |
| getPercentuale(): int | GestioneCorse | Promozione |
| filtraPerStato() | GestioneFlotta | Mezzo |
| getTuttiMezzi(): list | GestioneFlotta | Mezzo |
| isDisponibile(): boolean | GestioneFlotta | Mezzo |
| getTipologia(): string | GestioneFlotta | Mezzo |
| getLivelloCaricaResidua(): int | GestioneFlotta | Mezzo |
| getTuttiMezziConValidita(): list | GestioneFlotta | Mezzo |
| getOrariByIdMezzo(idMezzo): list | GestioneFlotta | Mezzo |
| visualizzaManutenzioni(): list | GestioneManutenzione | Manutenzione |
| getManutenzioniPianificate(): Manutenzione[] | GestioneManutenzione | Manutenzione |
| getStoricoInterventi(): Manutenzione[] | GestioneManutenzione | Manutenzione |
| getMezzoDaManutenere(): Mezzo[] | GestioneManutenzione | Mezzo |
| getProssimeManutenzioni(): Manutenzione[] | GestioneManutenzione | Manutenzione |
| getZonePerCorse(): list | GestioneReport | ZonaUrbana |
| getTotaleKmPerTipologia(): list | GestioneReport | Corsa |
| getCorseGiornaliere(): list | GestioneReport | Corsa |
| getCaricoOperativoFlotta(): list | GestioneReport | Mezzo |
| getZoneIndisponibilita(): list | GestioneReport | ZonaUrbana |
| getStatoValiditaFlotta(): list | GestioneReport | Mezzo |
| getEventiUltimi30Giorni(): EventoTelemetria[] | GestioneReport | EventoTelemetria |
| getTipologieGuasti(): list | GestioneSegnalazioni | Segnalazione |
| creaSegnalazione(idMezzo, tipologia, descrizione): Segnalazione | GestioneSegnalazioni | Segnalazione |
| getIdSegnalazione(): int | GestioneSegnalazioni | Segnalazione |
| getStatisticheUtente(idUtente): Statistica | GestioneStatistiche | Statistica |
| getBadge(): Badge[] | GestioneStatistiche | Badge |

## IPersistenza (SQL)

E l interfaccia tra il Model e il database. Permette di cambiare il motore del database, da SQLite a PostgreSQL, senza modificare il Model.

| Metodo | Classe sorgente | Classe destinazione |
|---|---|---|
| salva() | Utente | DBMS |
| salva() | Prenotazione | DBMS |
| salva() | Corsa | DBMS |
| salva() | Mezzo | DBMS |
| salva() | Segnalazione | DBMS |
| salva() | Manutenzione | DBMS |
| salva() | EventoTelemetria | DBMS |
| cambiaStato(nuovoStato) | Mezzo | DBMS |
| cambiaStato(nuovoStato) | Prenotazione | DBMS |
| annulla() | Prenotazione | DBMS |
| converti() | Prenotazione | DBMS |
| aggiornaPosizioneCorrente(lat, lon) | Mezzo | DBMS |

## IMappe

E l interfaccia verso il servizio cartografico esterno. Viene usata per ottenere la mappa e i dati geografici a partire dai punti forniti. In sviluppo va trattata come stub.

| Metodo | Classe sorgente | Classe destinazione |
|---|---|---|
| componMappa(latCentro, lonCentro, mezzi): mappa | GestioneMappe | ServizioMappe |
| calcolaDistanza(lat1, lon1, lat2, lon2): int | GestioneMappe | ServizioMappe |
| verificaZonaConsentita(lat, lon): boolean | GestioneMappe | ServizioMappe |
| getZoneNoFineCorsa(): ZonaNoFineCorsa[] | GestioneMappe | ServizioMappe |
| cercaMezziPrenotabili(lat, lon, raggio): Mezzo[] | GestioneFlotta | ServizioMappe |

## IPagamento

E l interfaccia verso il sistema di pagamento esterno. Il backend invia una richiesta di addebito e riceve l esito. La gestione del pagamento e interamente esterna. In sviluppo va trattata come stub che restituisce un esito di successo.

| Metodo | Classe sorgente | Classe destinazione |
|---|---|---|
| processaPagamento(importo): boolean | GestioneCorse | SistemaPagamento |

## ITelemetria

E l interfaccia verso il servizio di geolocalizzazione esterno. E il servizio a chiamare il backend, inviando la posizione dei mezzi ogni 5 minuti. Le chiamate arrivano al Web Server e vengono poi passate al Controller, che salva i dati come EventoTelemetria. In sviluppo va simulata con uno stub che genera posizioni finte.

| Metodo | Classe sorgente | Classe destinazione |
|---|---|---|
| aggiornaPosizioneFlotta() | ServizioGeolocalizzazione | GestioneFlotta |
| aggiornaPosizioneCorrente(lat, lon) | ServizioGeolocalizzazione | Mezzo |
| getEventiUltimi(): EventoTelemetria[] | ServizioGeolocalizzazione | EventoTelemetria |
