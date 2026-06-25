# Matrice di tracciabilità — GNAM

Questo documento collega ogni **requisito** (Product Backlog, §1.4 del documento `v. 4.1 - Gruppo GNAM - Versione Finale.pdf`) alla sua **specifica del caso d'uso**, al **diagramma delle classi** (le classi che lo realizzano) e al **diagramma di sequenza**, fino al punto preciso del codice in cui è implementato. Serve a dimostrare che ogni riga della documentazione discende coerentemente dalla precedente — nessun requisito orfano, nessuna classe che non risponde a un caso d'uso.

## Come si legge

```
Requisito (IF-xx01)
   │  "perché esiste questo pezzo di sistema?"
   ▼
Caso d'uso (UT-01 / OS-01 / PA-01...)
   │  "che interazione utente-sistema lo realizza, passo per passo?"
   ▼
Classi coinvolte (diagramma delle classi)
   │  "quali oggetti collaborano per farlo succedere?"
   ▼
Diagramma di sequenza
   │  "in che ordine si scambiano i messaggi?"
   ▼
Implementato in (codice GNAM)
      "dove si trova davvero, riga per riga, nel repository?"
```

Ogni riga della tabella è quindi un'unica catena verificabile: si può partire da un requisito e arrivare al file di codice esatto, o viceversa partire da un file e risalire al perché esiste.

---

## 1. Utente (ViewUtente — app mobile)

| Requisito | Caso d'uso | Classi coinvolte (Model + Controller) | Diagramma di sequenza | Implementato in |
|---|---|---|---|---|
| **IF-UT01** — visualizzare su mappa i mezzi prenotabili (tipologia, distanza, carica) | **UT-01 EsploraMezzi** (+ UT-01.1 NessunMezzoDisponibile) | `ControllerUtente`, `GestioneFlotta`, `Mezzo`, *ServizioGeolocalizzazione*, *ServizioMappe* | `UT-01_diagrammaSequenza.jpg` | `EsploraScreen.js`, `Mappa.native/web.js` · `GET /mezzi` → `GestioneFlotta.cercaMezziPrenotabili` |
| **IF-UT02** — prenotare un mezzo | **UT-02 PrenotaMezzo** (+ UT-02.1 MezzoNonDisponibile) | `ControllerUtente`, `GestionePrenotazioni`, `Prenotazione`, `Mezzo` | `UT-02_diagrammaSequenza.jpg` | `EsploraScreen.js` (`prenota`) · `POST /prenotazioni` |
| **IF-UT03** — cancellare una prenotazione attiva | **UT-03 AnnullaPrenotazione** | `ControllerUtente`, `GestionePrenotazioni`, `Prenotazione`, `Mezzo` | `UT-03_diagrammaSequenza.jpg` | `EsploraScreen.js` (`annullaPrenotazione`) · `DELETE /prenotazioni/{id}` |
| **IF-UT04** — avviare una corsa | **UT-04 AvviaCorsa** | `ControllerUtente`, `GestioneCorse`, `Corsa`, `Mezzo` | `UT-04_diagrammaSequenza.jpg` | `EsploraScreen.js` (`avviaCorsa`) · `POST /corse` |
| **IF-UT05** — terminare la corsa e ricevere il resoconto | **UT-05 TerminaCorsa** (+ UT-05.1 ZonaNoFineCorsa) | `ControllerUtente`, `GestioneCorse`, `Corsa`, `Mezzo`, `Tariffa`, `GestioneMappe`, `ZonaNoFineCorsa`, `Coordinate`, *SistemaPagamento* | `UT-05_diagrammaSequenza.jpg` | `EsploraScreen.js` (`terminaCorsa`, `paga`), `RiepilogoCorsa.js` · `PUT /corse/{id}/termina`, `POST /corse/{id}/pagamento` |
| **IF-UT06** — visualizzare le tariffe per tipologia di mezzo | **UT-06 VisualizzaTariffe** | `ControllerUtente`, `Tariffa` | `UT-06_diagrammaSequenza.jpg` | `TariffeScreen.js` · `GET /tariffe` |
| **IF-UT07** — visualizzare lo storico delle corse | **UT-07 ConsultaStoricoCorse** | `ControllerUtente`, `GestioneCorse`, `Corsa` | `UT-07_diagrammaSequenza.jpg` | `StoricoScreen.js` · `GET /corse` → `GestioneCorse.getStoricoCorse` |
| **IF-UT08** — ricevere assistenza dal servizio clienti | **UT-08 RichiediAssistenza** | `ControllerUtente`, `GestioneAccount`, `FAQ`, `ContattiServizio` | `UT-08_diagrammaSequenza.jpg` | `AssistenzaScreen.js` · `GET /faq`, `GET /contatti` |
| **IF-UT09** — segnalare i guasti dei mezzi | **UT-09 SegnalaGuasto** (+ scenari alternativi su campi obbligatori) | `ControllerUtente`, `GestioneSegnalazioni`, `Segnalazione`, `Mezzo` | `UT-09_diagrammaSequenza.jpg` | `SegnalaGuasto.js` · `POST /segnalazioni` |
| **IF-UT10** — usufruire di promozioni | **UT-10 ApplicaPromozione** | `ControllerUtente`, `GestioneCorse`, `Promozione`, `Corsa` | `UT-10_diagrammaSequenza.jpg` | `ApplicaPromozione.js` · `POST /promozioni/applica` |
| **IF-UT11** — consultare statistiche e green badge | **UT-11 ConsultaGreenBadge** | `ControllerUtente`, `GestioneStatistiche`, `Statistica`, `Badge` | `UT-11_diagrammaSequenza.jpg` | `StatisticheScreen.js`, `Medaglia.js` · `GET /statistiche` |

