"""Model: ZonaUrbana."""
from sqlalchemy import Column, Integer, String, Float

from app.persistenza.db import Base, SessionLocal


class ZonaUrbana(Base):
    __tablename__ = "zone_urbane"

    idZona = Column(Integer, primary_key=True, autoincrement=True)
    nome = Column(String, nullable=False)
    latMin = Column(Float, nullable=False)
    latMax = Column(Float, nullable=False)
    lonMin = Column(Float, nullable=False)
    lonMax = Column(Float, nullable=False)

    def getIdZona(self) -> int:
        return self.idZona

    def contaCorse(self, db: SessionLocal, dataInizio=None, dataFine=None) -> int:
        from app.model.corsa import Corsa
        from app.model.mezzo import Mezzo

        query = (
            db.query(Corsa)
            .join(Mezzo, Corsa.idMezzo == Mezzo.idMezzo)
            .filter(
                Mezzo.latitudine >= self.latMin,
                Mezzo.latitudine <= self.latMax,
                Mezzo.longitudine >= self.lonMin,
                Mezzo.longitudine <= self.lonMax,
            )
        )
        if dataInizio is not None:
            query = query.filter(Corsa.orarioInizio >= dataInizio)
        if dataFine is not None:
            query = query.filter(Corsa.orarioInizio <= dataFine)
        return query.count()

    def contiene(self, lat: float, lon: float) -> bool:
        return self.latMin <= lat <= self.latMax and self.lonMin <= lon <= self.lonMax

    def calcolaOreIndisponibilita(self, eventi: list, tempo: float, ora) -> int:
        """OS-02: numero di ore, nell'arco delle ultime `tempo` ore, in cui
        nessun evento di telemetria segnalava un mezzo disponibile nella
        zona. `eventi` e' la lista di EventoTelemetria gia' filtrata sul
        periodo (vedi EventoTelemetria.getEventi); `ora` e' l'istante preso
        come riferimento per calcolare quante ore fa risale ogni evento."""
        import math

        n_ore = max(1, math.ceil(tempo))
        ore_coperte = set()
        for e in eventi:
            if e.stato != "disponibile" or not self.contiene(e.latitudine, e.longitudine):
                continue
            ore_fa = int((ora - e.timestamp).total_seconds() // 3600)
            if 0 <= ore_fa < n_ore:
                ore_coperte.add(ore_fa)
        return n_ore - len(ore_coperte)

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getZone(db: SessionLocal) -> list["ZonaUrbana"]:
        return db.query(ZonaUrbana).all()
