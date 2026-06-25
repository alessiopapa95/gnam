"""Modulo funzionale GestioneFlotta."""
from sqlalchemy.orm import Session

from app.model.mezzo import Mezzo
from app.services.servizio_mappe import ServizioMappe
from app.services.servizio_geolocalizzazione import ServizioGeolocalizzazione

servizio_mappe = ServizioMappe()
servizio_geo = ServizioGeolocalizzazione()


class GestioneFlotta:
    raggioRicerca = 2000  # metri
    # Posizione del deposito: un mezzo appena aggiunto parte da qui con
    # carica piena, finche' il ServizioGeolocalizzazione (black box) non
    # comunica la sua posizione e carica reali.
    LAT_DEPOSITO = 41.1171
    LON_DEPOSITO = 16.8719

    @staticmethod
    def filtraPerStato(mezzi: list[Mezzo], stato: str = "disponibile") -> list[Mezzo]:
        return [m for m in mezzi if m.stato == stato]

    @staticmethod
    def cercaMezziPrenotabili(db: Session, lat: float, lon: float, raggio: int | None = None) -> list[Mezzo]:
        raggio = raggio or GestioneFlotta.raggioRicerca
        mezzi = GestioneFlotta.filtraPerStato(Mezzo.getMezzi(db), "disponibile")
        return servizio_mappe.cercaMezziPrenotabili(lat, lon, raggio, mezzi)

    @staticmethod
    def getMezzo(db: Session, idMezzo: int) -> Mezzo | None:
        return db.query(Mezzo).filter(Mezzo.idMezzo == idMezzo).first()

    @staticmethod
    def getMezzi(db: Session) -> list[Mezzo]:
        return Mezzo.getMezzi(db)

    @staticmethod
    def aggiungiMezzo(db: Session, mezzo: Mezzo) -> bool:
        return mezzo.salva(db)

    @staticmethod
    def modificaMezzo(db: Session, idMezzo: int, **campi) -> bool:
        mezzo = GestioneFlotta.getMezzo(db, idMezzo)
        if not mezzo:
            return False
        for chiave, valore in campi.items():
            if valore is not None and hasattr(mezzo, chiave):
                setattr(mezzo, chiave, valore)
        db.commit()
        return True

    @staticmethod
    def bloccaSbloccaMezzo(db: Session, idMezzo: int) -> bool:
        mezzo = GestioneFlotta.getMezzo(db, idMezzo)
        if not mezzo:
            return False
        mezzo.cambiaStatoBlocco(db)
        return True

    @staticmethod
    def eliminaMezzo(db: Session, idMezzo: int) -> bool:
        mezzo = GestioneFlotta.getMezzo(db, idMezzo)
        if not mezzo:
            return False
        db.delete(mezzo)
        db.commit()
        return True

    @staticmethod
    def aggiornaPosizioneFlotta(db: Session) -> list[dict]:
        """Simula il push periodico del servizio di geolocalizzazione esterno."""
        mezzi = Mezzo.getMezzi(db)
        posizioni = servizio_geo.aggiornaPosizioneFlotta(mezzi)
        GestioneFlotta.riceviPosizioni(db, posizioni)
        return posizioni

    @staticmethod
    def riceviPosizioni(db: Session, posizioni: list[dict]) -> int:
        """Riceve le posizioni inviate dal servizio di geolocalizzazione (push) e le salva."""
        from app.model.evento_telemetria import EventoTelemetria

        aggiornati = 0
        for posizione in posizioni:
            mezzo = GestioneFlotta.getMezzo(db, posizione["idMezzo"])
            if not mezzo:
                continue
            mezzo.aggiornaPosizioneCorrente(db, posizione["latitudine"], posizione["longitudine"])
            evento = EventoTelemetria(
                idMezzo=mezzo.idMezzo,
                latitudine=posizione["latitudine"],
                longitudine=posizione["longitudine"],
                stato=posizione.get("stato", mezzo.stato),
            )
            evento.salva(db)
            aggiornati += 1
        return aggiornati
