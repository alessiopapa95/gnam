"""Model: Segnalazione."""
from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey

from app.persistenza.db import Base, SessionLocal

STATI_SEGNALAZIONE = ["aperta", "in_lavorazione", "chiusa"]


class Segnalazione(Base):
    __tablename__ = "segnalazioni"

    idSegnalazione = Column(Integer, primary_key=True, autoincrement=True)
    idMezzo = Column(Integer, ForeignKey("mezzi.idMezzo"), nullable=False)
    tipologia = Column(String, nullable=False)
    descrizione = Column(String, nullable=True)
    data = Column(DateTime, default=datetime.utcnow)
    stato = Column(String, default="aperta")

    def getIdSegnalazione(self) -> int:
        return self.idSegnalazione

    def getStatoAttuale(self) -> str:
        return self.stato

    def prossimoStato(self, db: SessionLocal) -> str:
        idx = STATI_SEGNALAZIONE.index(self.stato)
        if idx < len(STATI_SEGNALAZIONE) - 1:
            self.stato = STATI_SEGNALAZIONE[idx + 1]
            db.commit()
        return self.stato

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getSegnalazioni(db: SessionLocal) -> list["Segnalazione"]:
        return db.query(Segnalazione).all()
