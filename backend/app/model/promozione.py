"""Model: Promozione."""
from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime, Boolean

from app.persistenza.db import Base, SessionLocal


class Promozione(Base):
    __tablename__ = "promozioni"

    idPromozione = Column(Integer, primary_key=True, autoincrement=True)
    percentuale = Column(Integer, nullable=False)
    scadenza = Column(DateTime, nullable=True)
    codicePromo = Column(String, nullable=False, unique=True)
    stato = Column(String, default="attiva")  # attiva | bloccata
    monouso = Column(Boolean, default=False)  # se True, si blocca da solo dopo il primo utilizzo

    def isValido(self) -> bool:
        if self.stato != "attiva":
            return False
        if self.scadenza and datetime.utcnow() > self.scadenza:
            return False
        return True

    def getPercentuale(self) -> int:
        return self.percentuale

    def blocca(self, db: SessionLocal) -> None:
        self.stato = "bloccata"
        db.commit()

    @staticmethod
    def trovaCodice(db: SessionLocal, codicePromo: str) -> "Promozione | None":
        return db.query(Promozione).filter(Promozione.codicePromo == codicePromo).first()
