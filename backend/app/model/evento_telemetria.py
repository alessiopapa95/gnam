"""Model: EventoTelemetria."""
from datetime import datetime, timedelta

from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey

from app.persistenza.db import Base, SessionLocal


class EventoTelemetria(Base):
    __tablename__ = "eventi_telemetria"

    idEvento = Column(Integer, primary_key=True, autoincrement=True)
    idMezzo = Column(Integer, ForeignKey("mezzi.idMezzo"), nullable=False)
    latitudine = Column(Float, nullable=False)
    longitudine = Column(Float, nullable=False)
    stato = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getEventi(db: SessionLocal, tempo: float) -> list["EventoTelemetria"]:
        """Restituisce gli eventi delle ultime `tempo` ore."""
        soglia = datetime.utcnow() - timedelta(hours=tempo)
        return (
            db.query(EventoTelemetria)
            .filter(EventoTelemetria.timestamp >= soglia)
            .order_by(EventoTelemetria.timestamp.desc())
            .all()
        )

    @staticmethod
    def getEventiUltimi30Giorni(db: SessionLocal) -> list["EventoTelemetria"]:
        return EventoTelemetria.getEventi(db, tempo=24 * 30)
