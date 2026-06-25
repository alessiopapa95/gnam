"""Interfacce verso i servizi esterni (IPagamento, IMappe, ITelemetria).

Definiscono il contratto che gli stub di sviluppo devono rispettare, cosi'
in futuro si possono sostituire con integrazioni reali senza toccare i
Controller che li usano.
"""
from abc import ABC, abstractmethod


class IPagamento(ABC):
    @abstractmethod
    def processaPagamento(self, importo: float) -> bool:
        ...


class IMappe(ABC):
    @abstractmethod
    def componiMappa(self, latCentro: float, lonCentro: float, mezzi: list) -> dict:
        ...

    @abstractmethod
    def calcolaDistanza(self, lat1: float, lon1: float, lat2: float, lon2: float) -> int:
        ...

    @abstractmethod
    def verificaZonaConsentita(self, lat: float, lon: float, zoneNoFineCorsa: list) -> bool:
        ...

    @abstractmethod
    def cercaMezziPrenotabili(self, lat: float, lon: float, raggio: int, mezzi: list) -> list:
        ...


class ITelemetria(ABC):
    @abstractmethod
    def aggiornaPosizioneFlotta(self, mezzi: list) -> list:
        ...
