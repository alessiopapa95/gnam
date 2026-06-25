"""Model: FAQ."""
from sqlalchemy import Column, Integer, String

from app.persistenza.db import Base, SessionLocal


class FAQ(Base):
    __tablename__ = "faq"

    idFAQ = Column(Integer, primary_key=True, autoincrement=True)
    categoria = Column(String, nullable=True)
    domanda = Column(String, nullable=False)
    risposta = Column(String, nullable=False)

    def getIdFAQ(self) -> int:
        return self.idFAQ

    def mostra(self) -> str:
        return f"{self.domanda} - {self.risposta}"

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getFAQ(db: SessionLocal) -> list["FAQ"]:
        return db.query(FAQ).all()
