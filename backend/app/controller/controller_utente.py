"""Controller di profilo: ControllerUtente.

Riceve le richieste dal Web Server per il profilo Utente e le smista ai
moduli funzionali competenti.
"""
from datetime import datetime

from sqlalchemy.orm import Session

from app.controller.gestione_account import GestioneAccount
from app.controller.gestione_prenotazioni import GestionePrenotazioni
from app.controller.gestione_corse import GestioneCorse
from app.controller.gestione_flotta import GestioneFlotta
from app.controller.gestione_segnalazioni import GestioneSegnalazioni
from app.controller.gestione_statistiche import GestioneStatistiche
from app.controller.gestione_mappe import GestioneMappe


class ControllerUtente:
    @staticmethod
    def login(db: Session, email: str, password: str):
        return GestioneAccount.verificaCredenziali(db, email, password)

    @staticmethod
    def registrazione(db: Session, nome: str, email: str, password: str):
        return GestioneAccount.registraUtente(db, nome, email, password)

    @staticmethod
    def avviaEsplorazione(db: Session, lat: float, lon: float):
        return GestioneFlotta.cercaMezziPrenotabili(db, lat, lon)

    @staticmethod
    def gestisciPrenotazione(db: Session, idUtente: int, idMezzo: int):
        return GestionePrenotazioni.creaPrenotazione(db, idUtente, idMezzo)

    @staticmethod
    def gestisciAnnullaPrenotazione(db: Session, idPrenotazione: int) -> bool:
        return GestionePrenotazioni.annullaPrenotazione(db, idPrenotazione)

    @staticmethod
    def avviaCorsa(db: Session, idUtente: int, idMezzo: int):
        return GestioneCorse.creaCorsa(db, idUtente, idMezzo)

    @staticmethod
    def terminaCorsa(db: Session, idCorsa: int):
        return GestioneCorse.concludiCorsa(db, idCorsa)

    @staticmethod
    def gestisciPagamento(db: Session, idCorsa: int, tipo: str, importo: float | None = None) -> bool:
        return GestioneCorse.processaPagamento(db, idCorsa, tipo, importo)

    @staticmethod
    def visualizzaTariffe(db: Session):
        return GestioneCorse.getTariffe(db)

    @staticmethod
    def visualizzaStoricoCorse(db: Session, idUtente: int):
        return GestioneCorse.getStoricoCorse(db, idUtente)

    @staticmethod
    def gestisciApplicaPromozione(db: Session, importoBase: float, codicePromo: str) -> float:
        return GestioneCorse.applicaPromozione(db, importoBase, codicePromo)

    @staticmethod
    def avviaAssistenza(db: Session):
        return GestioneAccount.getFAQ(db)

    @staticmethod
    def getContatti(db: Session):
        return GestioneAccount.getContatti(db)

    @staticmethod
    def inviaSegnalazione(db: Session, idMezzo: int, tipologiaGuasto: str, descrizione: str):
        return GestioneSegnalazioni.creaSegnalazione(db, idMezzo, tipologiaGuasto, descrizione)

    @staticmethod
    def getTipologieGuasto() -> list[str]:
        return GestioneSegnalazioni.getTipologieGuasto()

    @staticmethod
    def visualizzaStatistiche(db: Session, idUtente: int):
        return GestioneStatistiche.getStatisticheUtente(db, idUtente)

    @staticmethod
    def getMezzoDettaglio(db: Session, idMezzo: int):
        return GestioneFlotta.getMezzo(db, idMezzo)

    @staticmethod
    def getZoneNoFineCorsa(db: Session):
        return GestioneMappe.getZoneNoFineCorsa(db)
