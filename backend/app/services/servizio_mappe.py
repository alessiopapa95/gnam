"""Stub di ServizioMappe (servizio esterno, interfaccia IMappe).

Le mappe vengono disegnate dal client (react-native-maps / Leaflet): il
backend si limita a restituire le coordinate dei mezzi e delle zone.
"""
import math

from app.services.interfacce import IMappe


class ServizioMappe(IMappe):
    def componiMappa(self, latCentro: float, lonCentro: float, mezzi: list) -> dict:
        return {
            "centro": {"lat": latCentro, "lon": lonCentro},
            "mezzi": mezzi,
        }

    def calcolaDistanza(self, lat1: float, lon1: float, lat2: float, lon2: float) -> int:
        raggio_terra_m = 6371000
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlambda = math.radians(lon2 - lon1)
        a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
        return int(raggio_terra_m * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)))

    def verificaZonaConsentita(self, lat: float, lon: float, zoneNoFineCorsa: list) -> bool:
        for zona in zoneNoFineCorsa:
            if zona.contiene(lat, lon):
                return False
        return True

    def cercaMezziPrenotabili(self, lat: float, lon: float, raggio: int, mezzi: list) -> list:
        risultato = []
        for mezzo in mezzi:
            distanza = self.calcolaDistanza(lat, lon, mezzo.latitudine, mezzo.longitudine)
            if distanza <= raggio:
                risultato.append(mezzo)
        return risultato
