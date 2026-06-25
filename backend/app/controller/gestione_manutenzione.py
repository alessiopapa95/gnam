"""Modulo funzionale GestioneManutenzione."""
from datetime import datetime

from sqlalchemy.orm import Session

from app.model.manutenzione import Manutenzione
from app.model.mezzo import Mezzo

TIPOLOGIE_MANUTENZIONE = ["revisione", "riparazione", "pulizia", "sostituzione_batteria", "altro"]


class GestioneManutenzione:
    @staticmethod
    def getTipologieManutenzione() -> list[str]:
        return TIPOLOGIE_MANUTENZIONE

    @staticmethod
    def getManutenzioni(db: Session) -> list[Manutenzione]:
        return Manutenzione.getManutenzioni(db)

    @staticmethod
    def getManutenzioniPianificate(db: Session) -> list[Manutenzione]:
        return Manutenzione.getManutenzioniPianificate(db)

    @staticmethod
    def getStoricoInterventi(db: Session) -> list[Manutenzione]:
        return Manutenzione.getStoricoInterventi(db)

    @staticmethod
    def getProssimeManutenzioni(db: Session) -> list[Manutenzione]:
        return Manutenzione.getProssimeManutenzioni(db)

    @staticmethod
    def pianificaManutenzione(db: Session, idMezzo: int, tipo: str, data: datetime, descrizione: str | None = None) -> Manutenzione:
        mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == idMezzo).first()
        if not mezzo:
            raise ValueError("Mezzo non trovato")
        # Pianificare una manutenzione non rende subito il mezzo non
        # disponibile: l'intervento puo' essere programmato con largo
        # anticipo (es. tra un mese), quindi il mezzo resta utilizzabile
        # finche' l'intervento non viene effettivamente svolto.
        manutenzione = Manutenzione(idMezzo=idMezzo, tipo=tipo, dataIntervento=data, descrizione=descrizione)
        manutenzione.salva(db)
        return manutenzione

    @staticmethod
    def modificaManutenzione(db: Session, idManutenzione: int, **campi) -> bool:
        manutenzione = db.query(Manutenzione).filter(Manutenzione.idManutenzione == idManutenzione).first()
        if not manutenzione:
            return False
        for chiave, valore in campi.items():
            if valore is not None and hasattr(manutenzione, chiave):
                setattr(manutenzione, chiave, valore)
        db.commit()
        return True

    @staticmethod
    def eliminaManutenzione(db: Session, idManutenzione: int) -> bool:
        manutenzione = db.query(Manutenzione).filter(Manutenzione.idManutenzione == idManutenzione).first()
        if not manutenzione:
            return False
        db.delete(manutenzione)
        db.commit()
        return True
