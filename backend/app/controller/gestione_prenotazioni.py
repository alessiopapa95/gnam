"""Modulo funzionale GestionePrenotazioni."""
from sqlalchemy.orm import Session

from app.model.prenotazione import Prenotazione
from app.model.mezzo import Mezzo

DURATA_MASSIMA_MINUTI = 30  # prenotazione gratuita (UT-02)


class GestionePrenotazioni:
    @staticmethod
    def creaPrenotazione(db: Session, idUtente: int, idMezzo: int) -> Prenotazione:
        mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == idMezzo).first()
        if not mezzo:
            raise ValueError("Mezzo non trovato")
        if Prenotazione.verificaPrenotazioneAttivaUtente(db, idUtente):
            raise ValueError("Hai gia' una prenotazione attiva su un altro mezzo")
        if not mezzo.isDisponibile():
            raise ValueError("Il mezzo selezionato non e' piu' disponibile")
        if Prenotazione.verificaPrenotazioneAttiva(db, idMezzo):
            raise ValueError("Il mezzo selezionato non e' piu' disponibile")

        prenotazione = Prenotazione(idUtente=idUtente, idMezzo=idMezzo, durataMassima=DURATA_MASSIMA_MINUTI)
        prenotazione.salva(db)
        mezzo.cambiaStato(db, "prenotato")
        return prenotazione

    @staticmethod
    def annullaPrenotazione(db: Session, idPrenotazione: int) -> bool:
        prenotazione = db.query(Prenotazione).filter(Prenotazione.idPrenotazione == idPrenotazione).first()
        if not prenotazione:
            return False
        prenotazione.annulla(db)
        mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == prenotazione.idMezzo).first()
        if mezzo and mezzo.stato == "prenotato":
            mezzo.cambiaStato(db, "disponibile")
        return True

    @staticmethod
    def verificaPrenotazioneAttiva(db: Session, idMezzo: int) -> bool:
        return Prenotazione.verificaPrenotazioneAttiva(db, idMezzo) is not None

    @staticmethod
    def gestisciScadenza(db: Session, idPrenotazione: int) -> bool:
        prenotazione = db.query(Prenotazione).filter(Prenotazione.idPrenotazione == idPrenotazione).first()
        if prenotazione and prenotazione.isScaduta():
            prenotazione.scade(db)
            mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == prenotazione.idMezzo).first()
            if mezzo:
                mezzo.cambiaStato(db, "disponibile")
            return True
        return False
