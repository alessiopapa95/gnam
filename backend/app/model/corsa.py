"""Model: Corsa."""
from datetime import datetime

from sqlalchemy import Column, Integer, DateTime, String, Float, ForeignKey

from app.persistenza.db import Base, SessionLocal


class Corsa(Base):
    __tablename__ = "corse"

    idCorsa = Column(Integer, primary_key=True, autoincrement=True)
    idUtente = Column(Integer, ForeignKey("utenti.idUtente"), nullable=False)
    idMezzo = Column(Integer, ForeignKey("mezzi.idMezzo"), nullable=False)
    orarioInizio = Column(DateTime, default=datetime.utcnow)
    orarioFine = Column(DateTime, nullable=True)
    durata = Column(Integer, nullable=True)  # secondi (precisione fine per mostrare mm:ss)
    stato = Column(String, default="in_corso")  # in_corso | conclusa | pagata
    distanzaPercorsa = Column(Float, default=0.0)
    costoTotale = Column(Float, nullable=True)

    def getIdCorsa(self) -> int:
        return self.idCorsa

    def calcolaDurata(self) -> float:
        """Durata in secondi tra inizio e fine (o adesso, se ancora in corso)."""
        fine = self.orarioFine or datetime.utcnow()
        return round((fine - self.orarioInizio).total_seconds(), 2)

    def setCostoTotale(self, db: SessionLocal, costo: float) -> None:
        self.costoTotale = costo
        db.commit()

    def concludi(self, db: SessionLocal) -> int:
        self.orarioFine = datetime.utcnow()
        self.durata = int(self.calcolaDurata())
        self.stato = "conclusa"
        db.commit()
        return self.idCorsa

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getCorseUtente(db: SessionLocal, idUtente: int) -> list["Corsa"]:
        return db.query(Corsa).filter(Corsa.idUtente == idUtente).all()

    @staticmethod
    def getCorseCompletate(db: SessionLocal) -> list["Corsa"]:
        return db.query(Corsa).filter(Corsa.stato.in_(["conclusa", "pagata"])).all()

    @staticmethod
    def getCorsaSingola(db: SessionLocal, idCorsa: int) -> "Corsa | None":
        return db.query(Corsa).filter(Corsa.idCorsa == idCorsa).first()
