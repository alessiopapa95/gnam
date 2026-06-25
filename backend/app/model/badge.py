"""Model: Badge."""
from sqlalchemy import Column, Integer, String

from app.persistenza.db import Base, SessionLocal


class Badge(Base):
    __tablename__ = "badge"

    idBadge = Column(Integer, primary_key=True, autoincrement=True)
    nome = Column(String, nullable=False)
    iconaUrl = Column(String, nullable=True)  # emoji rappresentativa della categoria
    soglia = Column(Integer, nullable=False)  # valore da raggiungere (unita' dipende da categoria)
    categoria = Column(String, nullable=False, default="corse")  # corse | km | tempo | varieta
    livello = Column(String, nullable=False, default="bronzo")  # bronzo | argento | oro | unico
    descrizione = Column(String, nullable=True)  # spiegazione di come si ottiene

    @staticmethod
    def getBadge(db: SessionLocal) -> list["Badge"]:
        return db.query(Badge).all()
