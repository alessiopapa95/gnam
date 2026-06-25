# Endpoint REST

Lista degli endpoint REST esposti dal Web Server (FastAPI), raggruppati per risorsa. Ogni endpoint indica il modulo del Controller che lo gestisce. Le risposte sono in formato JSON. Gli endpoint sono una proposta coerente con la specifica delle interfacce: i nomi delle rotte si possono adattare, purche restino coerenti.

## Autenticazione e account

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| POST | /login | Autentica un utente | GestioneAccount |
| POST | /registrazione | Registra un nuovo utente | GestioneAccount |

## Mezzi e flotta

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| GET | /mezzi | Mezzi disponibili intorno a una posizione (query lat, lon) | GestioneFlotta |
| GET | /mezzi/{id} | Dettaglio di un mezzo | GestioneFlotta |
| GET | /flotta | Stato della flotta per l operatore | GestioneFlotta |

## Prenotazioni

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| POST | /prenotazioni | Crea una prenotazione per un mezzo | GestionePrenotazioni |
| DELETE | /prenotazioni/{id} | Annulla una prenotazione | GestionePrenotazioni |

## Corse e pagamento

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| POST | /corse | Avvia una corsa | GestioneCorse |
| POST | /corse/{id}/fine | Termina una corsa | GestioneCorse |
| POST | /corse/{id}/pagamento | Paga una corsa (chiama SistemaPagamento) | GestioneCorse |
| GET | /corse | Storico delle corse dell utente | GestioneCorse |
| GET | /tariffe | Elenco delle tariffe | GestioneCorse |
| POST | /promozioni/applica | Applica un codice promo a un importo | GestioneCorse |

## Segnalazioni e assistenza

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| POST | /segnalazioni | Invia una segnalazione di guasto | GestioneSegnalazioni |
| GET | /faq | Elenco delle FAQ | GestioneAccount |

## Statistiche (sezione green)

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| GET | /statistiche | Statistiche e badge dell utente | GestioneStatistiche |

## Manutenzioni e zone (operatore)

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| GET | /manutenzioni | Elenco delle manutenzioni | GestioneManutenzione |
| POST | /manutenzioni | Pianifica una manutenzione | GestioneManutenzione |
| GET | /zone/indisponibili | Zone temporaneamente indisponibili | GestioneMappe |

## Report (PA)

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| GET | /operatore/dashboard | Dashboard operatore | ControllerOperatore |
| GET | /pa/dashboard | Dashboard PA | ControllerPA |
| GET | /report/zone-corse | Corse per zona | GestioneReport |
| GET | /report/totale-km | Totale chilometri per tipologia | GestioneReport |
| GET | /report/corse-giornaliere | Corse giornaliere | GestioneReport |
| GET | /report/validita-flotta | Stato di validita della flotta | GestioneReport |

## Telemetria (chiamato dal servizio esterno)

| Metodo HTTP | Rotta | Descrizione | Modulo Controller |
|---|---|---|---|
| POST | /telemetria/posizioni | Riceve le posizioni dei mezzi dal servizio di geolocalizzazione (push ogni 5 minuti) | GestioneFlotta |