## 2. Amministrazione Pubblica (ViewPA)

| Requisito | Caso d'uso | Classi coinvolte | Diagramma di sequenza | Implementato in |
|---|---|---|---|---|
| **IF-PA01** — zone urbane ordinate per numero di corse | **PA-01 MonitoraCorsePerZona** | `ControllerPA`, `GestioneReport`, `ZonaUrbana`, `Corsa` | `PA-01_diagrammaSequenza.jpg` | Tab "Corse per zona" · `GET /report/zone-corse` |
| **IF-PA02** — totale km percorsi per tipologia di mezzo | **PA-02 VisualizzaTotaleChilometri** | `ControllerPA`, `GestioneReport`, `Corsa`, `Mezzo` | `PA-02_diagrammaSequenza.jpg` | Tab "Totale km" · `GET /report/totale-km` |
| **IF-PA03** — corse avviate giornalmente per tipologia | **PA-03 ConsultaCorseGiornaliere** | `ControllerPA`, `GestioneReport`, `Corsa`, `Mezzo` | `PA-03_diagrammaSequenza.jpg` | Tab "Corse giornaliere" · `GET /report/corse-giornaliere` |
| **IF-PA04** — validità (omologazione/assicurazione/revisione) della flotta | **PA-04 ConsultaValiditaMezzi** | `ControllerPA`, `GestioneReport`, `Mezzo` | `PA-04_diagrammaSequenza.jpg` | Tab "Validità flotta" · `GET /report/validita-flotta` |

> ⚠️ **Incongruenza rilevata nel documento sorgente**: la specifica del caso d'uso **PA-03** (pag. 34) cita erroneamente `(User story IF-PA02)` invece di `IF-PA03` — IF-PA02 è già coperto da PA-02. Il Product Backlog (§1.4.14) conferma che IF-PA03 è "consultare il numero di corse avviate giornalmente", che corrisponde esattamente a PA-03: probabile errore di copia-incolla nella specifica, da segnalare/correggere nella prossima revisione del documento.

## 3. Operatore del Servizio (ViewOperatore)

