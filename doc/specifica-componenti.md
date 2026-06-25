# Specifica delle componenti

Il sistema e diviso in tre layer. Ogni layer comunica solo con quello vicino, senza saltare livelli.

## Layer presentazione

Contiene le interfacce grafiche del sistema. Sono tre, una per ogni tipo di utente. Non contengono logica: servono solo a mostrare i dati e a raccogliere le azioni dell utente, che poi vengono inviate al server.

- ViewUtente: app mobile per iOS e Android fatta con React Native. L utente la usa per esplorare i mezzi disponibili, prenotare, avviare e terminare le corse.
- ViewOperatore: applicazione web fatta con React, usata dall operatore per controllare lo stato della flotta, gestire le manutenzioni e le segnalazioni.
- ViewPA: applicazione web fatta con React, riservata alla Pubblica Amministrazione, usata per consultare i report e le statistiche sul servizio.

## Layer business

E il cuore del sistema. Gira su un server ed e scritto in Python 3 con il framework FastAPI. Contiene tre componenti.

- Web Server: e la porta di ingresso del backend. Riceve le richieste dei client tramite FastAPI e le inoltra al Controller. Espone l interfaccia IWebServer verso i client.
- Controller: riceve le richieste dal Web Server e contiene la logica del sistema. E diviso in moduli di profilo (ControllerUtente, ControllerOperatore, ControllerPA), che smistano le richieste, e in moduli funzionali (GestioneAccount, GestionePrenotazioni, GestioneCorse, GestioneFlotta, GestioneMappe, GestioneManutenzione, GestioneReport, GestioneSegnalazioni, GestioneStatistiche), che contengono la logica vera e propria.
- Model: contiene le classi Python che rappresentano le entita del sistema: Utente, Mezzo, Prenotazione, Corsa, Tariffa, Manutenzione, Segnalazione, Promozione, EventoTelemetria, ZonaUrbana, ZonaNoFineCorsa, FAQ, ContattiServizio, Badge, Statistica, Coordinate. Il Model non sa come vengono mostrati i dati, si occupa solo di rappresentarli e salvarli.

La gestione del pagamento e interamente esterna, quindi non esistono una componente GestionePagamenti ne una classe Pagamento. Quando una corsa viene conclusa, e GestioneCorse a contattare il sistema di pagamento esterno.

## Layer repository

Si occupa di salvare e recuperare i dati in modo permanente. Contiene il DBMS. Il Model comunica con il database tramite la libreria SQLAlchemy, che traduce le operazioni sugli oggetti Python in istruzioni SQL. In fase di sviluppo si usa SQLite, in produzione e previsto PostgreSQL. Grazie a SQLAlchemy si puo passare da uno all altro senza modificare il codice.

## Servizi esterni

Il backend si appoggia a tre servizi esterni, ognuno raggiunto tramite una sua interfaccia.

- ServizioMappe: fornisce i dati cartografici e geografici. Viene usato per mostrare la mappa e per i calcoli sulle zone.
- SistemaPagamento: gestisce i pagamenti elettronici. Il backend gli invia una richiesta di addebito e riceve l esito. Tutta la parte di pagamento e esterna e non viene gestita dal nostro sistema.
- ServizioGeolocalizzazione: invia la posizione dei mezzi ogni 5 minuti. I dati vengono salvati come EventoTelemetria nel Model e servono per il monitoraggio della flotta.
