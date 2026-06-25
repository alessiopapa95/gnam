"""Modulo funzionale GestioneSegnalazioni."""
from sqlalchemy.orm import Session

from app.model.segnalazione import Segnalazione
from app.model.mezzo import Mezzo

TIPOLOGIE_GUASTO = ["meccanico", "elettrico", "batteria", "pneumatici", "carrozzeria", "altro"]


class GestioneSegnalazioni:
    @staticmethod
    def getTipologieGuasto() -> list[str]:
        return TIPOLOGIE_GUASTO

    @staticmethod
    def creaSegnalazione(db: Session, idMezzo: int, tipologiaGuasto: str, descrizione: str) -> Segnalazione:
        # UT-09.1: la tipologia di guasto deve essere scelta dalla lista.
        if not tipologiaGuasto:
            raise ValueError("E' necessario scegliere un guasto dalla lista prima di inviare la segnalazione")
        # UT-09.2: la descrizione testuale e' obbligatoria.
        if not descrizione or not descrizione.strip():
            raise ValueError("La descrizione del problema e' obbligatoria")
        if not db.query(Mezzo).filter(Mezzo.idMezzo == idMezzo).first():
            raise ValueError("Mezzo non trovato")

        segnalazione = Segnalazione(idMezzo=idMezzo, tipologia=tipologiaGuasto, descrizione=descrizione.strip())
        segnalazione.salva(db)
        return segnalazione

    @staticmethod
    def getSegnalazioni(db: Session) -> list[Segnalazione]:
        return Segnalazione.getSegnalazioni(db)

    @staticmethod
    def modificaSegnalazione(db: Session, idSegnalazione: int) -> str | None:
        segnalazione = db.query(Segnalazione).filter(Segnalazione.idSegnalazione == idSegnalazione).first()
        if not segnalazione:
            return None
        return segnalazione.prossimoStato(db)
