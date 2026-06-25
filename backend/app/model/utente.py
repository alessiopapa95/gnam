"""Model: Utente."""
from datetime import date

from sqlalchemy import Column, Integer, String, Boolean, Date

from app.persistenza.db import Base, SessionLocal


class Utente(Base):
    __tablename__ = "utenti"

    idUtente = Column(Integer, primary_key=True, autoincrement=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    accountAttivo = Column(Boolean, default=True)
    dataRegistrazione = Column(Date, default=date.today)
    ruolo = Column(String, nullable=False, default="utente")  # utente | operatore | pa

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    def getIdUtente(self) -> int:
        return self.idUtente

    def cambiaStato(self, db: SessionLocal, attivo: bool) -> bool:
        self.accountAttivo = attivo
        db.commit()
        return True

    @staticmethod
    def esisteEmail(db: SessionLocal, email: str) -> bool:
        return db.query(Utente).filter(Utente.email == email).first() is not None

    @staticmethod
    def trovaPerEmail(db: SessionLocal, email: str) -> "Utente | None":
        return db.query(Utente).filter(Utente.email == email).first()

    @staticmethod
    def validaCredenziali(db: SessionLocal, email: str, password: str) -> "Utente | None":
        utente = Utente.trovaPerEmail(db, email)
        if utente is not None and utente.password == password and utente.accountAttivo:
            return utente
        return None

    @staticmethod
    def verificaRuolo(db: SessionLocal, idUtente: int) -> str | None:
        utente = db.query(Utente).filter(Utente.idUtente == idUtente).first()
        return utente.ruolo if utente else None

    @staticmethod
    def getUtenti(db: SessionLocal) -> list["Utente"]:
        return db.query(Utente).all()
