"""Modulo funzionale GestioneMappe."""
from sqlalchemy.orm import Session

from app.model.zona_no_fine_corsa import ZonaNoFineCorsa
from app.model.coordinate import Coordinate
from app.services.servizio_mappe import ServizioMappe

servizio_mappe = ServizioMappe()


class GestioneMappe:
    @staticmethod
    def componiMappa(db: Session, latCentro: float, lonCentro: float, mezzi: list) -> dict:
        return servizio_mappe.componiMappa(latCentro, lonCentro, mezzi)

    @staticmethod
    def calcolaDistanza(lat1: float, lon1: float, lat2: float, lon2: float) -> int:
        return servizio_mappe.calcolaDistanza(lat1, lon1, lat2, lon2)

    @staticmethod
    def verificaZonaConsentita(db: Session, lat: float, lon: float) -> bool:
        zone = ZonaNoFineCorsa.getZoneNoFineCorsa(db)
        return servizio_mappe.verificaZonaConsentita(lat, lon, zone)

    @staticmethod
    def getZoneNoFineCorsa(db: Session) -> list[ZonaNoFineCorsa]:
        return ZonaNoFineCorsa.getZoneNoFineCorsa(db)

    @staticmethod
    def inserisciZonaNoFineCorsa(db: Session, punti: list[dict]) -> ZonaNoFineCorsa:
        # OS-06.1: il perimetro e' definito disegnando sulla mappa una
        # sequenza di Coordinate (almeno 3 punti, per formare un poligono).
        if len(punti) < 3:
            raise ValueError("Una zona deve avere almeno 3 punti")
        zona = ZonaNoFineCorsa()
        zona.coordinate = [
            Coordinate(latitudine=p["lat"], longitudine=p["lon"], ordine=i)
            for i, p in enumerate(punti)
        ]
        zona.salva(db)
        return zona

    @staticmethod
    def eliminaZonaNoFineCorsa(db: Session, idZona: int) -> bool:
        zona = db.query(ZonaNoFineCorsa).filter(ZonaNoFineCorsa.idZona == idZona).first()
        if not zona:
            return False
        db.delete(zona)
        db.commit()
        return True
