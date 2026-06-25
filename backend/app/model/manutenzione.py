"""Model: Manutenzione."""
from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey

from app.persistenza.db import Base, SessionLocal


class Manutenzione(Base):
    __tablename__ = "manutenzioni"

    idManutenzione = Column(Integer, primary_key=True, autoincrement=True)
    idMezzo = Column(Integer, ForeignKey("mezzi.idMezzo"), nullable=False)
    tipo = Column(String, nullable=False)
    dataIntervento = Column(DateTime, default=datetime.utcnow)
    stato = Column(String, default="pianificata")  # pianificata | in_corso | completata
    descrizione = Column(String, nullable=True)

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getManutenzioniPianificate(db: SessionLocal) -> list["Manutenzione"]:
        return db.query(Manutenzione).filter(Manutenzione.stato == "pianificata").all()

    @staticmethod
    def getStoricoInterventi(db: SessionLocal) -> list["Manutenzione"]:
        return db.query(Manutenzione).filter(Manutenzione.stato == "completata").all()

    @staticmethod
    def getProssimeManutenzioni(db: SessionLocal) -> list["Manutenzione"]:
        ora = datetime.utcnow()
        return (
            db.query(Manutenzione)
            .filter(Manutenzione.dataIntervento >= ora, Manutenzione.stato == "pianificata")
            .order_by(Manutenzione.dataIntervento)
            .all()
        )

    @staticmethod
    def getManutenzioni(db: SessionLocal) -> list["Manutenzione"]:
        return db.query(Manutenzione).all()
