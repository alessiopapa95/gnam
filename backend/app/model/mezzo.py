"""Model: Mezzo."""
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime

from app.persistenza.db import Base, SessionLocal


class Mezzo(Base):
    __tablename__ = "mezzi"

    idMezzo = Column(Integer, primary_key=True, autoincrement=True)
    tipologia = Column(String, nullable=False)  # bici | monopattino | scooter | auto
    latitudine = Column(Float, nullable=False)
    longitudine = Column(Float, nullable=False)
    livelloCaricaResidua = Column(Integer, default=100)
    stato = Column(String, default="disponibile")  # disponibile | prenotato | in_uso | manutenzione
    scadenzaOmologazione = Column(DateTime, nullable=True)
    scadenzaAssicurazione = Column(DateTime, nullable=True)
    scadenzaRevisione = Column(DateTime, nullable=True)
    statoBlocco = Column(Boolean, default=False)  # True = bloccato

    def isDisponibile(self) -> bool:
        return self.stato == "disponibile" and not self.statoBlocco

    def getTipologia(self) -> str:
        return self.tipologia

    def getLivelloCaricaResiduo(self) -> int:
        return self.livelloCaricaResidua

    def getIdMezzo(self) -> int:
        return self.idMezzo

    def getStatoBlocco(self) -> bool:
        return self.statoBlocco

    def cambiaStatoBlocco(self, db: SessionLocal) -> bool:
        self.statoBlocco = not self.statoBlocco
        db.commit()
        return True

    def blocca(self, db: SessionLocal) -> None:
        self.statoBlocco = True
        db.commit()

    def rilascia(self, db: SessionLocal) -> None:
        self.statoBlocco = False
        db.commit()

    def cambiaStato(self, db: SessionLocal, nuovoStato: str) -> None:
        self.stato = nuovoStato
        db.commit()

    def aggiornaPosizioneCorrente(self, db: SessionLocal, lat: float, lon: float) -> None:
        self.latitudine = lat
        self.longitudine = lon
        db.commit()

    def salva(self, db: SessionLocal) -> bool:
        db.add(self)
        db.commit()
        db.refresh(self)
        return True

    @staticmethod
    def getMezzi(db: SessionLocal) -> list["Mezzo"]:
        return db.query(Mezzo).all()

    @staticmethod
    def getFlottaConScadenze(db: SessionLocal) -> list["Mezzo"]:
        return db.query(Mezzo).all()
