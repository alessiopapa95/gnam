"""Model: Coordinate."""
from sqlalchemy import Column, Integer, Float, ForeignKey

from app.persistenza.db import Base, SessionLocal


class Coordinate(Base):
    __tablename__ = "coordinate"

    idCoordinate = Column(Integer, primary_key=True, autoincrement=True)
    latitudine = Column(Float, nullable=False)
    longitudine = Column(Float, nullable=False)
    # Un punto del perimetro di una ZonaNoFineCorsa: l'ordine preserva la
    # sequenza dei vertici del poligono cosi' come e' stato disegnato.
    idZona = Column(Integer, ForeignKey("zone_no_fine_corsa.idZona"), nullable=True)
    ordine = Column(Integer, nullable=True)

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getCoordinate(db: SessionLocal) -> list["Coordinate"]:
        return db.query(Coordinate).all()
