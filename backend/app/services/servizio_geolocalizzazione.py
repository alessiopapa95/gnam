"""Stub di ServizioGeolocalizzazione (servizio esterno, interfaccia ITelemetria).

Nella realta' e' il servizio esterno a chiamare il backend ogni 5 minuti
sull'endpoint POST /telemetria/posizioni. Questo stub simula quel push
generando piccoli spostamenti casuali per ogni mezzo della flotta.
"""
import random

from app.services.interfacce import ITelemetria


class ServizioGeolocalizzazione(ITelemetria):
    def aggiornaPosizioneFlotta(self, mezzi: list) -> list:
        posizioni = []
        for mezzo in mezzi:
            nuova_lat = mezzo.latitudine + random.uniform(-0.0008, 0.0008)
            nuova_lon = mezzo.longitudine + random.uniform(-0.0008, 0.0008)
            posizioni.append({
                "idMezzo": mezzo.idMezzo,
                "latitudine": nuova_lat,
                "longitudine": nuova_lon,
                "stato": mezzo.stato,
            })
        return posizioni
