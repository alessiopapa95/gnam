# GNAM - Istruzioni per lo sviluppo

GNAM e una piattaforma di mobilita condivisa (vehicle sharing) ambientata nella citta di Zootropolis. Serve tre tipi di attori: Utente, Operatore del servizio e Pubblica Amministrazione (PA).

Questo file contiene le regole di base del progetto. Vanno rispettate in tutto il codice generato. La documentazione di dettaglio e nella cartella `docs/`.

## Stack tecnologico

- Backend: Python 3 con FastAPI
- Persistenza: SQLAlchemy come ORM, SQLite in sviluppo e PostgreSQL in produzione
- Client utente: React Native (app mobile iOS e Android)
- Client operatore: React (web app)
- Client PA: React (web app)
- Mappe lato client: react-native-maps sul mobile, Leaflet con OpenStreetMap sul web

## Architettura

Il sistema e a tre tier. Ogni tier comunica solo con quello adiacente.

```
Presentation tier   ViewUtente (React Native) / ViewOperatore (React) / ViewPA (React)
                          |  IWebServer (REST API, HTTPS, JSON)
Business tier        Web Server (FastAPI)
                          |  IController (interno)
                     Controller (controller di profilo + moduli funzionali)
                          |  IModel
                     Model (entita del dominio)
                          |  IPersistenza (SQLAlchemy)
Resource tier        DBMS (SQLite / PostgreSQL)
```

Il flusso di una richiesta e sempre: il client chiama un endpoint REST sul Web Server, il Web Server instrada al controller di profilo, il controller usa i moduli funzionali e il Model, il Model legge o scrive sul database, e la risposta torna indietro come JSON. Il client riceve il JSON e aggiorna la propria interfaccia.

## Regole architetturali (da rispettare sempre)

1. Il Web Server (FastAPI) e solo il punto di ingresso. Riceve le richieste HTTP, valida l input di base e instrada al controller giusto. Non contiene logica di business.
2. La logica di business sta nei moduli del Controller. Nessuna logica nel Web Server e nessuna logica nel Model.
3. Il Model rappresenta e salva i dati. Tutte le query SQL passano dal Model tramite SQLAlchemy. Non scrivere SQL fuori dal Model.
4. Il backend non chiama mai i client. La comunicazione e sempre client -> server (richiesta) e server -> client (risposta JSON). Non esiste un interfaccia che parte dal server verso la View.
5. I nomi delle classi nel codice devono essere identici a quelli del diagramma delle classi e delle specifiche. Non inventare nomi nuovi.

## Servizi esterni (da trattare come mock o stub)

Pagamento, mappe e geolocalizzazione sono servizi esterni black box. In fase di sviluppo NON integrare servizi reali: crea degli stub che rispettano l interfaccia e restituiscono un esito finto.

- SistemaPagamento (interfaccia IPagamento): chiamato da GestioneCorse. Lo stub riceve un importo e restituisce un esito di successo.
- ServizioMappe (interfaccia IMappe): nel modello documentale e collegato al business, ma nel codice reale le mappe le disegna il client. Lato backend basta restituire le coordinate dei mezzi e delle zone.
- ServizioGeolocalizzazione (interfaccia ITelemetria): e il servizio a chiamare il backend, inviando la posizione dei mezzi ogni 5 minuti. Simula questo push con uno stub o un endpoint dedicato che genera posizioni finte.

## Classi del Model (16)

Utente, Mezzo, Prenotazione, Corsa, Tariffa, Manutenzione, Segnalazione, Promozione, EventoTelemetria, ZonaUrbana, ZonaNoFineCorsa, FAQ, ContattiServizio, Badge, Statistica, Coordinate.

Non esiste una classe Pagamento: l esito del pagamento e gestito dal flusso della corsa.

## Moduli del Controller

Controller di profilo: ControllerUtente, ControllerOperatore, ControllerPA.

Moduli funzionali: GestioneAccount, GestionePrenotazioni, GestioneCorse, GestioneFlotta, GestioneMappe, GestioneManutenzione, GestioneReport, GestioneSegnalazioni, GestioneStatistiche.

Non esiste un modulo GestionePagamenti: la chiamata al pagamento parte da GestioneCorse.

## Interfacce

IWebServer (REST, client verso Web Server), IController (Web Server verso Controller), IModel (Controller verso Model), IPersistenza (Model verso DBMS), IMappe, IPagamento, ITelemetria (verso i servizi esterni). Dettaglio dei metodi in `docs/specifica-interfacce.md`. Endpoint REST in `docs/endpoint-rest.md`.

## Ordine di sviluppo consigliato

Non generare tutto in una volta. Procedi a fasi e verifica che ogni fase funzioni prima della successiva.

1. Model: le 16 entita come classi SQLAlchemy, con gli attributi del diagramma delle classi.
2. Persistenza: configurazione del database (SQLite in sviluppo), creazione delle tabelle, sessione SQLAlchemy.
3. Controller: i moduli funzionali con la logica, che usano il Model.
4. Web Server: gli endpoint FastAPI come da `docs/endpoint-rest.md`, che instradano ai controller.
5. Stub dei servizi esterni (pagamento, geolocalizzazione, mappe).
6. Client: prima ViewUtente (React Native), poi ViewOperatore e ViewPA (React).

## Documentazione di riferimento

- `docs/specifica-componenti.md`: descrizione dei tre layer e delle componenti.
- `docs/specifica-interfacce.md`: le sette interfacce con i metodi.
- `docs/endpoint-rest.md`: gli endpoint REST raggruppati per risorsa.
- `docs/diagramma-componenti.jpg`: diagramma delle componenti.
- `docs/diagramma-classi.jpg`: diagramma delle classi (fonte autorevole per attributi e metodi).
