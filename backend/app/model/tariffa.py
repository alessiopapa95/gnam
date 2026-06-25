"""Model: Tariffa."""
from sqlalchemy import Column, Integer, String, Float

from app.persistenza.db import Base, SessionLocal


class Tariffa(Base):
    __tablename__ = "tariffe"

    idTariffa = Column(Integer, primary_key=True, autoincrement=True)
    tipologia = Column(String, nullable=False, unique=True)
    costoPrenotazione = Column(Float, default=0.0)
    costoSblocco = Column(Float, default=0.0)
    costoViaggio = Column(Float, default=0.0)  # al minuto

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getTariffe(db: SessionLocal) -> list["Tariffa"]:
        return db.query(Tariffa).all()

    @staticmethod
    def getTariffaPerTipologia(db: SessionLocal, tipologia: str) -> "Tariffa | None":
        return db.query(Tariffa).filter(Tariffa.tipologia == tipologia).first()
