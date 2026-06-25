"""Model: Statistica."""
from sqlalchemy import Column, Integer, Float, ForeignKey

from app.persistenza.db import Base, SessionLocal


class Statistica(Base):
    __tablename__ = "statistiche"

    idStatistica = Column(Integer, primary_key=True, autoincrement=True)
    idUtente = Column(Integer, ForeignKey("utenti.idUtente"), nullable=False, unique=True)
    kmPercorsi = Column(Float, default=0.0)
    numeroCorse = Column(Integer, default=0)
    Co2Risparmiata = Column(Float, default=0.0)
    ecoScore = Column(Float, default=0.0)
    tempoTotaleSecondi = Column(Integer, default=0)  # somma della durata di tutte le corse

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getStatistica(db: SessionLocal, idUtente: int) -> "Statistica | None":
        return db.query(Statistica).filter(Statistica.idUtente == idUtente).first()
