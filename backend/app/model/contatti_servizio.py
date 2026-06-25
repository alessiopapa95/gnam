"""Model: ContattiServizio."""
from sqlalchemy import Column, Integer, String

from app.persistenza.db import Base, SessionLocal


class ContattiServizio(Base):
    __tablename__ = "contatti_servizio"

    idContatto = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, nullable=False)
    telefono = Column(String, nullable=False)

    def mostra(self) -> str:
        return f"{self.email} / {self.telefono}"

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getContatti(db: SessionLocal) -> "ContattiServizio | None":
        return db.query(ContattiServizio).first()
