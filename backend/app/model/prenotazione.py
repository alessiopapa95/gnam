"""Model: Prenotazione."""
from datetime import datetime

from sqlalchemy import Column, Integer, DateTime, String, ForeignKey

from app.persistenza.db import Base, SessionLocal


class Prenotazione(Base):
    __tablename__ = "prenotazioni"

    idPrenotazione = Column(Integer, primary_key=True, autoincrement=True)
    idUtente = Column(Integer, ForeignKey("utenti.idUtente"), nullable=False)
    idMezzo = Column(Integer, ForeignKey("mezzi.idMezzo"), nullable=False)
    orarioInizio = Column(DateTime, default=datetime.utcnow)
    durataMassima = Column(Integer, default=30)  # minuti - prenotazione gratuita (UT-02)
    stato = Column(String, default="attiva")  # attiva | annullata | scaduta | convertita

    def getIdPrenotazione(self) -> int:
        return self.idPrenotazione

    def cambiaStato(self, db: SessionLocal, nuovoStato: str) -> None:
        self.stato = nuovoStato
        db.commit()

    def annulla(self, db: SessionLocal) -> bool:
        self.stato = "annullata"
        db.commit()
        return True

    def isScaduta(self) -> bool:
        if self.stato != "attiva":
            return False
        delta = (datetime.utcnow() - self.orarioInizio).total_seconds() / 60
        return delta > self.durataMassima

    def scade(self, db: SessionLocal) -> bool:
        self.stato = "scaduta"
        db.commit()
        return True

    def converti(self, db: SessionLocal) -> bool:
        self.stato = "convertita"
        db.commit()
        return True

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def verificaPrenotazioneAttiva(db: SessionLocal, idMezzo: int) -> "Prenotazione | None":
        return (
            db.query(Prenotazione)
            .filter(Prenotazione.idMezzo == idMezzo, Prenotazione.stato == "attiva")
            .first()
        )

    @staticmethod
    def verificaPrenotazioneAttivaUtente(db: SessionLocal, idUtente: int) -> "Prenotazione | None":
        return (
            db.query(Prenotazione)
            .filter(Prenotazione.idUtente == idUtente, Prenotazione.stato == "attiva")
            .first()
        )
