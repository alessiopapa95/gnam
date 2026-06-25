"""Model: ZonaNoFineCorsa."""
from sqlalchemy import Column, Integer
from sqlalchemy.orm import relationship

from app.persistenza.db import Base, SessionLocal


class ZonaNoFineCorsa(Base):
    __tablename__ = "zone_no_fine_corsa"

    idZona = Column(Integer, primary_key=True, autoincrement=True)
    # Il perimetro della zona e' un poligono arbitrario: una sequenza ordinata
    # di Coordinate (almeno 3 punti), non un semplice rettangolo.
    coordinate = relationship(
        "Coordinate", order_by="Coordinate.ordine", cascade="all, delete-orphan"
    )

    def getPunti(self) -> list[dict]:
        return [{"lat": c.latitudine, "lon": c.longitudine} for c in self.coordinate]

    def contiene(self, lat: float, lon: float) -> bool:
        """Test di punto-in-poligono (ray casting) sul perimetro disegnato."""
        punti = [(c.latitudine, c.longitudine) for c in self.coordinate]
        if len(punti) < 3:
            return False
        dentro = False
        n = len(punti)
        j = n - 1
        for i in range(n):
            xi, yi = punti[i]
            xj, yj = punti[j]
            if (yi > lon) != (yj > lon):
                x_intersezione = (xj - xi) * (lon - yi) / (yj - yi) + xi
                if lat < x_intersezione:
                    dentro = not dentro
            j = i
        return dentro

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getZoneNoFineCorsa(db: SessionLocal) -> list["ZonaNoFineCorsa"]:
        return db.query(ZonaNoFineCorsa).all()