| Requisito | Caso d'uso | Classi coinvolte | Diagramma di sequenza | Implementato in |
|---|---|---|---|---|
| **IF-OS01** — visualizzare la posizione corrente dei mezzi | **OS-01 MonitoraFlotta** | `ControllerOperatore`, `GestioneFlotta`, `Mezzo`, `GestioneMappe`, *ServizioGeolocalizzazione* | `OS-01_diagrammaSequenza.jpg` | Tab "Monitora flotta" · `GET /flotta` |
| **IF-OS02** — zone urbane ordinate per ore senza mezzi disponibili | **OS-02 VisualizzaZoneIndisponibilitàMezzi** | `ControllerOperatore`, `GestioneReport`, `ZonaUrbana`, `EventoTelemetria` | `OS-02_diagrammaSequenza.jpg` | Tab "Report zone indisponibilità mezzi" · `GET /report/zone-indisponibilita` |
| **IF-OS03** — gestire manutenzioni e storico interventi | **OS-03 GestisciManutenzioni** (+ Inserisci/Modifica/Elimina) | `ControllerOperatore`, `GestioneManutenzione`, `Manutenzione`, `Mezzo` | `OS-03_diagrammaSequenza.jpg` + OS-03.1/.2/.3 | Tab "Manutenzioni" · `GET/POST/PUT/DELETE /manutenzioni` |
| **IF-OS04** — consultare ed elaborare le segnalazioni di guasto | **OS-04 GestisciSegnalazioni** (+ NessunaSegnalazionePresente, incluso nello stesso diagramma) | `ControllerOperatore`, `GestioneSegnalazioni`, `Segnalazione` | cartella `OS-04/`, file `OS-07_diagrammaSequenza.jpg` (nome file non aggiornato, vedi nota) | Tab "Segnalazioni utenti" · `GET /segnalazioni`, `PUT /segnalazioni/{id}/avanza` |
| **IF-OS05** — sospendere l'account di un utente | **OS-05 GestisciUtenti** | `ControllerOperatore`, `GestioneAccount`, `Utente` | `OS-05_diagrammaSequenza.jpg` | Tab "Elenco utenti" · `GET /utenti`, `PUT /utenti/{id}/stato` |
| **IF-OS06** — gestire le zone di divieto di fine corsa | **OS-06 GestisciZoneNoFineCorsa** (+ Inserisci/Elimina) | `ControllerOperatore`, `GestioneMappe`, `ZonaNoFineCorsa`, `Coordinate` | `OS-06_diagrammaSequenza.jpg` + OS-06.1/.2 | Tab "Zone no fine corsa" · `GET/POST/DELETE /zone/no-fine-corsa` |
| **IF-OS07** — gestire la lista completa dei mezzi della flotta | **OS-07 GestisciMezzi** (+ Aggiungi/Modifica/Elimina) | `ControllerOperatore`, `GestioneFlotta`, `Mezzo` | `OS-07_diagrammaSequenza.jpg` + OS-07.1/.2/.4 | Tab "Elenco mezzi" · `GET/POST/PUT/DELETE /operatore/mezzi` |
| **IF-OS08** — bloccare un mezzo rendendolo indisponibile | **OS-07 GestisciMezzi:BloccaSbloccaMezzo** *(stesso caso d'uso di IF-OS07, sotto-flusso dedicato)* | `ControllerOperatore`, `GestioneFlotta`, `Mezzo` | `BloccaSbloccaMezzo OS-07.3.jpg` | Tab "Elenco mezzi", bottone "Blocca/Sblocca" · `PUT /operatore/mezzi/{id}/blocco` |

> ℹ️ **Nota**: dentro la cartella `OS-04/` (corretta per nome), il file del diagramma si chiama `OS-07_diagrammaSequenza.jpg` invece di `OS-04_diagrammaSequenza.jpg` — probabile residuo di una numerazione precedente. Il contenuto del diagramma corrisponde comunque correttamente al caso d'uso GestisciSegnalazioni (mostra anche lo scenario alternativo NessunaSegnalazionePresente nello stesso file); vale la pena rinominare il file per evitare confusione.

---

## Requisiti non funzionali

Questi non hanno un "caso d'uso" dedicato (per definizione sono trasversali), ma sono comunque tracciabili a classi/meccanismi specifici:

| Requisito | Descrizione | Dove si realizza |
|---|---|---|
| **IIN-01** | Date/orari nel fuso di Zootropolis, formato italiano | Formattazione lato client (`toLocaleDateString`/`toLocaleString` con locale `it-IT`) |
| **IIN-02** | Importi in euro, due decimali | `Tariffa`, `Corsa.costoTotale`, `Promozione` — campi `Float` formattati a 2 decimali in UI |
| **IIN-03** | Dati di pagamento delegati alla blackbox `SistemaPagamento` | `GestioneCorse.processaPagamento` → stub `SistemaPagamento` (nessun dato carta persistito) |
| **AAI-01** | Aggiornamento posizione/stato mezzi ogni 5 minuti | `ServizioGeolocalizzazione` (stub), `EventoTelemetria`, `GestioneFlotta.aggiornaPosizioneFlotta` |
| **AAI-02** | Patente valida per mezzi che la richiedono | *Non ancora implementato* — da realizzare su `Utente`/`Mezzo` |
| **AAI-03** | Metodo di pagamento valido prima di avviare una corsa | *Non ancora implementato esplicitamente* — attualmente il pagamento avviene solo a fine corsa (UT-05) |

---

## Come usarla

- **Dal requisito al codice**: trova la riga `IF-xx`, segui la tabella verso destra.
- **Dal codice al requisito**: se stai leggendo un file e ti chiedi "perché esiste questa funzione", cerca il nome del file/endpoint nell'ultima colonna.
- **Per la presentazione al professore**: ogni riga è una storia completa e verificabile — puoi aprire la specifica del caso d'uso, il diagramma di sequenza e il codice in sequenza per qualunque requisito, mostrando la coerenza end-to-end.
